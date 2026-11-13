import { test, expect, afterEach } from 'bun:test';

const { createClient } = await import('./create-client');

const realWindow = globalThis.window;

function reject401(config) {
  const error = new Error('Unauthorized');
  error.config = config;
  error.response = { status: 401, data: {}, config };
  return Promise.reject(error);
}

function fakeWindow() {
  const win = { location: { pathname: '/dashboard/account/billing', search: '', href: '' } };
  globalThis.window = win;
  return win;
}

afterEach(() => {
  globalThis.window = realWindow;
});

test('a 401 on a normal call still sends the person to sign-in when refresh fails', async () => {
  const win = fakeWindow();
  const client = createClient({ baseURL: 'http://x', loginUrl: '/auth/sign-in/' });
  await client.get('/a', { adapter: reject401 }).catch(() => {});
  expect(win.location.href).toContain('/auth/sign-in/');
});

test('a 401 on a call marked skipAuthRedirect does not refresh or redirect', async () => {
  const win = fakeWindow();
  const client = createClient({ baseURL: 'http://x', loginUrl: '/auth/sign-in/' });
  let thrown;
  await client.get('/a', { adapter: reject401, skipAuthRedirect: true }).catch((e) => {
    thrown = e;
  });
  expect(win.location.href).toBe('');
  expect(thrown.response.status).toBe(401);
});
