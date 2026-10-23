// eslint-disable-next-line import/no-unresolved -- bun's built-in test runner
import { it, expect, describe } from 'bun:test';

import { isSafeRedirectUrl, sanitizeRedirectUrl } from './redirect';

describe('isSafeRedirectUrl', () => {
  it.each([
    ['/dashboard'],
    ['/dashboard/?tab=1#top'],
    ['https://getmirza.ir/pricing'],
    ['https://sso.getmirza.ir/login'],
    ['https://usso.uln.me/apps'],
  ])('allows %p', (target) => {
    expect(isSafeRedirectUrl(target)).toBe(true);
  });

  // Browsers drop tab, CR and LF while parsing a URL, so "/\t/evil.com"
  // becomes "//evil.com" and leaves the site (open redirect).
  it.each([
    ['/\t/example.com'],
    ['/\n/example.com'],
    ['/\r/example.com'],
    ['\t//example.com'],
    ['/ /example.com'],
    ['//example.com'],
    ['/\\example.com'],
    ['/\t\\example.com'],
    ['\\\\example.com'],
    ['https://example.com'],
    ['https://getmirza.ir.example.com'],
    ['https://user@getmirza.ir/'],
    ['https://user:pass@getmirza.ir/'],
    ['http://getmirza.ir/'],
    ['javascript:alert(1)'],
    ['data:text/html,hi'],
    [''],
    [null],
    [undefined],
  ])('rejects %p', (target) => {
    expect(isSafeRedirectUrl(target)).toBe(false);
  });
});

describe('sanitizeRedirectUrl', () => {
  it('keeps a safe target', () => {
    expect(sanitizeRedirectUrl('/dashboard/ai')).toBe('/dashboard/ai');
  });

  it('falls back for an unsafe target', () => {
    expect(sanitizeRedirectUrl('/\t/example.com', '/dashboard')).toBe('/dashboard');
  });
});
