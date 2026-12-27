// The library page with a mocked account and agent. The agent's contract is in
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

const origin = new URL(process.env.BASE_URL ?? 'http://127.0.0.1:3033').origin;
const headers = {
  'access-control-allow-origin': origin,
  'access-control-allow-credentials': 'true',
  'access-control-allow-methods': 'GET, PUT, POST, OPTIONS',
  'access-control-allow-headers': 'content-type, x-trace-id',
};
const json = (body, status = 200) => ({ status, headers, json: body });

/** A small agent: keeps what is said and answers on the next look. */
async function openLibrary(page, { canScope = true, agent = 'ok', items = [] } = {}) {
  const said = [];
  const rows = [...items];
  let rev = 10;
  await page.addInitScript(() => {
    window.events = [];
    Object.defineProperty(window, 'rybbit', {
      value: { event: (name, props) => window.events.push([name, props]) },
    });
  });
  await page.route('**/auth/me', (route) => route.fulfill(json({ uid: 'u1', user_id: 'u1' })));
  await page.route('**/workspaces/mine**', (route) => route.fulfill(json({ items: [] })));
  await page.route('**/api/media/v1/f/**', (route) => route.fulfill({ status: 404, headers }));
  await page.route('**/library/libraries**', (route) => route.fulfill(json(libraries)));
  await page.route('**/library/sources/changes**', (route) =>
    route.fulfill(json({ items: sources, next_cursor: 'c', has_more: false }))
  );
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
      const body = { items: rows, cursor: rev, more: false, jobs: [] };
      return route.fulfill(json(canScope ? { ...body, can_scope: true } : body));
    }
    if (path.endsWith('/answer')) {
      const row = rows.find((m) => path.includes(m.ref));
      Object.assign(row, { state: 'closed', text: 'پاک نشد.' });
      return route.fulfill(json(row));
    }
    const ref = path.split('/').at(-1);
    const body = request.postDataJSON();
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
    // One of the picked files is gone: the server says what it really used.
    if (body.scope) {
      question.scope = body.scope.source_ids
        ? { source_ids: body.scope.source_ids.slice(0, 1) }
        : body.scope;
    }
    const failed = agent === 'fails' && !body.retry;
    const known = rows.findIndex((m) => m.ref === ref);
    if (known >= 0) rows.splice(known, 1);
    rows.push({ ...question, state: failed ? 'failed' : 'done', reason: failed ? 'x' : null });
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
  await expect(page.getByRole('heading', { name: 'کتابخانه', level: 1 })).toBeVisible({
    timeout: 20_000,
  });
  return said;
}

const show = async (page, isMobile, pane) => {
  if (isMobile) await page.getByRole('tab', { name: pane, exact: true }).click();
};
const ask = async (page, text) => {
  await page.getByRole('textbox', { name: /بپرس$/ }).fill(text);
  await page.getByRole('button', { name: 'بپرس', exact: true }).click();
};

test('asks only the picked files and shows how many were really used', async ({
  page,
  isMobile,
}) => {
  const said = await openLibrary(page);
  await show(page, isMobile, 'پرونده‌ها');
  await page.getByRole('checkbox', { name: 'انتخاب «جلسه‌ی فروش»' }).check();
  await page.getByRole('checkbox', { name: 'انتخاب «پیام قرارداد»' }).check();
  await expect(page.getByRole('checkbox', { name: 'انتخاب «ضبط خراب»' })).toBeDisabled();
  await show(page, isMobile, 'پرسش');
  await expect(page.getByRole('textbox', { name: 'از ۲ پرونده بپرس' })).toBeVisible();
  await ask(page, 'سقف تخفیف؟');
  await expect(page.getByText('سقف تخفیف ۱۵ درصد شد')).toBeVisible();
  expect(said[0].scope).toEqual({ source_ids: ['s1', 's2'] });
  await expect(page.getByText('۱ پرونده', { exact: true })).toBeVisible();
});

test('a moment in the answer opens the file at that sentence', async ({ page }) => {
  await openLibrary(page);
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
  await openLibrary(page);
  await ask(page, 'سلام');
  await expect(page.getByText('بد', { exact: true })).not.toHaveAttribute('href', /javascript/);
  await expect(page.locator('img[src*=evil]')).toHaveCount(0);
});

