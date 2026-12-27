// The files page with a mocked account: 260 files (three API pages), three
// libraries. Sorting and filters must cover every file, not the first page.
import { expect, test } from '@playwright/test';

test.use({ actionTimeout: 8000 });

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const uid = (n) => `0197f464-46c8-72a1-8b23-${String(n).padStart(12, '0')}`;
const daysAgo = (n) => new Date(Date.now() - n * 86_400_000).toISOString();

const files = Array.from({ length: 260 }, (_, i) => ({
  uid: uid(i),
  filename: i % 3 ? `voice-${i}.ogg` : `گزارش بسیار بلند جلسه‌ی هماهنگی شماره‌ی ${i}.docx`,
  content_type: i % 3 ? 'audio/ogg' : DOCX,
  // The largest file is the oldest one: on the last API page.
  size: i === 259 ? 900 * 1024 ** 2 : 10_000 + i,
  created_at: daysAgo(i),
  updated_at: daysAgo(i),
  is_directory: false,
}));

const libraries = [
  { id: 'main', name: 'کتابخانهٔ اصلی', is_default: true, archived: false },
  { id: 'work', name: 'جلسات کاری', is_default: false, archived: false },
  { id: 'empty', name: 'درس', is_default: false, archived: false },
];
const source = (n, library_id, over = {}) => ({
  id: `s${n}`,
  library_id,
  kind: 'recording',
  title: `ضبط ${n}`,
  media_ref: `https://getmirza.ir/api/media/v1/f/${uid(n)}/x`,
  url: null,
  created_at: daysAgo(n),
  deleted: false,
  ...over,
});
const sources = [
  source(1, 'work'),
  source(2, 'work'),
  source(4, 'main'),
  source(900, 'main', {
    kind: 'link',
    title: 'یک لینک',
    media_ref: null,
    url: 'https://example.com/a',
  }),
];

const headers = {
  'access-control-allow-origin': new URL(process.env.BASE_URL ?? 'http://127.0.0.1:3033').origin,
  'access-control-allow-credentials': 'true',
  'access-control-allow-methods': 'GET, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type, x-trace-id',
};
const json = (body, status = 200) => ({ status, headers, json: body });

async function openFiles(
  page,
  { librariesDown = false, brokenOffset = null, total = 260, hold = {} } = {}
) {
  const deleted = [];
  await page.route('**/auth/me', (route) => route.fulfill(json({ uid: 'u1', user_id: 'u1' })));
  await page.route('**/workspaces/mine**', (route) => route.fulfill(json({ items: [] })));
  await page.route('**/api/media/v1/f**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (request.method() === 'DELETE') {
      deleted.push(url.pathname.split('/').at(-1));
      return route.fulfill(json({}));
    }
    const offset = Number(url.searchParams.get('offset'));
    if (offset > 0) await hold.files;
    if (offset === brokenOffset) return route.fulfill(json({ detail: 'down' }, 500));
    const list = files.slice(0, total);
    return route.fulfill(json({ items: list.slice(offset, offset + 100), total: list.length }));
  });
  await page.route('**/library/libraries**', async (route) => {
    await hold.libraries;
    return route.fulfill(librariesDown ? json({ detail: 'down' }, 500) : json(libraries));
  });
  await page.route('**/library/sources/changes**', (route) =>
    route.fulfill(json({ items: total ? sources : [], next_cursor: 'c', has_more: false }))
  );
  await page.goto('/dashboard/files/');
  await expect(page.getByRole('heading', { name: 'فایل‌های من' })).toBeVisible({ timeout: 20_000 });
  if (!hold.files) await expect(page.getByText('در حال بارگذاری بقیه‌ی فایل‌ها')).toHaveCount(0);
  return deleted;
}

