import { test, expect, describe } from 'bun:test';

import {
  clock,
  newRef,
  scopeOf,
  sentenceAt,
  mergeMessages,
  parseFileLink,
  visibleSources,
} from './library-model';

const source = (id, over = {}) => ({
  id,
  title: id,
  library_id: 'main',
  created_at: '2026-12-01T00:00:00Z',
  deleted: false,
  ...over,
});

describe('visibleSources', () => {
  test('newest first, without removed ones and other libraries', () => {
    const list = [
      source('old'),
      source('new', { created_at: '2026-12-05T00:00:00Z' }),
      source('gone', { deleted: true }),
      source('other', { library_id: 'work' }),
    ];
    expect(visibleSources(list, { library: 'main' }).map((s) => s.id)).toEqual(['new', 'old']);
  });

  test('search reads Arabic letters and half-spaces like Persian ones, and survives no title', () => {
    const list = [source('a', { title: 'جلسه\u200cی مالي' }), source('b', { title: null })];
    expect(visibleSources(list, { search: 'مالی جلسه' }).map((s) => s.id)).toEqual(['a']);
  });
});

describe('scopeOf', () => {
  const picked = new Set(['a', 'b']);
  test('picked files win over the open library', () => {
    expect(scopeOf({ picked, library: 'work', canScope: true })).toEqual({
      source_ids: ['a', 'b'],
    });
  });
  test('the open library, or everything', () => {
    expect(scopeOf({ picked: new Set(), library: 'work', canScope: true })).toEqual({
      library_id: 'work',
    });
    expect(scopeOf({ picked: new Set(), library: 'all', canScope: true })).toBeNull();
  });
  test('a server that cannot apply a choice is never sent one', () => {
    expect(scopeOf({ picked, library: 'work', canScope: false })).toBeNull();
  });
});

test('a newer copy of a message replaces the old one and unsent ones stay last', () => {
  const merged = mergeMessages(
    [
      { ref: 'q', at: 1, state: 'waiting' },
      { ref: 'mine', at: 2, state: 'local' },
    ],
    [
      { ref: 'q', at: 1, state: 'done' },
      { ref: 'answer', at: 5, state: 'done' },
    ]
  );
  expect(merged.map((m) => [m.ref, m.state])).toEqual([
    ['q', 'done'],
    ['answer', 'done'],
    ['mine', 'local'],
  ]);
});

test('a slow reply does not undo a newer copy', () => {
  const merged = mergeMessages(
    [{ ref: 'q', at: 1, state: 'done', rev: 9 }],
    [{ ref: 'q', at: 1, state: 'waiting', rev: 5 }]
  );
  expect(merged[0].state).toBe('done');
});

test('file links with and without a moment; anything else is not one', () => {
  expect(parseFileLink('file:ab-1@84')).toEqual({ id: 'ab-1', second: 84 });
  expect(parseFileLink('file:ab-1')).toEqual({ id: 'ab-1', second: null });
  expect(parseFileLink('file:ab-1@0')).toEqual({ id: 'ab-1', second: 0 });
  expect(parseFileLink('javascript:alert(1)')).toBeNull();
  expect(parseFileLink('file:///etc/passwd')).toBeNull();
});

test('clock, sentence at a moment and message ids', () => {
  expect([clock(84), clock(3845), clock(0)]).toEqual(['01:24', '1:04:05', '00:00']);
  const segments = [{ start: 0 }, { start: 10 }, { start: 20 }];
  expect([sentenceAt(segments, 12), sentenceAt(segments, 99), sentenceAt([], 5)]).toEqual([
    1, 2, -1,
  ]);
  expect(newRef()).toMatch(/^app[0-9a-f]{32}$/);
});
