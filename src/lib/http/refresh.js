import { ussoRefresh } from 'src/lib/usso/auth';
import { purgeLegacyAccessToken } from 'src/lib/auth-token';

// ----------------------------------------------------------------------
// Shared, single-flight cookie refresh used by every HTTP client.
// GET /auth/refresh — redirect to sign-in only if that call fails.
// ----------------------------------------------------------------------

let refreshPromise = null;

export function isSignInLocation() {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.includes('/auth/sign-in');
}

/** Resolves true when USSO GET /auth/refresh succeeds. */
export function refreshAccessTokenOnce() {
  if (!refreshPromise) {
    refreshPromise = ussoRefresh()
      .then((result) => Boolean(result))
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export function redirectToSignIn(loginUrl) {
  if (typeof window === 'undefined') return;
  if (isSignInLocation()) return;
  purgeLegacyAccessToken();
  const signIn = loginUrl || '/auth/sign-in/';
  const returnTo = encodeURIComponent(`${window.location.pathname}${window.location.search}`);
  const sep = signIn.includes('?') ? '&' : '?';
  window.location.href = `${signIn}${sep}returnTo=${returnTo}`;
}
