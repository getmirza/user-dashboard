// eslint-disable-next-line import/no-unresolved -- bun's built-in test runner
import { test, expect } from 'bun:test';

import { newTraceId, isSameOrigin, resolveTraceId, sanitizeTraceId } from './trace';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

test('newTraceId is a canonical UUID version 7', () => {
  expect(newTraceId()).toMatch(UUID);
});

test('newTraceId carries the millisecond timestamp and is unique', () => {
  const id = newTraceId(0x0123456789ab);
  expect(id.replace(/-/g, '').slice(0, 12)).toBe('0123456789ab');
  expect(new Set(Array.from({ length: 1000 }, () => newTraceId())).size).toBe(1000);
});

test('sanitizeTraceId accepts only canonical UUIDs', () => {
  const id = newTraceId();
  expect(sanitizeTraceId(` ${id.toUpperCase()} `)).toBe(id);
  expect(sanitizeTraceId('not-a-uuid')).toBeNull();
  expect(sanitizeTraceId('x'.repeat(200))).toBeNull();
  expect(sanitizeTraceId(null)).toBeNull();
});

test('resolveTraceId keeps a valid id and replaces a bad one', () => {
  const id = newTraceId();
  expect(resolveTraceId(id)).toBe(id);
  expect(resolveTraceId('evil value')).not.toBe('evil value');
  expect(resolveTraceId('evil value')).toMatch(UUID);
});

test('isSameOrigin traces own origin and relative URLs only', () => {
  const origin = 'https://getmirza.ir';
  expect(isSameOrigin('/api/ai/v1/chat', origin)).toBe(true);
  expect(isSameOrigin('https://getmirza.ir/api/saas/v1/x', origin)).toBe(true);
  expect(isSameOrigin('https://sso.getmirza.ir/api/sso/v1/x', origin)).toBe(false);
  expect(isSameOrigin('https://huggingface.co/m', origin)).toBe(false);
  expect(isSameOrigin('http://[bad', origin)).toBe(false);
});
