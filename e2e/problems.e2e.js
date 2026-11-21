import { expect, test } from '@playwright/test';

// Problems page against an in-memory server: two OCR problems from two
// systems, one listening problem still blind.
const CATEGORIES = {
  ocr: ['جدول', 'عدد و تاریخ', 'سایر'],
  listening: ['تلفظ عدد و تاریخ', 'سایر'],
  gist: ['سایر'],
};

function problem(key, extra) {
  return {
    key,
    case: 'batch-1',
    sample: 'p1',
    context: '',
    origin: 'judge',
    fix: null,
    system: null,
    system_label: null,
    hidden: false,
    status: 'open',
    category: null,
    category_by: null,
    ...extra,
  };
}

async function mockProblems(page, baseURL) {
  const headers = {
    'access-control-allow-origin': new URL(baseURL).origin,
    'access-control-allow-credentials': 'true',
    'access-control-allow-methods': 'GET, PUT, POST, OPTIONS',
    'access-control-allow-headers': 'content-type, x-trace-id',
  };
  const items = {
    ocr: [
      problem('ocr:1', {
        text: 'جدول خراب است',
        origin: 'assistant',
        fix: 'جدول را بازسازی کن',
        system: 'S2',
        system_label: 'native@y',
      }),
      problem('ocr:2', { text: 'شماره صفحه اشتباه است', system: 'S1', system_label: 'page@x' }),
    ],
    listening: [
      problem('listening:1', { text: 'مردود', hidden: true, context: 'قیمت ۱۲۵ هزار تومان است.' }),
    ],
    gist: [],
  };
  const writes = [];

  await page.route('**/auth/me', (route) =>
    route.fulfill({ headers, json: { uid: 'test-judge', name: 'داور آزمون' } })
  );
  await page.route('**/workspaces/mine**', (route) =>
    route.fulfill({ headers, json: { items: [] } })
  );
  await page.route('**/backoffice/problems/**', async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const [, kind, action] = new URL(request.url()).pathname.match(/problems\/(\w+)\/?(\w*)/);
    if (!action) {
      return route.fulfill({
        headers,
        json: { kind, categories: CATEGORIES[kind], items: items[kind] },
      });
    }
    if (action === 'state') {
      const body = request.postDataJSON();
      writes.push(body);
      const found = items[kind].find((i) => i.key === body.key);
      Object.assign(
        found,
        body.status ? { status: body.status } : { category: body.category, category_by: 'judge' }
      );
      return route.fulfill({ headers, json: body });
    }
    if (action === 'categorize') {
      items[kind]
        .filter((i) => !i.category)
        .forEach((i) => Object.assign(i, { category: 'سایر', category_by: 'assistant' }));
      return route.fulfill({ headers, json: { categorized: 1 } });
    }
    return route.fulfill({ status: 404, headers });
  });
  return writes;
}

test('triage judging problems by system and type', async ({ page, baseURL }) => {
  const writes = await mockProblems(page, baseURL);
  await page.goto('/back-office/problems/');

  // Grouped by system; the assistant's finding carries its suggestion.
  await expect(page.getByText('native@y', { exact: true })).toBeVisible();
  await expect(page.getByText('page@x', { exact: true })).toBeVisible();
  await expect(page.getByText('پیشنهاد: جدول را بازسازی کن')).toBeVisible();
  await expect(page.getByTestId('problem')).toHaveCount(2);

  // Resolve one: it leaves the open list and shows under resolved.
  const first = page.getByTestId('problem').filter({ hasText: 'شماره صفحه اشتباه است' });
  await first.getByRole('button', { name: 'حل شد' }).click();
  await expect(page.getByTestId('problem')).toHaveCount(1);
  await page.getByRole('button', { name: /حل‌شده/ }).click();
  await expect(page.getByTestId('problem')).toHaveCount(1);
  await expect(page.getByTestId('problem')).toContainText('شماره صفحه اشتباه است');
  await page.getByRole('button', { name: /همه/ }).click();

  // Set a type by hand, then let the assistant fill in the rest.
  const table = page.getByTestId('problem').filter({ hasText: 'جدول خراب است' });
  await table.getByLabel('نوع ایراد').click();
  await page.getByRole('option', { name: 'جدول' }).click();
  await page.getByRole('button', { name: /بر اساس نوع ایراد/ }).click();
  await expect(page.getByText('جدول', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: /دسته‌بندی خودکار/ }).click();
  await expect(page.getByText('پیشنهاد دستیار')).toBeVisible();

  expect(writes).toEqual([
    { key: 'ocr:2', status: 'resolved' },
    { key: 'ocr:1', category: 'جدول' },
  ]);

  // Listening stays blind until the run is finished.
  await page.getByRole('tab', { name: 'شنیداری', exact: true }).click();
  await page.getByRole('button', { name: 'بر اساس سیستم' }).click();
  await expect(page.getByText('نام سیستم تا پایان داوری پنهان است')).toBeVisible();
  await expect(page.getByText('قیمت ۱۲۵ هزار تومان است.')).toBeVisible();
});
