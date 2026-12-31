// Mirza's page with a mocked account and agent. The agent's contract is in
// the hub: docs/LIBRARY_WORKSPACE_PLAN_2026-12.md.
import { expect, test } from '@playwright/test';

test.use({ actionTimeout: 8000 });
test.skip(!process.env.AGENT_BUILD, 'needs a build with NEXT_PUBLIC_AGENT_URL');

const at = (day) => `2026-12-${String(day).padStart(2, '0')}T08:00:00Z`;
const source = (id, title, over = {}) => ({
  id,
  title,
  library_id: 'main',
  kind: 'recording',
  state: 'text_ready',
  duration_ms: 1_800_000,
  media_ref: 'media:0197f464-46c8-72a1-8b23-000000000001',
  url: null,
  created_at: at(10),
  updated_at: at(10),
  deleted: false,
  ...over,
});
const sources = [
  source('s1', 'جلسه‌ی فروش', { library_id: 'work', created_at: at(20) }),
  source('s2', 'پیام قرارداد', { created_at: at(19) }),
  source('s3', '', { kind: 'document', media_ref: null }),
  source('s4', 'ضبط خراب', { state: 'failed' }),
  source('s5', 'پاک‌شده', { deleted: true }),
];
const libraries = [
  { id: 'main', name: 'کتابخانهٔ اصلی', is_default: true, archived: false },
  { id: 'work', name: 'جلسات کاری', is_default: false, archived: false },
];
// 450 sentences, 10 seconds each: three pages of text.
const segments = Array.from({ length: 450 }, (_, i) => ({
  start: i * 10,
  end: i * 10 + 9,
  speaker: 0,
  text: `جمله‌ی ${i}`,
}));

// What the agent did: two files read, one output ordered.
const steps = [
  { tool: 'library_search', about: 'تخفیف', state: 'done' },
  { tool: 'library_read', about: 'جلسه‌ی فروش', file: 's1', state: 'done' },
  { tool: 'make_minutes', about: 'جلسه‌ی فروش', file: 's1', state: 'failed' },
];
const order = {
  id: 's1',
  when: 'هر ضبط تازه',
  task: 'صورت‌جلسه بساز',
  place: 'app',
  state: 'on',
  why: null,
  runs: 1,
  last: { at: '2026-12-20T08:00:00Z', title: 'جلسه‌ی فروش', state: 'done', reason: null },
};

const origin = new URL(process.env.BASE_URL ?? 'http://127.0.0.1:3033').origin;
const headers = {
  'access-control-allow-origin': origin,
  'access-control-allow-credentials': 'true',
  'access-control-allow-methods': 'GET, PUT, POST, OPTIONS',
  'access-control-allow-headers': 'content-type, x-trace-id',
};
const json = (body, status = 200) => ({ status, headers, json: body });

