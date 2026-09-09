const STORAGE_KEY = 'panel_usso_passkey_device';

/**
 * Local hint that this browser previously completed a passkey login/registration.
 * Used only to decide whether to auto-prompt WebAuthn on the sign-in page.
 * Cleared after any failed passkey attempt so cold visitors are never prompted.
 */

/** Remember that this browser has completed passkey registration or login. */
export function markPasskeyOnDevice() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    /* ignore quota / private mode */
  }
}

export function clearPasskeyOnDevice() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export function hasPasskeyOnDevice() {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}
