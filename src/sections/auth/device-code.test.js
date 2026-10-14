// eslint-disable-next-line import/no-unresolved -- bun's built-in test runner
import { test, expect } from 'bun:test';

import { formatUserCode, deviceErrorMessage } from './device-code';

test('formats user_code like USSO issues it (XXXX-XXXX)', () => {
  expect(formatUserCode('abcd-efgh')).toBe('ABCD-EFGH');
  expect(formatUserCode(' abcdefgh ')).toBe('ABCD-EFGH');
  expect(formatUserCode('ab cd')).toBe('ABCD');
  expect(formatUserCode(null)).toBe('');
});

test('maps USSO error bodies to a user message', () => {
  const body = {
    error_code: 'invalid_user_code',
    message: { fa: 'کد نامعتبر یا منقضی است.', en: 'Invalid or expired code.' },
  };
  expect(deviceErrorMessage(body, 'fa', 'x')).toBe('کد نامعتبر یا منقضی است.');
  expect(deviceErrorMessage(body, 'en', 'x')).toBe('Invalid or expired code.');
  expect(deviceErrorMessage({ message: 'already localized' }, 'fa', 'x')).toBe('already localized');
  expect(deviceErrorMessage({}, 'fa', 'fallback')).toBe('fallback');
});
