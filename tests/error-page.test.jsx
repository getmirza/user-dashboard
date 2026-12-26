// Guards the owner's rule (2026-11-16): a user never sees React error text,
// a stack trace or a developer page. When rendering fails, the app shows a
// plain page: one sentence, a reload button, a home link and a support link.
// The page must render with no theme or provider, so it still shows when the
// theme itself is what broke.
import { expect, test, describe } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';

import AppError from '../src/app/error';
import GlobalError from '../src/app/global-error';

function fakeError() {
  const error = new TypeError("Cannot read properties of undefined (reading 'map')");
  error.stack = `TypeError: ${error.message}\n    at Dashboard (webpack-internal:///./src/sections/overview/view.js:12:7)\n    at renderWithHooks (react-dom.development.js:1:1)`;
  error.digest = '1234567890';
  return error;
}

function assertPlain(html) {
  expect(html).toContain('مشکلی پیش آمد');
  expect(html).toContain('بارگیری دوباره');
  expect(html).toMatch(/href="\/"/);
  expect(html).toContain('mailto:support@getmirza.ir');
  for (const leak of ['TypeError', 'Error:', ' at ', 'Cannot read properties']) {
    expect(html).not.toContain(leak);
  }
  expect(html).not.toMatch(/[\w-]+\.js\b/);
}

describe('plain error page', () => {
  test('global error page renders plainly without any provider', () => {
    const html = renderToStaticMarkup(<GlobalError error={fakeError()} reset={() => {}} />);
    assertPlain(html);
    expect(html).toContain('<html');
  });

  test('route error page renders plainly without any provider', () => {
    const html = renderToStaticMarkup(<AppError error={fakeError()} reset={() => {}} />);
    assertPlain(html);
  });
});
