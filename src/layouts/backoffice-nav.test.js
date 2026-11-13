import { test, expect } from 'bun:test';

import { paths } from 'src/routes/paths';

import { backOfficeNavGroups } from './backoffice-nav';

const t = (key) => key;

test('no group while the access answer is not a clear yes', () => {
  expect(backOfficeNavGroups({ allowed: false, t })).toEqual([]);
  expect(backOfficeNavGroups({ allowed: undefined, t })).toEqual([]);
  expect(backOfficeNavGroups({ allowed: 'true', t })).toEqual([]);
});

test('one entry with the four sections as children when allowed', () => {
  const groups = backOfficeNavGroups({ allowed: true, t, icon: 'icon' });
  expect(groups).toHaveLength(1);
  // One top-level entry, no group title of its own.
  expect(groups[0].subheader).toBeUndefined();
  expect(groups[0].items).toHaveLength(1);
  const [item] = groups[0].items;
  expect(item.title).toBe('items.backOffice');
  expect(item.path).toBe(paths.backOffice.root);
  expect(item.deepMatch).toBe(true);
  expect(item.children.map((child) => child.path)).toEqual([
    paths.backOffice.root,
    paths.backOffice.users,
    paths.backOffice.tasks,
    paths.backOffice.benchmarks,
  ]);
  // Sections stay highlighted on their sub-pages; the summary only on its own page.
  expect(item.children.map((child) => child.deepMatch)).toEqual([false, true, true, true]);
});
