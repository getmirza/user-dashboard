 
import { test, expect } from 'bun:test';

import sitemap from './sitemap';
import nextConfig from '../../next.config.mjs';

test('/contact has no page; it redirects to the home page where support is listed', async () => {
  const rules = await nextConfig.redirects();
  const rule = rules.find((r) => r.source === '/contact{/}?');
  expect(rule).toBeDefined();
  expect(rule.destination).toBe('/');
  expect(rule.permanent).toBe(true);
});

test('sitemap entries carry no per-request lastModified (it would be fake freshness)', () => {
  const entries = sitemap();
  expect(entries.length).toBeGreaterThan(0);
  for (const entry of entries) {
    expect(entry.lastModified).toBeUndefined();
  }
});

test('every sitemap URL is a canonical page URL with a trailing slash', () => {
  for (const entry of sitemap()) {
    const { pathname } = new URL(entry.url);
    expect(pathname.endsWith('/')).toBe(true);
    expect(new URL(entry.url).search).toBe('');
  }
});
