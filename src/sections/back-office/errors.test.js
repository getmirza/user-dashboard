import { test, expect } from 'bun:test';

import { financeErrorMessage, backOfficeErrorMessage } from './errors';

const failed = (status, data) => ({ response: { status, data } });

test('401 asks the admin to sign in', () => {
  expect(backOfficeErrorMessage(failed(401))).toContain('وارد حساب');
});

test('403 without a backoffice scope explains the access problem', () => {
  expect(backOfficeErrorMessage(failed(403, { error_code: 'backoffice_forbidden' }))).toContain(
    'دسترسی ندارد'
  );
});

test('403 on reveal with an API key says a person must sign in', () => {
  expect(backOfficeErrorMessage(failed(403, { error_code: 'human_required' }))).toContain(
    'ورود شخصی'
  );
});

test('403 on a note write says the account cannot save notes', () => {
  expect(
    backOfficeErrorMessage(failed(403, { error_code: 'backoffice_forbidden' }), { writing: true })
  ).toContain('یادداشت');
});

test('404 and 422 have their own messages', () => {
  expect(backOfficeErrorMessage(failed(404))).toContain('پیدا نشد');
  expect(backOfficeErrorMessage(failed(422))).toContain('معتبر نیست');
});

test('unknown failures fall back to Persian text, never the English server detail', () => {
  const message = backOfficeErrorMessage({
    response: { status: 500, data: { detail: 'Internal error' } },
    friendlyMessage: 'Internal error',
  });
  expect(message).not.toContain('Internal');
  expect(message).toContain('دوباره تلاش کنید');
});

test('finance errors map to a Persian message for each code', () => {
  expect(financeErrorMessage('finance_not_configured')).toContain('تنظیم نشده');
  expect(financeErrorMessage('finance_unavailable:ReadTimeout')).toContain('در دسترس نیست');
});
