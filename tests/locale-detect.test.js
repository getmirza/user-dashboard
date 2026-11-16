// Search engines must get the Persian, right-to-left page. Before 2026-11-16
// Googlebot (no Accept-Language, en-US browser) was served lang="en" dir="ltr".
import { expect, test, describe } from 'bun:test';

import {
  isCrawler,
  APP_LOCALES,
  detectFromNavigator,
  detectFromAcceptLanguage,
} from '../src/locales/locale-detect';

const GOOGLEBOT =
  'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const BINGBOT = 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)';
const TELEGRAM = 'TelegramBot (like TwitterBot)';
const CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';

describe('robots get the Persian page', () => {
  test('known robots are recognised', () => {
    for (const ua of [GOOGLEBOT, BINGBOT, TELEGRAM]) expect(isCrawler(ua)).toBe(true);
  });

  test('a normal browser is not a robot', () => {
    expect(isCrawler(CHROME)).toBe(false);
    expect(isCrawler(undefined)).toBe(false);
  });

  test('server: robot with English header still gets Persian', () => {
    expect(detectFromAcceptLanguage('en-US,en;q=0.9', BINGBOT)).toEqual(APP_LOCALES.fa);
  });

  test('server: no language header gets Persian', () => {
    expect(detectFromAcceptLanguage(null, GOOGLEBOT)).toEqual(APP_LOCALES.fa);
    expect(detectFromAcceptLanguage(undefined, undefined)).toEqual(APP_LOCALES.fa);
  });

  test('browser: Googlebot rendering the page gets Persian', () => {
    const nav = { userAgent: GOOGLEBOT, languages: ['en-US'], language: 'en-US' };
    expect(detectFromNavigator(nav)).toEqual(APP_LOCALES.fa);
  });
});

describe('real visitors keep today’s behaviour', () => {
  test('English browser outside Iran still gets English', () => {
    if (Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Tehran') return;
    expect(detectFromAcceptLanguage('en-US,en;q=0.9', CHROME)).toEqual(APP_LOCALES.en);
    const nav = { userAgent: CHROME, languages: ['en-US'], language: 'en-US' };
    expect(detectFromNavigator(nav)).toEqual(APP_LOCALES.en);
  });

  test('Persian browser gets Persian', () => {
    expect(detectFromAcceptLanguage('fa-IR,fa;q=0.9', CHROME)).toEqual(APP_LOCALES.fa);
  });
});
