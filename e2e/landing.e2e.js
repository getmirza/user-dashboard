// User journey on the public landing page (getmirza.ir), run against a real
// running site: BASE_URL=https://... bunx playwright test
import { expect, test } from '@playwright/test';

const TELEGRAM_BOT = 'https://t.me/mirzabenevisbot';
const BALE_BOT = 'https://ble.ir/mirzabenevis_bot';
const TELEGRAM_HOSTS = /^(?:https?:\/\/)?(?:t\.me|telegram\.me|telegram\.dog)\/|^tg:/;

test.describe('landing page', () => {
  test.beforeEach(async ({ page }) => {
    const res = await page.goto('/');
    expect(res?.status()).toBe(200);
  });

  test('loads with title and main headline', async ({ page }) => {
    await expect(page).toHaveTitle(/میرزا/);
    await expect(page.locator('h1, h2').first()).toBeVisible();
  });

  test('search engines see Persian text, a main heading and structured data', async ({
    request,
  }) => {
    // Raw HTML as a robot receives it, before any script runs.
    const res = await request.get('/', {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' },
    });
    const html = await res.text();
    expect(html).toMatch(/<html[^>]*lang="fa"[^>]*dir="rtl"|<html[^>]*dir="rtl"[^>]*lang="fa"/);
    expect(html).toMatch(/<h1[\s>]/);
    expect(html).toContain('application/ld+json');
    expect(html).toContain('og:image');
  });

  test('every Telegram link opens the Mirza bot', async ({ page }) => {
    // The page draws its links in the browser; wait for them, then reach the footer.
    await expect(page.getByRole('link', { name: 'شروع با ربات تلگرام' }).first()).toBeVisible();
    await page.keyboard.press('End');
    await page.waitForLoadState('networkidle');
    const hrefs = await page.locator('a[href]').evaluateAll((els) => els.map((a) => a.getAttribute('href')));
    const telegram = hrefs.filter((h) => TELEGRAM_HOSTS.test(h));
    // header, hero, channels, minutes, final call-to-action, footer
    expect(telegram.length).toBeGreaterThanOrEqual(4);
    expect(telegram.filter((h) => h !== TELEGRAM_BOT)).toEqual([]);
  });

  test('hero Telegram button is visible and opens the bot in a new tab', async ({ page }) => {
    const button = page.getByRole('link', { name: 'شروع با ربات تلگرام' }).first();
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute('href', TELEGRAM_BOT);
    await expect(button).toHaveAttribute('target', '_blank');
  });

  test('Bale channel opens the Mirza Bale bot', async ({ page }) => {
    const bale = page.locator('a[href*="ble.ir"], a[href*="bale.ai"]');
    await expect(bale.first()).toHaveAttribute('href', BALE_BOT);
    const hrefs = await bale.evaluateAll((els) => els.map((a) => a.getAttribute('href')));
    expect(hrefs.filter((h) => h !== BALE_BOT)).toEqual([]);
  });

  test('blog link goes to the blog', async ({ page }) => {
    await expect(page.locator('a[href="/blog/"]').first()).toBeAttached();
  });

  test('primary call-to-action takes a visitor to sign-in', async ({ page }) => {
    const start = page.getByRole('link', { name: 'شروع کن', exact: true }).first();
    await expect(start).toBeVisible();
    await expect(start).toHaveAttribute('href', /^\/auth\/sign-in\/?$/);
    await start.click();
    await expect(page).toHaveURL(/\/auth\/sign-in/);
    await expect(page.locator('form, input').first()).toBeVisible();
  });
});
