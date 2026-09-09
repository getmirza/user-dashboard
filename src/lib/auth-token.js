// ----------------------------------------------------------------------
// Auth is cookie-only. This helper only drops leftover JWTs from older
// panel builds that used localStorage (`usso_access_token`).
// ----------------------------------------------------------------------

const TOKEN_KEY = 'usso_access_token';

export function purgeLegacyAccessToken() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore quota / private-mode
  }
}
