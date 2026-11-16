import { test, expect } from 'bun:test';

import { slashPolicy } from './slash-policy';

test('another service’s address never gets a permanent redirect', () => {
  expect(slashPolicy('/api/ai/v1/backoffice/compare/me')).toEqual({ action: 'unavailable' });
  expect(slashPolicy('/api/ai/v1/backoffice/compare/me/')).toEqual({ action: 'unavailable' });
  expect(slashPolicy('/api/saas/v1/enrollments/quotas')).toEqual({ action: 'unavailable' });
});

test('pages keep their trailing slash, as before', () => {
  expect(slashPolicy('/back-office')).toEqual({ action: 'redirect', pathname: '/back-office/' });
  expect(slashPolicy('/back-office/')).toEqual({ action: 'next' });
  expect(slashPolicy('/')).toEqual({ action: 'next' });
});

test('the site’s own API routes behave as before', () => {
  expect(slashPolicy('/api/proxy')).toEqual({ action: 'redirect', pathname: '/api/proxy/' });
  expect(slashPolicy('/api/usso/oauth/consent-info')).toEqual({
    action: 'redirect',
    pathname: '/api/usso/oauth/consent-info/',
  });
  expect(slashPolicy('/api/usso/oauth/consent-info/')).toEqual({ action: 'next' });
});

test('files and build assets are left alone', () => {
  expect(slashPolicy('/favicon.ico')).toEqual({ action: 'next' });
  expect(slashPolicy('/brand/mirza-mark.svg')).toEqual({ action: 'next' });
  expect(slashPolicy('/_next/static/chunks/abc')).toEqual({ action: 'next' });
});
