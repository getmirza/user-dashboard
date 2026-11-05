// The public API page (/developers): it loads, shows the curl examples and the
// prices, and never contains a real key.
import { expect, test } from '@playwright/test';

test.describe('API page', () => {
  test('loads with the sync and task examples and the tier prices', async ({ page }) => {
    const res = await page.goto('/developers');
    expect(res?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('تبدیل صدا به متن');
    const text = await page.locator('main').innerText();
    expect(text).toContain('https://getmirza.ir/v1/audio/transcriptions');
    expect(text).toContain('/api/ai/v1/transcribes/upload/file');
    expect(text).toContain('provider=shenava');
    expect(text).toContain('۰٫۱۲');
    // Only the placeholder key may appear.
    expect(text).not.toMatch(/uak-[A-Za-z0-9]{8,}/);
  });

  test('the key button goes to the API keys page', async ({ page }) => {
    await page.goto('/developers');
    const link = page.getByRole('link', { name: 'ساخت کلید API' }).first();
    await expect(link).toHaveAttribute('href', /account\/api-keys/);
  });
});