/** A small agent: keeps what is said and answers on the next look. */
async function openMirza(
  page,
  { agent = 'ok', items = [], orders = [], slow = false, late = null } = {}
) {
  const account = { uid: 'u1', user_id: 'u1' };
  let reads = 0;
  const said = [];
  const switched = [];
  let working = null;
  const rows = [...items];
  let rev = 10;
  await page.addInitScript(() => {
    window.events = [];
    Object.defineProperty(window, 'rybbit', {
      value: { event: (name, props) => window.events.push([name, props]) },
    });
  });
  await page.route('**/auth/me', (route) =>
    route.fulfill(account.expired ? json({}, 401) : json(account))
  );
  await page.route('**/auth/refresh', async (route) => {
    account.refreshes = (account.refreshes ?? 0) + 1;
    await new Promise((done) => setTimeout(done, 300));
    account.expired = false;
    return route.fulfill(json({ access_token: 'x' }));
  });
  await page.route('**/workspaces/mine**', (route) => route.fulfill(json({ items: [] })));
  await page.route('**/api/media/v1/f/**', (route) => route.fulfill({ status: 404, headers }));
  await page.route('**/library/libraries**', (route) => route.fulfill(json(libraries)));
  await page.route('**/library/sources/changes**', (route) => {
    reads += 1;
    const there = late && reads > 1 ? [...sources, late] : sources;
    return route.fulfill(json({ items: there, next_cursor: 'c', has_more: false }));
  });
  await page.route('**/library/sources/*/text**', (route) => {
    const offset = Number(new URL(route.request().url()).searchParams.get('offset'));
    const next = offset + 200 < segments.length ? offset + 200 : null;
    return route.fulfill(
      json({
        text_state: 'ready',
        mode: 'segments',
        segments: segments.slice(offset, offset + 200),
        next_offset: next,
      })
    );
  });
  await page.route('**/agent/app/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.split('/agent/app')[1];
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (agent === 'none') return route.fulfill(json({ detail: 'No agent for this account' }, 404));
    if (agent === 'down') return route.fulfill(json({ detail: 'Not Found' }, 404));
    if (path.startsWith('/feed')) {
      return route.fulfill(
        json({
          items: rows,
          cursor: rev,
          more: false,
          jobs: [],
          now: working && { ref: working, steps: steps.slice(0, 1) },
          ...(orders && { orders, orders_left_today: 9 }),
        })
      );
    }
    if (path.endsWith('/answer')) {
      const row = rows.find((m) => path.includes(m.ref));
      Object.assign(row, { state: 'closed', text: 'پاک نشد.' });
      return route.fulfill(json(row));
    }
    if (path.startsWith('/orders/')) {
      const { on } = request.postDataJSON();
      switched.push([path, on]);
      return route.fulfill(
        json({ orders: orders.map((o) => ({ ...o, state: on ? 'on' : 'off' })) })
      );
    }
    const ref = path.split('/').at(-1);
    const body = request.postDataJSON();
    if (agent === 'full' && !said.length) {
      said.push({ ref, ...body });
      return route.fulfill(json({ detail: 'Too many questions wait' }, 429));
    }
    said.push({ ref, ...body });
    rev += 1;
    const question = {
      ref,
      role: 'user',
      kind: 'text',
      text: body.text,
      state: 'waiting',
      at: Date.now(),
      rev,
    };
    if (slow) {
      working = ref;
      rows.push({ ...question, state: 'answering' });
      return route.fulfill(json(question, 202));
    }
    const failed = agent === 'fails' && !body.retry;
    const known = rows.findIndex((m) => m.ref === ref);
    if (known >= 0) rows.splice(known, 1);
    rows.push({
      ...question,
      state: failed ? 'failed' : 'done',
      reason: failed ? 'x' : null,
      steps: failed ? null : steps,
    });
    if (!failed) {
      rows.push({
        ref: `${ref}-a`,
        role: 'assistant',
        kind: 'text',
        text: 'سقف تخفیف ۱۵ درصد شد، [دقیقه‌ی ۵۰](file:s1@3004). [بد](javascript:alert(1)) ![x](https://evil.example/q)',
        state: 'done',
        at: Date.now() + 1,
        rev,
      });
    }
    return route.fulfill(json(question, 202));
  });
  await page.goto('/dashboard/library/');
  await expect(page.getByRole('heading', { name: 'میرزا', level: 1 })).toBeVisible({
    timeout: 20_000,
  });
  return { said, switched, account };
}

const show = async (page, isMobile, pane) => {
  if (isMobile) await page.getByRole('tab', { name: pane, exact: true }).click();
};
const box = (page) => page.getByRole('textbox', { name: 'چه کاری را به میرزا می‌سپاری؟' });
const ask = async (page, text) => {
  await box(page).fill(text);
  await page.getByRole('button', { name: 'بفرست', exact: true }).click();
};
const ANSWER = 'سقف تخفیف ۱۵ درصد شد';

