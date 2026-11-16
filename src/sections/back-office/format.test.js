import { test, expect } from 'bun:test';

import { compactId, contactWays } from './format';

test('a long user id keeps its start and end', () => {
  expect(compactId('0197f464-46e0-7392-a54f-b08f07be6926')).toBe('0197f4…6926');
});

test('a short value is shown whole', () => {
  expect(compactId('abc123')).toBe('abc123');
});

test('an empty value gives an empty string', () => {
  expect(compactId(null)).toBe('');
});

test('contact ways come phone first, then Telegram, then Bale', () => {
  expect(
    contactWays({ phone: '989121234567', telegram_user_id: 111, bale_user_id: '222' })
  ).toEqual([
    { kind: 'phone', value: '989121234567' },
    { kind: 'telegram', value: '111' },
    { kind: 'bale', value: '222' },
  ]);
});

test('missing contact ways are left out', () => {
  expect(contactWays({ phone: null, telegram_user_id: 111, bale_user_id: null })).toEqual([
    { kind: 'telegram', value: '111' },
  ]);
  expect(contactWays(undefined)).toEqual([]);
});
