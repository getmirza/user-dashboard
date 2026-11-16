import { test, expect } from 'bun:test';

import { canSeeBackOffice } from './back-office-access';

test('an owner with every permission sees the back-office', () => {
  expect(canSeeBackOffice({ scopes: ['*:*'] })).toBe(true);
});

test('admin on the AI service or a back-office scope sees it', () => {
  expect(canSeeBackOffice({ scopes: ['admin:ai/*'] })).toBe(true);
  expect(canSeeBackOffice({ scopes: ['read:ai/backoffice'] })).toBe(true);
  expect(canSeeBackOffice({ claims: { scopes: ['update:ai/backoffice'] } })).toBe(true);
});

test('a normal user does not see it', () => {
  expect(canSeeBackOffice({ scopes: ['read:ai/ocr', 'admin:finance/*'] })).toBe(false);
  expect(canSeeBackOffice({ roles: ['user'] })).toBe(false);
  expect(canSeeBackOffice(null)).toBe(false);
});
