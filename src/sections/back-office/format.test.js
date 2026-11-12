import { test, expect } from 'bun:test';

import { compactId } from './format';

test('a long user id keeps its start and end', () => {
  expect(compactId('0197f464-46e0-7392-a54f-b08f07be6926')).toBe('0197f4…6926');
});

test('a short value is shown whole', () => {
  expect(compactId('abc123')).toBe('abc123');
});

test('an empty value gives an empty string', () => {
  expect(compactId(null)).toBe('');
});
