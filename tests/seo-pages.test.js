import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'bun:test';

import {
  SEO_PAGES,
  seoPageUrl,
  seoPageMetadata,
  seoPageStructuredData,
} from '../src/content/seo-pages.js';

const APP = join(import.meta.dir, '../src/app');

describe('Persian SEO landing pages', () => {
  test('every page has its own route folder with a page file', () => {
    for (const page of SEO_PAGES) {
      expect(existsSync(join(APP, page.slug, 'page.jsx'))).toBe(true);
    }
  });

  test('slugs, titles, descriptions and headings are unique', () => {
    for (const key of ['slug', 'title', 'description', 'h1']) {
      expect(new Set(SEO_PAGES.map((p) => p[key])).size).toBe(SEO_PAGES.length);
    }
  });

  test('titles and descriptions fit search result snippets', () => {
    for (const page of SEO_PAGES) {
      expect(page.title.length).toBeLessThanOrEqual(70);
      expect(page.description.length).toBeGreaterThanOrEqual(80);
      expect(page.description.length).toBeLessThanOrEqual(200);
    }
  });

  test('canonical is the trailing-slash https URL', () => {
    for (const page of SEO_PAGES) {
      expect(seoPageMetadata(page.slug).alternates.canonical).toBe(seoPageUrl(page.slug));
      expect(seoPageUrl(page.slug)).toMatch(/^https:\/\/getmirza\.ir\/[a-z-]+\/$/);
    }
  });

  test('related links point to existing pages, never to itself', () => {
    const slugs = new Set(SEO_PAGES.map((p) => p.slug));
    for (const page of SEO_PAGES) {
      for (const slug of page.related) {
        expect(slugs.has(slug)).toBe(true);
        expect(slug).not.toBe(page.slug);
      }
    }
  });

  test('copy makes no price, percentage or speed claims', () => {
    // Facts come from the existing landing copy only; numbers need owner approval.
    for (const page of SEO_PAGES) {
      // Visible text only: keys such as "h1" legitimately contain a digit.
      const text = JSON.stringify(
        Object.values(page).filter((v) => typeof v !== 'string' || v !== page.slug)
      );
      expect(text).not.toMatch(/[0-9۰-۹]/);
      expect(text).not.toMatch(/رایگان|درصد|ثانیه|دقیق‌ترین|بهترین/);
    }
  });

  test('structured data names the page and a two-level breadcrumb', () => {
    const data = seoPageStructuredData('voice-to-text');
    const types = data['@graph'].map((n) => n['@type']);
    expect(types).toEqual(['WebPage', 'BreadcrumbList']);
    expect(data['@graph'][1].itemListElement).toHaveLength(2);
  });
});
