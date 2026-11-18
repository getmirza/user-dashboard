// eslint-disable-next-line import/no-unresolved -- bun's built-in test runner
import { test, expect } from 'bun:test';

import { isQuietError } from './quiet-errors';

const err = (status, quietStatuses) => ({
  response: { status },
  config: quietStatuses ? { quietStatuses } : {},
});

test('a status the caller expects and handles itself is quiet', () => {
  // Judging results before the judging ends: the page explains it, no red toast.
  expect(isQuietError(err(409, [409]))).toBe(true);
});

test('other statuses on the same call still show the error toast', () => {
  expect(isQuietError(err(500, [409]))).toBe(false);
  expect(isQuietError(err(404, [409]))).toBe(false);
});

test('calls that expect nothing keep every toast', () => {
  expect(isQuietError(err(409))).toBe(false);
  expect(isQuietError({ request: {} })).toBe(false);
  expect(isQuietError(undefined)).toBe(false);
});
