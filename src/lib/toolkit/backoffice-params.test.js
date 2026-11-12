import { test, expect } from 'bun:test';

import { endOfDay, startOfDay, compactParams, taskListParams } from './backoffice-params';

test('compactParams drops empty values and keeps zero and false', () => {
  expect(compactParams({ a: '', b: null, c: undefined, d: 0, e: false, f: 'x' })).toEqual({
    d: 0,
    e: false,
    f: 'x',
  });
});

test('taskListParams maps UI filters to API names', () => {
  expect(
    taskListParams({ type: 'ocr', status: 'error', channel: 'bale', userId: 'u1', limit: 50 })
  ).toEqual({ type: 'ocr', status: 'error', channel: 'bale', user_id: 'u1', limit: 50 });
});

test('taskListParams sends the cursor as before and leaves out empty filters', () => {
  expect(taskListParams({ before: '2026-11-01T10:00:00Z', type: '' })).toEqual({
    before: '2026-11-01T10:00:00Z',
  });
});

test('date filters cover the whole local calendar day', () => {
  const since = startOfDay('2026-11-01');
  const until = endOfDay('2026-11-01');
  expect(new Date(since).getHours()).toBe(0);
  expect(new Date(since).getMinutes()).toBe(0);
  expect(new Date(until).getHours()).toBe(23);
  expect(new Date(until).getMinutes()).toBe(59);
  expect(new Date(until).getTime() - new Date(since).getTime()).toBe(86_399_999);
});

test('missing dates produce no filter', () => {
  expect(startOfDay('')).toBeUndefined();
  expect(endOfDay(undefined)).toBeUndefined();
});
