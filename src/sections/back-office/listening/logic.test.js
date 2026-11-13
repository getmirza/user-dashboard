import { test, expect } from 'bun:test';

import {
  isDone,
  toPayload,
  countDone,
  nextScore,
  unratedIds,
  ratingsFrom,
  firstUnrated,
} from './logic';

const samples = [{ sample_id: 'S001' }, { sample_id: 'S002' }, { sample_id: 'S003' }];

test('a sample is done only when both scores are set', () => {
  expect(isDone(undefined)).toBe(false);
  expect(isDone({ naturalness: 3, intelligibility: null })).toBe(false);
  expect(isDone({ naturalness: null, intelligibility: 4 })).toBe(false);
  expect(isDone({ naturalness: 3, intelligibility: 4 })).toBe(true);
});

test('counts done samples and finds the first one without both scores', () => {
  const ratings = {
    S001: { naturalness: 3, intelligibility: 4 },
    S002: { naturalness: 2, intelligibility: null },
  };
  expect(countDone(samples, ratings)).toBe(1);
  expect(firstUnrated(samples, ratings)).toBe('S002');
  expect(firstUnrated(samples, { ...ratings, S002: { naturalness: 1, intelligibility: 1 } })).toBe(
    'S003'
  );
  const all = Object.fromEntries(
    samples.map((s) => [s.sample_id, { naturalness: 5, intelligibility: 5 }])
  );
  expect(firstUnrated(samples, all)).toBeNull();
});

test('the unrated set is a snapshot of the ids that are not done', () => {
  const ratings = { S001: { naturalness: 3, intelligibility: 4 } };
  expect([...unratedIds(samples, ratings)]).toEqual(['S002', 'S003']);
});

test('pressing the chosen score again clears it', () => {
  expect(nextScore(null, 4)).toBe(4);
  expect(nextScore(4, 4)).toBeNull();
  expect(nextScore(4, 2)).toBe(2);
  expect(nextScore(4, null)).toBeNull();
});

test('server rows become a ratings map with empty defaults', () => {
  const map = ratingsFrom([
    { sample_id: 'S001', naturalness: 3, intelligibility: null, note: null },
    { sample_id: 'S002' },
  ]);
  expect(map.S001).toEqual({ naturalness: 3, intelligibility: null, note: '' });
  expect(map.S002).toEqual({ naturalness: null, intelligibility: null, note: '' });
});

test('the payload keeps three fields and cuts the note at 500 characters', () => {
  expect(
    toPayload({ naturalness: 2, intelligibility: 5, note: 'x'.repeat(600), extra: 1 })
  ).toEqual({
    naturalness: 2,
    intelligibility: 5,
    note: 'x'.repeat(500),
  });
  expect(toPayload(undefined)).toEqual({ naturalness: null, intelligibility: null, note: '' });
});