const bodyRows = (page) => page.locator('tbody tr');
const choose = async (page, label, option) => {
  await page.getByRole('combobox', { name: new RegExp(`^${label}`) }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
};
/** Wide screens sort from the head, phones from the select. */
const sortBySize = async (page, isMobile) => {
  if (isMobile) await choose(page, 'مرتب‌سازی', 'بزرگ‌ترین');
  else await page.getByRole('button', { name: 'حجم' }).click();
};

test('the type is a short word and nothing overflows the page', async ({ page }) => {
  await openFiles(page);
  await expect(bodyRows(page).first()).toContainText('ورد');
  await expect(page.locator('tbody')).not.toContainText('officedocument');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('sorting covers files past the first hundred', async ({ page, isMobile }) => {
  await openFiles(page);
  await sortBySize(page, isMobile);
  await expect(bodyRows(page).first()).toContainText('۹۰۰ مگابایت');
});

test('each library shows only its items', async ({ page }) => {
  await openFiles(page);
  await expect(page.getByRole('tab', { name: 'کتابخانه‌ی اصلی (۲)' })).toBeVisible();
  await page.getByRole('tab', { name: 'جلسات کاری (۲)' }).click();
  await expect(bodyRows(page)).toHaveCount(2);
  await expect(bodyRows(page).first()).toContainText('ضبط 1');
  await page.getByRole('tab', { name: 'درس (۰)' }).click();
  await expect(page.getByText('این کتابخانه هنوز خالی است.')).toBeVisible();
});

test('grouping, filters, no match and clearing', async ({ page }) => {
  await openFiles(page);
  await choose(page, 'گروه‌بندی', 'نوع');
  await expect(page.getByRole('rowheader', { name: /^صدا/ })).toBeVisible();
  // The group heading must not squeeze the name column (it did on phones).
  const name = await page
    .getByText('ضبط 1', { exact: true })
    .locator('xpath=ancestor::td')
    .boundingBox();
  const table = await page.locator('table').boundingBox();
  expect(name.width).toBeGreaterThan(table.width * 0.35);
  await choose(page, 'نوع', 'لینک');
  await expect(page.getByRole('link', { name: 'باز کردن لینک' })).toHaveAttribute(
    'href',
    'https://example.com/a'
  );
  await choose(page, 'حجم', 'بیشتر از ۱۰۰ مگابایت');
  await expect(page.getByText('هیچ فایلی با این فیلترها پیدا نشد.')).toBeVisible();
  await page.getByRole('button', { name: 'پاک‌کردن فیلترها' }).click();
  await expect(bodyRows(page).nth(5)).toBeVisible();
});

test('the choice survives opening a file and coming back', async ({ page }) => {
  await openFiles(page);
  await page.getByRole('tab', { name: /جلسات کاری/ }).click();
  await page.reload();
  await expect(page.getByRole('tab', { name: /جلسات کاری/ })).toHaveAttribute(
    'aria-selected',
    'true'
  );
});

test('files still show when the library service is down', async ({ page }) => {
  await openFiles(page, { librariesDown: true });
  await expect(page.getByText('کتابخانه‌ها بارگذاری نشد')).toBeVisible();
  await expect(bodyRows(page)).toHaveCount(50);
});

test('a missing page of files is said, not hidden', async ({ page }) => {
  await openFiles(page, { brokenOffset: 100 });
  await expect(page.getByText('فقط ۱۶۰ فایل از ۲۶۰ فایل بارگذاری شد')).toBeVisible();
});

test('deleting a library file removes the file and keeps the item', async ({ page }) => {
  const deleted = await openFiles(page);
  await page.getByRole('tab', { name: /جلسات کاری/ }).click();
  page.on('dialog', (dialog) => {
    expect(dialog.message()).toContain('در کتابخانه می‌ماند');
    dialog.accept();
  });
  await bodyRows(page).first().getByRole('button', { name: 'پاک کردن' }).click();
  await expect(page.getByText('پاک شد')).toBeVisible();
  expect(deleted).toEqual([uid(1)]);
  await expect(bodyRows(page)).toHaveCount(2);
  await expect(
    bodyRows(page)
      .first()
      .getByRole('img', { name: /فایل اصلی این مورد/ })
  ).toBeVisible();
});

test('a file deleted while the rest loads does not come back', async ({ page }) => {
  let release;
  const hold = { files: new Promise((resolve) => (release = resolve)) };
  await openFiles(page, { hold });
  await expect(page.getByText('در حال بارگذاری بقیه‌ی فایل‌ها')).toBeVisible();
  page.on('dialog', (dialog) => dialog.accept());
  const row = bodyRows(page).filter({ hasText: 'voice-5.ogg' });
  await row.getByRole('button', { name: 'پاک کردن' }).click();
  await expect(row).toHaveCount(0);
  release();
  await expect(page.getByText('در حال بارگذاری بقیه‌ی فایل‌ها')).toHaveCount(0);
  await expect(row).toHaveCount(0);
});

test('slow libraries do not hold the files back', async ({ page }) => {
  let release;
  const hold = { libraries: new Promise((resolve) => (release = resolve)) };
  await openFiles(page, { hold });
  await expect(bodyRows(page)).toHaveCount(50, { timeout: 8000 });
  release();
  await expect(page.getByRole('tab', { name: /جلسات کاری/ })).toBeVisible();
});

test('telemetry has no names, search text or library ids', async ({ page }) => {
  await page.addInitScript(() => {
    window.sent = [];
    Object.defineProperty(window, 'rybbit', {
      get: () => ({ event: (name, props) => window.sent.push([name, props]) }),
      set: () => {},
    });
  });
  await openFiles(page);
  await page.getByRole('tab', { name: /جلسات کاری/ }).click();
  await page.getByLabel('جست‌وجوی نام').fill('رازی');
  await expect(page.getByText('هیچ فایلی با این فیلترها پیدا نشد.')).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.sent.map(([n]) => n)))
    .toContain('files_no_match');
  const sent = JSON.stringify(await page.evaluate(() => window.sent));
  expect(sent).toContain('files_loaded');
  expect(sent).not.toMatch(/رازی|work|جلسات/);
});

test('an empty account says how to start', async ({ page }) => {
  await openFiles(page, { total: 0 });
  await expect(page.getByText('هنوز فایلی اینجا نیست')).toBeVisible();
});
