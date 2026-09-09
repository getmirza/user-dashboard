import { redirectToSignIn, refreshAccessTokenOnce } from './refresh';

// ----------------------------------------------------------------------
// fetch() wrapper for services that talk to backends directly
// (notification, shop, wallets, saas, usso profile, ...).
// Cookie session only — never attach a Bearer from storage.
// ----------------------------------------------------------------------

export async function fetchWithAuth(url, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.delete('Authorization');
  headers.delete('authorization');

  const init = { ...options, headers, credentials: 'include' };
  const res = await fetch(url, init);

  if (res.status !== 401) return res;

  const refreshed = await refreshAccessTokenOnce();
  if (!refreshed) {
    redirectToSignIn();
    return res;
  }

  return fetch(url, init);
}
