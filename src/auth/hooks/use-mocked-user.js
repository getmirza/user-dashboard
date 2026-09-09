import { useMemo } from 'react';

import { useAuthContext } from './use-auth-context';

// ----------------------------------------------------------------------
// Maps USSO /auth/me payload to the shape Minimal UI expects.
// ----------------------------------------------------------------------

function normalizeUser(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const claims = raw.claims || {};
  const email = raw.email || claims.email || '';
  const phone = raw.phone || claims.phone || '';
  const first = raw.first_name || claims.first_name || '';
  const last = raw.last_name || claims.last_name || '';
  const nameFromParts = [first, last].filter(Boolean).join(' ').trim();

  return {
    ...raw,
    id: raw.uid || raw.sub || raw.id || raw.user_id || '',
    uid: raw.uid || raw.sub || raw.user_id || '',
    displayName:
      raw.displayName ||
      raw.name ||
      nameFromParts ||
      email ||
      phone ||
      raw.username ||
      'User',
    email,
    phoneNumber: phone,
    photoURL: raw.photoURL || raw.avatar_url || claims.avatar_url || '',
    role: raw.role || (Array.isArray(raw.roles) ? raw.roles[0] : 'user'),
  };
}

/**
 * Drop-in replacement for Minimal's mocked user hook — returns the live SSO user.
 */
export function useMockedUser() {
  const { user } = useAuthContext();
  const normalized = useMemo(() => normalizeUser(user), [user]);
  return { user: normalized };
}

export { normalizeUser };
