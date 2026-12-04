import { it, expect } from 'bun:test';

import sitemap from '../app/sitemap';
import { releaseFacts, KEYBOARD_PAGE, KEYBOARD_APK_URL, KEYBOARD_PAGE_URL } from './keyboard-page';

it('turns latest.json into Persian version and size facts', () => {
  expect(releaseFacts({ latest_version: '1.0.36', size_bytes: 48048090 })).toEqual([
    'نسخه‌ی ۱٫۰٫۳۶',
    '۴۸ مگابایت',
    'اندروید ۸ و بالاتر',
  ]);
});

it('leaves out version and size when latest.json is missing or malformed', () => {
  expect(releaseFacts(null)).toEqual(['اندروید ۸ و بالاتر']);
  expect(releaseFacts({ latest_version: '<b>', size_bytes: 'x' })).toEqual(['اندروید ۸ و بالاتر']);
});

it('downloads the stable alias, never a beta file', () => {
  expect(KEYBOARD_APK_URL).toBe('https://getmirza.ir/app/keyboard-full/mirza-keyboard.apk');
  expect(KEYBOARD_APK_URL).not.toContain('beta');
});

it('states no price and uses ـه‌ی, not ـهٔ', () => {
  const text = JSON.stringify(KEYBOARD_PAGE);
  expect(text).not.toMatch(/تومان|ریال|سکه/);
  expect(text).not.toContain('هٔ');
});

it('is in the sitemap', () => {
  expect(sitemap().map((p) => p.url)).toContain(KEYBOARD_PAGE_URL);
});
