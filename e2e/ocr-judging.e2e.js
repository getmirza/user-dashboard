import { expect, test } from '@playwright/test';

test('judge an OCR sample and submit its completed case', async ({ page, baseURL }) => {
  const headers = {
    'access-control-allow-origin': new URL(baseURL).origin,
    'access-control-allow-credentials': 'true',
    'access-control-allow-methods': 'GET, PUT, POST, OPTIONS',
    'access-control-allow-headers': 'content-type, x-trace-id',
  };
  const candidates = [
    { id: 'blind-a', text: 'مبلغ نهایی ۱۲۵ هزار تومان است.', images: [] },
    { id: 'blind-b', text: 'مبلغ نهایی ۱۵۲ هزار تومان است.', images: [] },
    { id: 'blind-c', text: 'مبلغ نهایی ۲۱۵ هزار تومان است.', images: [] },
  ];
  const pairs = ['P1', 'P2', 'P3'];
  let ranks = {};
  let revealed = false;
  const proposal = {
    summary: 'نظر اولیه دربارهٔ ساختار و دقت متن',
    findings: candidates.map(({ id }) => ({
      id,
      verdict: 'acceptable',
      evidence: 'ساختار خوانا است.',
      improvement: 'عدد را با تصویر اصلی تطبیق دهید.',
    })),
  };
  let review = null;
  const complete = () => Object.keys(ranks).length === candidates.length;
  const summary = () => ({
    batch: 'ocr-review',
    kind: 'ocr',
    n_texts: 1,
    n_judged_texts: Number(complete()),
    n_pairs: pairs.length,
    judged: complete() ? pairs.length : 0,
    complete: complete(),
    revealed,
  });

  await page.route('**/auth/me', (route) =>
    route.fulfill({ headers, json: { uid: 'test-judge', name: 'داور آزمون' } })
  );
  await page.route('**/workspaces/mine**', (route) =>
    route.fulfill({ headers, json: { items: [] } })
  );
  await page.route('**/backoffice/compare/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.split('/backoffice/compare')[1];
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });

    const sample = { sid: 'invoice-1', lang: 'fa', family: '?', n_images: 0 };
    let json;
    switch (path) {
      case '/me':
        json = { allowed: true };
        break;
      case '/batches':
        json = [summary()];
        break;
      case '/batches/ocr-review':
        json = { ...summary(), texts: [{ ...sample, pairs, judged: complete() ? pairs : [] }] };
        break;
      case '/batches/ocr-review/sources/invoice-1':
        json = { ...sample, kind: 'ocr', text: '', images: [], reference_summaries: [] };
        break;
      case '/batches/ocr-review/sources/invoice-1/ranking':
        if (request.method() === 'PUT') ranks = request.postDataJSON().ranks;
        json = { candidate_set: 'sample-v1', candidates, ranks };
        break;
      case '/batches/ocr-review/sources/invoice-1/prejudgment':
        json = { version: 'draft-v1', proposal, review };
        break;
      case '/batches/ocr-review/sources/invoice-1/prejudgment/draft-v1':
        review = request.postDataJSON();
        json = review;
        break;
      case '/batches/ocr-review/reveal':
        expect(complete()).toBe(true);
        revealed = true;
        json = { revealed };
        break;
      case '/batches/ocr-review/results':
        expect(revealed).toBe(true);
        json = {
          ...summary(),
          n_scored: pairs.length,
          systems: [],
          record: {},
          h2h: {},
          families: [],
          by_family: {},
          dimensions: {},
          rows: [],
          unscored: [],
        };
        break;
      default:
        return route.fulfill({ status: 404, headers });
    }
    return route.fulfill({ headers, json });
  });

  await page.goto('/back-office/compare-result/ocr/');
  await page.getByRole('button', { name: 'شروع داوری' }).click();
  await expect(
    page.getByRole('button', { name: 'ارسال برای ارزیابی', exact: true })
  ).toBeDisabled();
  await page.getByText('invoice-1').click();
  await page.getByRole('button', { name: 'صفحه را دیدم، نسخه‌ها را نشان بده' }).click();
  await expect(page.getByText(proposal.summary)).toBeVisible();
  await page.getByRole('button', { name: 'تأیید پیش‌داوری' }).click();
  await expect(page.getByText('پیشنهاد را تأیید کردید.')).toBeVisible();
  await page.getByRole('button', { name: 'اصلاح یا تکمیل' }).click();
  await page.getByLabel('اصلاح یا شاهد تکمیلی').fill('عدد باید ۱۲۵ باشد.');
  await page.getByRole('button', { name: 'ذخیرهٔ اصلاح' }).click();
  await expect(page.getByText('اصلاح شما ثبت شد.')).toBeVisible();
  expect(review).toEqual({ decision: 'revised', note: 'عدد باید ۱۲۵ باشد.' });
  expect(ranks).toEqual({});
  await page.getByRole('button', { name: 'نمایش اختلاف متن‌ها' }).click();
  await expect(page.locator('mark')).toHaveText([/^[۰-۹]{3}$/, /^[۰-۹]{3}$/]);
  await expect(page.getByRole('button', { name: 'ذخیرهٔ رتبه‌بندی نمونه' })).toBeDisabled();

  for (const [i, rank] of ['۱', '۲', '۲'].entries()) {
    await page
      .getByRole('combobox', { name: /رتبهٔ نسخهٔ/ })
      .nth(i)
      .click();
    await page.getByRole('option', { name: rank, exact: true }).click();
  }
  await page.getByRole('button', { name: 'ذخیرهٔ رتبه‌بندی نمونه' }).click();
  await expect(page.getByText('داوری این نمونه کامل است.')).toBeVisible();
  expect(Object.values(ranks).sort()).toEqual([1, 2, 2]);
  await page.getByRole('button', { name: 'فهرست نمونه‌ها' }).first().click();
  await expect(page.getByText('داوری‌شده', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'ارسال برای ارزیابی', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'ارسال برای ارزیابی' }).click();
  await expect(page.getByRole('heading', { name: /نتایج داوری منوال/ })).toBeVisible();
});
