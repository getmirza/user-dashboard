import { test, expect } from 'bun:test';

import {
  KINDS,
  isFew,
  COUNTED,
  shareOf,
  changedPart,
  searchItems,
  restoreShare,
} from './words-model';

test('the five cases the owner asked for, one tab each', () => {
  expect(KINDS.map((kind) => kind.value)).toEqual(['restored', 'never', 'swipe', 'voice', 'late']);
});

test('share of corrections taken back', () => {
  const data = (count, all) => ({ corrections: { count: all }, kinds: { restored: { count } } });
  expect(restoreShare(data(35, 970))).toContain('۴ تا');
  expect(restoreShare(data(0, 0))).toBe(null);
});

test('search ignores half-space and Arabic letters', () => {
  const items = [{ typed: 'می‌خواهم', suggested: 'x' }, { word: 'کتاب' }];
  expect(searchItems(items, 'مي خوا')).toEqual([items[0]]);
  expect(searchItems(items, 'كتاب')).toEqual([items[1]]);
  expect(searchItems(items, ' ')).toBe(items);
});

test('only the changed words of a dictation are marked', () => {
  expect(changedPart('من فردا می‌آیم خانه', 'من فردا می‌رسم خانه')).toEqual({
    before: ['من فردا ', 'می‌آیم', ' خانه'],
    after: ['من فردا ', 'می‌رسم', ' خانه'],
  });
  expect(changedPart('', 'سلام').after.join('')).toBe('سلام');
  expect(changedPart('سلام سلام', 'سلام').after.join('')).toBe('سلام');
  expect(changedPart('سلام', 'سلام')).toEqual({
    before: ['سلام', '', ''],
    after: ['سلام', '', ''],
  });
});

test('a share needs something to be a share of', () => {
  expect(shareOf({ missed: 113, of: 589 })).toBe('۱۹٪');
  expect(shareOf({ missed: 0, of: 40 })).toBe('۰٪');
  expect(shareOf({ missed: 0, of: 0 })).toBe(null);
  expect([isFew({ of: 29 }), isFew({ of: 30 }), isFew({ of: 0 })]).toEqual([true, false, false]);
});

test('words never offered are not counted yet by the released keyboards', () => {
  expect(KINDS.filter((kind) => !COUNTED[kind.value]).map((kind) => kind.value)).toEqual([
    'never',
    'late',
  ]);
});
