import { expect, test } from '@playwright/test';

// OCR judging with pictures served one by one: the original page shows first,
// the versions are fetched while the judge looks at it, and the next sample is
// fetched while this one is judged. Nothing is downloaded twice.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64'
);
const SAMPLES = ['page-1', 'page-2'];
const pairs = { 'page-1': ['P1'], 'page-2': ['P2'] };

const base = (sid) => `/backoffice/compare/batches/ocr-pics/sources/${sid}`;
const candidatesOf = (sid) =>
  ['a', 'b'].map((side) => ({
    id: `${sid}-${side}`,
    text: `متن نسخهٔ ${side}`,
    images: [`${base(sid)}/candidates/${sid}-${side}/images/0?v=1`],
  }));

async function mockPictures(page, baseURL) {
  const headers = {
    'access-control-allow-origin': new URL(baseURL).origin,
    'access-control-allow-credentials': 'true',
    'access-control-allow-methods': 'GET, PUT, POST, OPTIONS',
    'access-control-allow-headers': 'content-type, x-trace-id',
  };
  const hits = {};
  const inline = [];
  const count = (key) => {
    hits[key] = (hits[key] || 0) + 1;
  };

  await page.route('**/auth/me', (route) =>
    route.fulfill({ headers, json: { uid: 'test-judge', name: 'داور آزمون' } })
  );
  await page.route('**/workspaces/mine**', (route) =>
    route.fulfill({ headers, json: { items: [] } })
  );
  await page.route('**/backoffice/compare/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.split('/backoffice/compare')[1];
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    count(path);

    if (/\/images\/0$/.test(path)) {
      return route.fulfill({ headers, contentType: 'image/png', body: PNG });
    }
    const summary = {
      batch: 'ocr-pics',
      kind: 'ocr',
      n_texts: 2,
      n_judged_texts: 0,
      n_pairs: 2,
      judged: 0,
      complete: false,
      revealed: false,
    };
    const sample = path.match(/^\/batches\/ocr-pics\/sources\/(page-\d)(\/\w+)?$/);
    if (path === '/me') return route.fulfill({ headers, json: { allowed: true } });
    if (path === '/batches') return route.fulfill({ headers, json: [summary] });
    if (path === '/batches/ocr-pics') {
      const texts = SAMPLES.map((sid) => ({
        sid,
        lang: 'fa',
        family: '?',
        n_images: 1,
        pairs: pairs[sid],
        judged: [],
      }));
      return route.fulfill({ headers, json: { ...summary, texts } });
    }
    if (sample && !sample[2]) {
      inline.push(url.searchParams.get('inline_images'));
      const [, sid] = sample;
      return route.fulfill({
        headers,
        json: {
          sid,
          kind: 'ocr',
          lang: 'fa',
          family: '?',
          words: 0,
          text: '',
          images: [`${base(sid)}/images/0?v=1`],
          reference_summaries: [],
        },
      });
    }
    if (sample && sample[2] === '/ranking') {
      inline.push(url.searchParams.get('inline_images'));
      return route.fulfill({
        headers,
        json: {
          candidate_set: `${sample[1]}-v1`,
          candidates: candidatesOf(sample[1]),
          ranks: {},
          none_acceptable: false,
        },
      });
    }
    if (sample && sample[2] === '/prejudgment') {
      return route.fulfill({ status: 404, headers, json: { detail: 'none' } });
    }
    return route.fulfill({ status: 404, headers });
  });
  return { hits, inline };
}

const loaded = (locator) =>
  expect
    .poll(() => locator.evaluateAll((imgs) => imgs.filter((i) => i.naturalWidth > 0).length))
    .toBeGreaterThan(0);

test('pictures load one by one and the next sample is ready ahead', async ({ page, baseURL }) => {
  const { hits, inline } = await mockPictures(page, baseURL);
  const at = (sid, rest = '') => hits[`/batches/ocr-pics/sources/${sid}${rest}`] || 0;

  await page.goto('/back-office/compare-result/ocr/');
  await page.getByRole('button', { name: 'شروع داوری' }).click();
  await page.getByText('page-1').click();

  // The original page shows; its versions are fetched while the judge looks at it.
  await loaded(page.getByAltText(/صفحه/));
  await expect.poll(() => at('page-1', '/ranking')).toBe(1);
  await expect.poll(() => at('page-1', '/candidates/page-1-b/images/0')).toBe(1);

  await page.getByRole('button', { name: 'صفحه را دیدم، نسخه‌ها را نشان بده' }).click();
  await loaded(page.getByAltText(/نسخهٔ/));
  // Shown from what was fetched ahead: no second request.
  expect(at('page-1', '/ranking')).toBe(1);
  expect(at('page-1', '/candidates/page-1-a/images/0')).toBe(1);

  // The next sample (original page, versions, pictures) is fetched meanwhile.
  await expect.poll(() => at('page-2', '/candidates/page-2-b/images/0')).toBe(1);
  expect(at('page-2')).toBe(1);
  expect(at('page-2', '/images/0')).toBe(1);

  await page.getByRole('button', { name: 'فهرست نمونه‌ها' }).first().click();
  await page.getByText('page-2').click();
  await loaded(page.getByAltText(/صفحه/));
  await page.getByRole('button', { name: 'صفحه را دیدم، نسخه‌ها را نشان بده' }).click();
  await loaded(page.getByAltText(/نسخهٔ/));

  // Opening the next sample asked the server for nothing new.
  expect([at('page-2'), at('page-2', '/ranking'), at('page-2', '/images/0')]).toEqual([1, 1, 1]);
  expect(at('page-2', '/candidates/page-2-a/images/0')).toBe(1);
  expect(inline.length).toBeGreaterThan(0);
  expect(inline.every((value) => value === 'false')).toBe(true);
});