test('work is given in words alone, and what Mirza did can be opened', async ({ page }) => {
  const { said } = await openMirza(page);
  await page.getByRole('button', { name: /برای جلسه‌ی بعدی آماده‌ام کن/ }).click();
  expect(said).toHaveLength(0); // an example only fills the box
  await page.getByRole('button', { name: 'بفرست', exact: true }).click();
  await expect(page.getByText(ANSWER)).toBeVisible();
  expect(said[0].text).toMatch(/^برای جلسه‌ی بعدی/);
  await page.getByRole('button', { name: 'چه کرد: ۳ قدم' }).click();
  await expect(page.getByText('در پرونده‌ها گشت: تخفیف')).toBeVisible();
  await expect(page.getByText(/سفارش ساخت: صورت‌جلسه: .*\(نشد\)/)).toBeVisible();
  await page
    .getByRole('listitem')
    .filter({ hasText: 'خواند' })
    .getByRole('button', { name: 'جلسه‌ی فروش' })
    .click();
  await expect(page.getByRole('dialog', { name: 'جلسه‌ی فروش' })).toBeVisible();
});

test('the steps are seen while the work goes on', async ({ page }) => {
  const long = Array.from({ length: 12 }, (_, i) => ({
    ref: `a${i}`,
    role: 'assistant',
    kind: 'text',
    text: `جواب ${i}`,
    state: 'done',
    at: i,
  }));
  await openMirza(page, { slow: true, items: long });
  await ask(page, 'سقف تخفیف؟');
  await expect(page.getByText('میرزا دارد کار می‌کند…')).toBeVisible();
  await expect(page.getByText('در پرونده‌ها گشت: تخفیف')).toBeInViewport({ ratio: 1 });
});

test('a file is handed over from the list and from the open file', async ({ page, isMobile }) => {
  const { said } = await openMirza(page);
  await show(page, isMobile, 'پرونده‌ها');
  await expect(page.getByRole('button', { name: 'سپردن «ضبط خراب» به میرزا' })).toHaveCount(0);
  await page.getByRole('button', { name: 'سپردن «پیام قرارداد» به میرزا' }).click();
  await show(page, isMobile, 'پرونده‌ها');
  await page.getByRole('button', { name: /^جلسه‌ی فروش/ }).click();
  await page.getByRole('button', { name: 'به میرزا بسپار', exact: true }).click();
  await page.getByRole('button', { name: 'برداشتن «پیام قرارداد»' }).click();
  await expect(page.getByRole('button', { name: 'بفرست', exact: true })).toBeDisabled();
  await ask(page, 'خلاصه کن');
  await expect(page.getByText(ANSWER)).toBeVisible();
  expect(said[0].text).toBe('[جلسه‌ی فروش](file:s1)\nخلاصه کن');
  await expect(page.getByRole('log').getByText('file:s1')).toHaveCount(0);
});

test('a standing order is seen and switched off', async ({ page, isMobile }) => {
  const { switched } = await openMirza(page, { orders: [order] });
  await show(page, isMobile, 'کارهای همیشگی');
  await expect(page.getByText('آخرین بار انجام شد: جلسه‌ی فروش')).toBeVisible();
  const toggle = page.getByRole('switch', { name: 'هر ضبط تازه: صورت‌جلسه بساز' });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  expect(switched).toEqual([['/orders/s1', false]]);
});

