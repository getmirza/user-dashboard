import { test, expect } from 'bun:test';

import {
  isDone,
  toPayload,
  bestPatch,
  countDone,
  ratingsFrom,
  rejectPatch,
  verdictPatch,
  groupBySentence,
  firstOpenSentence,
} from './logic';

const samples = [
  { sample_id: 'S001', text: 'جملهٔ یک' },
  { sample_id: 'S002', text: 'جملهٔ دو' },
  { sample_id: 'S003', text: 'جملهٔ یک' },
  { sample_id: 'S004', text: 'جملهٔ یک' },
];

test('a version is done with a one-click verdict, or the older way with both scores', () => {
  expect(isDone(undefined)).toBe(false);
  expect(isDone({ naturalness: 3, intelligibility: null })).toBe(false);
  expect(isDone({ naturalness: 3, intelligibility: 4 })).toBe(true);
  expect(isDone({ verdict: 'reject' })).toBe(true);
  expect(isDone({ verdict: null, best: true })).toBe(false);
});

test('versions are grouped by sentence in form order, in a fixed blind order', () => {
  const groups = groupBySentence('run-a', samples);
  expect(groups.map((g) => g.text)).toEqual(['جملهٔ یک', 'جملهٔ دو']);
  expect(groups[0].samples.map((s) => s.sample_id).sort()).toEqual(['S001', 'S003', 'S004']);
  // Same run, same order on every load.
  expect(groupBySentence('run-a', [...samples].reverse())[0].samples).toEqual(groups[0].samples);
});

test('counts done versions and finds the first sentence that still needs a verdict', () => {
  const groups = groupBySentence('run-a', samples);
  const ratings = { S001: { verdict: 'good' }, S003: { verdict: 'ok' }, S004: { verdict: 'ok' } };
  expect(countDone(samples, ratings)).toBe(3);
  expect(firstOpenSentence(groups, ratings)).toBe(1);
  expect(firstOpenSentence(groups, { ...ratings, S002: { verdict: 'reject' } })).toBeNull();
});

test('pressing the chosen verdict again clears it, and a rejected version cannot stay best', () => {
  expect(verdictPatch({ verdict: null, best: false }, 'good')).toEqual({ verdict: 'good' });
  expect(verdictPatch({ verdict: 'good', best: true }, 'good')).toEqual({
    verdict: null,
    best: false,
  });
  expect(verdictPatch({ verdict: 'good', best: true }, 'reject')).toEqual({
    verdict: 'reject',
    best: false,
  });
});

test('best is one version per sentence; picking it marks the version good if needed', () => {
  const group = groupBySentence('run-a', samples)[0];
  const ratings = { S001: { verdict: 'ok', best: true }, S003: { verdict: 'reject' } };
  expect(bestPatch(group, ratings, 'S003')).toEqual({
    S001: { best: false },
    S003: { best: true, verdict: 'good' },
  });
  expect(bestPatch(group, ratings, 'S001')).toEqual({ S001: { best: false } });
  expect(bestPatch(group, { S004: { verdict: 'ok' } }, 'S004')).toEqual({ S004: { best: true } });
});

test('«همه مردودند» rejects every version of the sentence and clears best', () => {
  const group = groupBySentence('run-a', samples)[0];
  const ratings = { S001: { verdict: 'good', best: true }, S003: { verdict: 'reject' } };
  expect(rejectPatch(group, ratings)).toEqual({
    S001: { verdict: 'reject', best: false },
    S004: { verdict: 'reject', best: false },
  });
});

test('server rows become a ratings map with empty defaults', () => {
  const map = ratingsFrom([
    { sample_id: 'S001', naturalness: 3, intelligibility: null, note: null, verdict: 'ok' },
    { sample_id: 'S002' },
  ]);
  expect(map.S001).toEqual({
    naturalness: 3,
    intelligibility: null,
    note: '',
    verdict: 'ok',
    best: false,
  });
  expect(map.S002).toEqual({
    naturalness: null,
    intelligibility: null,
    note: '',
    verdict: null,
    best: false,
  });
});

test('the payload keeps the stored fields, old scores included, and cuts the note', () => {
  expect(
    toPayload({
      naturalness: 2,
      intelligibility: 5,
      note: 'x'.repeat(600),
      verdict: 'good',
      best: true,
      extra: 1,
    })
  ).toEqual({
    naturalness: 2,
    intelligibility: 5,
    note: 'x'.repeat(500),
    verdict: 'good',
    best: true,
  });
  expect(toPayload(undefined)).toEqual({
    naturalness: null,
    intelligibility: null,
    note: '',
    verdict: null,
    best: false,
  });
});
