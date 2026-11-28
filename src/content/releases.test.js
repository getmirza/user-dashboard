import { it, expect } from 'bun:test';

import releases from './releases.json';
import { tabFromHash } from '../sections/releases/releases-view';

const { products } = releases;

it('has the six products with unique tab ids', () => {
  expect(products.map((p) => p.id)).toEqual([
    'bot',
    'backend',
    'web',
    'app',
    'keyboard',
    'extension',
  ]);
});

it('lists the releases newest first, each with notes and a date', () => {
  for (const product of products) {
    expect(product.releases.length).toBeGreaterThan(0);
    for (const release of product.releases) {
      expect(release.notes.length).toBeGreaterThan(0);
      expect(release.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    const dates = product.releases.map((r) => r.date);
    expect(dates).toEqual([...dates].sort().reverse());
  }
});

it('opens the tab named in the address hash, else the first', () => {
  expect(tabFromHash('#backend', products)).toBe('backend');
  expect(tabFromHash('#nope', products)).toBe('bot');
  expect(tabFromHash('', products)).toBe('bot');
});