test('what an order did by itself is in the talk, and a first order is one tap away', async ({
  page,
  isMobile,
}) => {
  const run = { role: 'user', kind: 'text', state: 'done', order: 's1', rev: 1 };
  await openMirza(page, {
    items: [
      { ...run, ref: 'r1', text: 'صورت‌جلسه بساز\n«درس»', reason: 'not_meant', at: 5 },
      { ...run, ref: 'r2', text: 'صورت‌جلسه بساز\n«جلسه»', reason: 'switched_off', at: 5 },
      { ref: 'f1', role: 'assistant', kind: 'file', title: 'صورت‌جلسه.pdf', state: 'done', at: 6 },
    ],
  });
  await expect(page.getByText('کار همیشگی', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('ربطی نداشت')).toBeVisible();
  await expect(page.getByText('پیش از شروع، دستور خاموش شد')).toBeVisible();
  await expect(page.getByRole('button', { name: 'صورت‌جلسه.pdf' })).toBeVisible();
  await show(page, isMobile, 'کارهای همیشگی');
  await page.getByRole('button', { name: 'هر جلسه‌ی تازه را صورت‌جلسه کن' }).click();
  await expect(box(page)).toHaveValue('هر جلسه‌ی تازه را صورت‌جلسه کن');
});

test('an agent without standing orders promises none', async ({ page }) => {
  await openMirza(page, { orders: null });
  await ask(page, 'سلام');
  await expect(page.getByText(ANSWER)).toBeVisible();
  await expect(page.getByText('کارهای همیشگی')).toHaveCount(0);
});

test('a moment in the answer opens the file at that sentence', async ({ page }) => {
  await openMirza(page);
  await ask(page, 'سقف تخفیف؟');
  // Really clickable: nothing floats over the button on a phone.
  await page.getByRole('button', { name: 'دقیقه‌ی ۵۰' }).click();
  const dialog = page.getByRole('dialog', { name: 'جلسه‌ی فروش' });
  await expect(dialog.locator('[aria-current=true]')).toContainText('جمله‌ی 300');
  await expect(dialog.locator('[aria-current=true]')).toBeInViewport();
  // The sound is not there in this account: said, and the text still reads.
  await expect(dialog.getByText('صدا پخش نشد')).toBeVisible();
});

test('an unsafe link in an answer goes nowhere', async ({ page }) => {
  await openMirza(page);
  await ask(page, 'سلام');
  await expect(page.getByText('بد', { exact: true })).not.toHaveAttribute('href', /javascript/);
  await expect(page.locator('img[src*=evil]')).toHaveCount(0);
});

test('a failed question is asked again under the same id', async ({ page }) => {
  const { said } = await openMirza(page, { agent: 'fails' });
  await ask(page, 'سقف تخفیف؟');
  await expect(page.getByText('جواب نیامد.')).toBeVisible();
  await page.getByRole('button', { name: 'دوباره' }).click();
  await expect(page.getByText('سقف تخفیف ۱۵ درصد شد')).toBeVisible();
  expect(said).toHaveLength(2);
  expect(said[1]).toMatchObject({ ref: said[0].ref, retry: true });
});

test('without an agent the files still open', async ({ page, isMobile }) => {
  await openMirza(page, { agent: 'none' });
  await expect(page.getByText('این حساب هنوز وصل نیست')).toBeVisible();
  await expect(page.getByRole('link', { name: 'باز کردن بات تلگرام' })).toHaveAttribute(
    'href',
    /t\.me/
  );
  await show(page, isMobile, 'پرونده‌ها');
  await page.getByRole('button', { name: /پیام قرارداد/ }).click();
  await expect(page.getByRole('dialog').getByText('جمله‌ی 0', { exact: true })).toBeVisible();
});

test('a broken agent is said and the page stays', async ({ page }) => {
  // A proxy answers a bare 404 while the agent restarts: not "no agent".
  await openMirza(page, { agent: 'down' });
  await expect(page.getByText('میرزا الان در دسترس نیست')).toBeVisible();
  await expect(page.getByText('این حساب هنوز وصل نیست')).toHaveCount(0);
});

test('a yes/no question is answered on the page', async ({ page }) => {
  await openMirza(page, {
    items: [
      { ref: 'c1', role: 'assistant', kind: 'confirm', text: 'پاک شود؟', state: 'open', at: 5 },
    ],
  });
  await page.getByRole('button', { name: 'نه', exact: true }).click();
  await expect(page.getByText('پاک نشد.')).toBeVisible();
});

test('no overflow, and private telemetry', async ({ page, isMobile }) => {
  await openMirza(page, { orders: [order] });
  await show(page, isMobile, 'پرونده‌ها');
  await page.getByRole('button', { name: 'سپردن «جلسه‌ی فروش» به میرزا' }).click();
  await ask(page, 'سقف تخفیف؟');
  await expect(page.getByText(ANSWER)).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await expect
    .poll(() => page.evaluate(() => window.events.map(([name]) => name)))
    .toContain('library_answered');
  const sent = JSON.stringify(await page.evaluate(() => window.events));
  for (const secret of ['s1', 'فروش', 'تخفیف', 'work']) expect(sent).not.toContain(secret);
});

test('another account in the browser: nothing is sent and the page starts over', async ({
  page,
}) => {
  const { said, account } = await openMirza(page, {
    items: [{ ref: 'a1', role: 'assistant', kind: 'text', text: 'حرف اول', state: 'done', at: 1 }],
  });
  await expect(page.getByText('حرف اول')).toBeVisible();
  account.uid = 'u2';
  account.user_id = 'u2';
  const again = page.waitForEvent('load');
  await ask(page, 'سقف تخفیف؟');
  await again;
  await expect(box(page)).toHaveValue('');
  await expect(page.getByText('سقف تخفیف؟')).toHaveCount(0);
  expect(said).toHaveLength(0);
});

test('a question the full line refused is still there after a visit elsewhere', async ({
  page,
}) => {
  const { said } = await openMirza(page, { agent: 'full' });
  await ask(page, 'سقف تخفیف؟');
  await expect(page.getByText('هنوز در نوبت است')).toBeVisible();
  await page.reload();
  await expect(page.getByText('سقف تخفیف؟')).toBeVisible();
  await page.getByRole('button', { name: 'دوباره' }).click();
  await expect(page.getByText(ANSWER)).toBeVisible();
  expect(said[1]).toMatchObject({ ref: said[0].ref, retry: false });
  await page.reload();
  await expect(page.getByText('سقف تخفیف؟')).toHaveCount(1);
});

test('a file that came after the list was read is found', async ({ page }) => {
  await openMirza(page, {
    late: source('s9', 'ضبط تازه'),
    items: [
      {
        ref: 'a1',
        role: 'assistant',
        kind: 'text',
        text: '[این‌جا](file:s9) و [آنجا](file:s10)',
        state: 'done',
        at: 1,
      },
    ],
  });
  await page.getByRole('button', { name: 'آنجا' }).click();
  await expect(page.getByText('این پرونده در کتابخانه پیدا نشد.')).toBeVisible();
  await page.getByRole('button', { name: 'این‌جا' }).click();
  await expect(page.getByRole('dialog', { name: 'ضبط تازه' })).toBeVisible();
});

test('no credit leads to buying, and an unknown step has words', async ({ page }) => {
  const ask1 = { role: 'user', kind: 'text', at: 1, rev: 1 };
  await openMirza(page, {
    items: [
      { ...ask1, ref: 'q1', text: 'یک', state: 'failed', reason: 'no_credit' },
      {
        ...ask1,
        ref: 'q2',
        text: 'دو',
        state: 'done',
        steps: [
          { tool: 'skill', about: 'نامه', state: 'done' },
          { tool: 'brand_new', about: '', state: 'done' },
        ],
      },
    ],
  });
  await expect(page.getByRole('link', { name: 'خرید سکه' })).toHaveAttribute('href', /billing/);
  await page.getByRole('button', { name: 'چه کرد: ۲ قدم' }).click();
  await expect(page.getByText('راهنمای این کار را خواند: نامه')).toBeVisible();
  await expect(page.getByText('کار دیگری کرد')).toBeVisible();
  await expect(page.getByText(/libraryPage/)).toHaveCount(0);
});

test('back after the sign-in ran out: one refresh, and the talk goes on', async ({ page }) => {
  const { said, account } = await openMirza(page);
  await expect(page.getByText(/^کاری را که می‌خواهی بگو/)).toBeVisible();
  account.expired = true;
  await page.evaluate(() => {
    window.stayed = true;
    window.dispatchEvent(new Event('focus'));
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('focus'));
  });
  await ask(page, 'سقف تخفیف؟');
  await expect(page.getByText(ANSWER)).toBeVisible();
  expect(account.refreshes).toBe(1);
  expect(said).toHaveLength(1);
  expect(await page.evaluate(() => window.stayed)).toBe(true);
});

test('a document of the bot is said to be there', async ({ page }) => {
  const text = '[قرارداد](file:doc-7)';
  await openMirza(page, {
    items: [{ ref: 'a1', role: 'assistant', kind: 'text', text, state: 'done', at: 1 }],
  });
  await page.getByRole('button', { name: 'قرارداد', exact: true }).click();
  await expect(page.getByText('این سند را به بات داده‌ای')).toBeVisible();
});
