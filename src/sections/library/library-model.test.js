import { test, expect, describe } from 'bun:test';

import {
  clock,
  newRef,
  withFiles,
  keepUnsent,
  readUnsent,
  sentenceAt,
  splitFiles,
  failureText,
  otherAccount,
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

test('files handed over are links the agent reads, and come back as names', () => {
  const text = withFiles('خلاصه کن', [
    { id: 's1', name: 'جلسه [۲] (فروش)' },
    { id: 'doc-7', name: 'نامه' },
  ]);
  expect(text).toBe('[جلسه  ۲   فروش](file:s1)، [نامه](file:doc-7)\nخلاصه کن');
  const pieces = splitFiles(text);
  expect(pieces.filter((p) => p.id).map((p) => p.id)).toEqual(['s1', 'doc-7']);
  expect(pieces.at(-1)).toBe('\nخلاصه کن');
  expect(withFiles('فقط متن', [])).toBe('فقط متن');
  // Other links and marks stay as they were typed.
  expect(splitFiles('1. *x* [a](http://b) [c](file:<d>)')).toEqual([
    '1. *x* [a](http://b) [c](file:<d>)',
  ]);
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

describe('accounts and questions that were not taken', () => {
  const store = () => {
    const all = new Map();
    return {
      getItem: (k) => all.get(k) ?? null,
      setItem: (k, v) => all.set(k, v),
      removeItem: (k) => all.delete(k),
    };
  };
  const mine = { ref: 'a', role: 'user', text: 'x', at: 1 };

  test('another person or workspace is another account', () => {
    const user = { uid: 'u1', workspace_id: 'w1' };
    expect(otherAccount(user, { ...user })).toBe(false);
    expect(otherAccount(user, { user_id: 'u1' })).toBe(false);
    expect(otherAccount(user, { uid: 'u2', workspace_id: 'w1' })).toBe(true);
    expect(otherAccount(user, { uid: 'u1', workspace_id: 'w2' })).toBe(true);
  });

  test('refused and half-sent ones are kept, for their own account only', () => {
    const at = store();
    keepUnsent(at, 'u1', [
      { ...mine, state: 'failed', reason: 'refused_429' },
      { ...mine, ref: 'b', state: 'local', reason: null },
      { ...mine, ref: 'c', state: 'failed', reason: 'no_credit' },
      { ...mine, ref: 'd', state: 'done' },
    ]);
    expect(readUnsent(at, 'u1').map((m) => [m.ref, m.state, m.reason])).toEqual([
      ['a', 'failed', 'refused_429'],
      ['b', 'failed', 'refused_network'],
    ]);
    expect(readUnsent(at, 'u2')).toEqual([]);
    keepUnsent(at, 'u1', []);
    expect(readUnsent(at, 'u1')).toEqual([]);
  });

  test('the words of a failure', () => {
    expect(['no_credit', 'refused_429', 'refused_502', 'x', null].map(failureText)).toEqual([
      'noCredit',
      'tooMany',
      'refused',
      'failed',
      'failed',
    ]);
  });
});
