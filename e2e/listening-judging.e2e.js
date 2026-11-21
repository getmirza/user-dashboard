import { expect, test } from '@playwright/test';

// Two sentences, two blind versions each, served from memory.
const SAMPLES = [
  { sample_id: 'S001', text: 'قیمت این کالا ۱۲۵ هزار تومان است.' },
  { sample_id: 'S002', text: 'جلسه ساعت ۱۰ و نیم برگزار می‌شود.' },
  { sample_id: 'S003', text: 'قیمت این کالا ۱۲۵ هزار تومان است.' },
  { sample_id: 'S004', text: 'جلسه ساعت ۱۰ و نیم برگزار می‌شود.' },
];

async function mockListening(page, baseURL) {
  const headers = {
    'access-control-allow-origin': new URL(baseURL).origin,
    'access-control-allow-credentials': 'true',
    'access-control-allow-methods': 'GET, PUT, POST, OPTIONS',
    'access-control-allow-headers': 'content-type, x-trace-id',
  };
  // An older 1–5 score that must survive the new one-click verdicts.
  const saved = { S001: { naturalness: 4, intelligibility: 5, note: null } };
  const done = () =>
    SAMPLES.filter(({ sample_id: id }) => {
      const r = saved[id];
      return r && (r.verdict || (r.naturalness && r.intelligibility));
    }).length;

  await page.route('**/auth/me', (route) =>
    route.fulfill({ headers, json: { uid: 'test-judge', name: 'داور آزمون' } })
  );
  await page.route('**/workspaces/mine**', (route) =>
    route.fulfill({ headers, json: { items: [] } })
  );
  await page.route('**/backoffice/listening**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.split('/backoffice/listening')[1];
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (path === '' || path === '/') {
      return route.fulfill({
        headers,
        json: { configured: true, items: [{ run_id: 'run-a', total: 4, done: done() }] },
      });
    }
    if (path === '/run-a') {
      return route.fulfill({
        headers,
        json: {
          run_id: 'run-a',
          total: 4,
          done: done(),
          samples: SAMPLES.map((s) => ({
            ...s,
            verdict: null,
            best: false,
            ...saved[s.sample_id],
          })),
        },
      });
    }
    const audio = path.match(/^\/run-a\/audio\/(S\d+)$/);
    if (audio) {
      return route.fulfill({ headers, contentType: 'audio/mpeg', body: Buffer.from('ID3') });
    }
    const rating = path.match(/^\/run-a\/ratings\/(S\d+)$/);
    if (rating && request.method() === 'PUT') {
      saved[rating[1]] = request.postDataJSON();
      return route.fulfill({ headers, json: { sample_id: rating[1], ...saved[rating[1]] } });
    }
    return route.fulfill({ status: 404, headers });
  });
  return saved;
}

test('judge listening versions side by side with one click each', async ({ page, baseURL }) => {
  const saved = await mockListening(page, baseURL);
  await page.goto('/back-office/listening/');
  await page
    .getByRole('link', { name: /شروع|ادامه|مرور|run-a/ })
    .first()
    .click();

  const first = page.locator('#sentence-0');
  await expect(first.getByText('قیمت این کالا ۱۲۵ هزار تومان است.')).toBeVisible();
  await expect(page.getByText('۰ از ۲ جمله کامل')).toBeVisible();
  await expect(first.getByText(/نمرهٔ قبلی شما: طبیعی بودن ۴/)).toBeVisible();

  // Sentence 1: version 1 good, version 2 acceptable and best.
  await first.getByRole('button', { name: 'نسخهٔ ۱ خوب' }).click();
  await first.getByRole('button', { name: 'نسخهٔ ۲ قابل قبول' }).click();
  await first.getByRole('button', { name: 'نسخهٔ ۲ بهترین' }).click();
  await expect(page.getByText('۱ از ۲ جمله کامل')).toBeVisible();

  // Best moves to version 1: version 2 loses it.
  await first.getByRole('button', { name: 'نسخهٔ ۱ بهترین' }).click();
  await expect.poll(() => Object.values(saved).filter((r) => r.best).length).toBe(1);

  // Sentence 2: all rejected in one click.
  const second = page.locator('#sentence-1');
  await second.getByRole('button', { name: 'همه مردودند' }).click();
  await expect(page.getByText('۲ از ۲ جمله کامل')).toBeVisible();
  await expect.poll(() => [saved.S002?.verdict, saved.S004?.verdict]).toEqual(['reject', 'reject']);

  // Versions are in a blind order, so check by verdict, not by sample id.
  const best = Object.values(saved).filter((r) => r.best);
  expect(best).toHaveLength(1);
  expect(best[0].verdict).toBe('good');
  // The older scores were sent back unchanged with the new verdict.
  expect(saved.S001).toMatchObject({ naturalness: 4, intelligibility: 5 });
  expect(['good', 'ok']).toContain(saved.S001.verdict);
  expect(['good', 'ok']).toContain(saved.S003.verdict);
});
