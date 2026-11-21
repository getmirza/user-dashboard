import { test, expect } from 'bun:test';

import {
  untyped,
  NO_SYSTEM,
  applyChange,
  countStatus,
  NO_CATEGORY,
  HIDDEN_SYSTEM,
  groupProblems,
} from './logic';

const item = (key, extra) => ({
  key,
  status: 'open',
  category: null,
  category_by: null,
  system: null,
  system_label: null,
  hidden: false,
  ...extra,
});

const items = [
  item('a', { system: 'S1', system_label: 'page@x', category: 'جدول' }),
  item('b', { system: 'S2', system_label: 'native@y', category: 'جدول' }),
  item('c', { system: 'S2', system_label: 'native@y', status: 'resolved' }),
  item('d', { system: 'S2', system_label: 'native@y' }),
  item('e', { hidden: true }),
  item('f', {}),
];

test('grouped by system: the busiest system first, unnamed groups last', () => {
  const groups = groupProblems(items, 'system', 'all');
  expect(groups.map((g) => [g.label, g.open, g.items.length])).toEqual([
    ['native@y', 2, 3],
    ['page@x', 1, 1],
    [HIDDEN_SYSTEM, 1, 1],
    [NO_SYSTEM, 1, 1],
  ]);
  // Open problems come before resolved ones inside a group.
  expect(groups[0].items.map((i) => i.key)).toEqual(['b', 'd', 'c']);
});

test('grouped by type, the filter hides resolved problems', () => {
  const groups = groupProblems(items, 'category', 'open');
  expect(groups.map((g) => [g.label, g.items.map((i) => i.key)])).toEqual([
    ['جدول', ['a', 'b']],
    [NO_CATEGORY, ['d', 'e', 'f']],
  ]);
  expect(groupProblems(items, 'category', 'resolved').map((g) => g.label)).toEqual([NO_CATEGORY]);
});

test('counts and untyped', () => {
  expect(countStatus(items)).toEqual({ open: 5, resolved: 1, all: 6 });
  expect(untyped(items)).toBe(4);
  expect(groupProblems([], 'system', 'open')).toEqual([]);
});

test('a type chosen by hand belongs to the judge; status changes alone keep the type', () => {
  const typed = applyChange(items[3], { category: 'عدد و تاریخ' });
  expect([typed.category, typed.category_by]).toEqual(['عدد و تاریخ', 'judge']);
  const done = applyChange(typed, { status: 'resolved' });
  expect([done.status, done.category, done.category_by]).toEqual([
    'resolved',
    'عدد و تاریخ',
    'judge',
  ]);
});