test('an agent that cannot limit files offers no ticks and says "all"', async ({
  page,
  isMobile,
}) => {
  const said = await openLibrary(page, { canScope: false });
  await page.getByRole('tab', { name: 'جلسات کاری' }).click();
  await show(page, isMobile, 'پرونده‌ها');
  await expect(page.getByRole('button', { name: /جلسه‌ی فروش/ })).toBeVisible();
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'صورت‌جلسه' })).toHaveCount(0);
  await show(page, isMobile, 'پرسش');
  await expect(page.getByRole('textbox', { name: 'از همه‌ی پرونده‌ها بپرس' })).toBeVisible();
  await ask(page, 'سلام');
  await expect(page.getByText('سقف تخفیف ۱۵ درصد شد')).toBeVisible();
  expect(said[0].scope).toBeUndefined();
});

test('the open library limits the question, and changing it drops the picks', async ({
  page,
  isMobile,
}) => {
  const said = await openLibrary(page);
  await show(page, isMobile, 'پرونده‌ها');
  await page.getByRole('checkbox', { name: 'انتخاب «پیام قرارداد»' }).check();
  await page.getByRole('tab', { name: 'جلسات کاری' }).click();
  await expect(page.getByText('پرونده انتخاب شد')).toHaveCount(0);
  await show(page, isMobile, 'پرسش');
  await ask(page, 'سلام');
  await expect(page.getByText('سقف تخفیف ۱۵ درصد شد')).toBeVisible();
  expect(said[0].scope).toEqual({ library_id: 'work' });
});

test('a failed question is asked again under the same id', async ({ page }) => {
  const said = await openLibrary(page, { agent: 'fails' });
  await ask(page, 'سقف تخفیف؟');
  await expect(page.getByText('جواب نیامد.')).toBeVisible();
  await page.getByRole('button', { name: 'دوباره' }).click();
  await expect(page.getByText('سقف تخفیف ۱۵ درصد شد')).toBeVisible();
  expect(said).toHaveLength(2);
  expect(said[1]).toMatchObject({ ref: said[0].ref, retry: true });
});

test('without an agent the files still open', async ({ page, isMobile }) => {
  await openLibrary(page, { agent: 'none' });
  await expect(page.getByText('پرسیدن هنوز برای این حساب باز نشده است')).toBeVisible();
  await show(page, isMobile, 'پرونده‌ها');
  await page.getByRole('button', { name: /پیام قرارداد/ }).click();
  await expect(page.getByRole('dialog').getByText('جمله‌ی 0', { exact: true })).toBeVisible();
});

test('a broken agent is said and the page stays', async ({ page }) => {
  // A proxy answers a bare 404 while the agent restarts: not "no agent".
  await openLibrary(page, { agent: 'down' });
  await expect(page.getByText('میرزا الان در دسترس نیست')).toBeVisible();
  await expect(page.getByText('پرسیدن هنوز برای این حساب')).toHaveCount(0);
});

test('a yes/no question is answered on the page', async ({ page }) => {
  await openLibrary(page, {
    items: [
      { ref: 'c1', role: 'assistant', kind: 'confirm', text: 'پاک شود؟', state: 'open', at: 5 },
    ],
  });
  await page.getByRole('button', { name: 'نه', exact: true }).click();
  await expect(page.getByText('پاک نشد.')).toBeVisible();
});

test('making from picked files, no overflow, and private telemetry', async ({ page, isMobile }) => {
  const said = await openLibrary(page);
  await show(page, isMobile, 'پرونده‌ها');
  await page.getByRole('checkbox', { name: 'انتخاب «جلسه‌ی فروش»' }).check();
  await show(page, isMobile, 'ساخته‌ها');
  await page.getByRole('button', { name: 'صورت‌جلسه' }).click();
  await expect(page.getByText('سقف تخفیف ۱۵ درصد شد')).toBeVisible();
  expect(said[0].text).toContain('صورت‌جلسه');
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
