'use client';

import { useAuthContext } from './use-auth-context';

// ----------------------------------------------------------------------

/**
 * Whether the signed-in user has a verified identifier (phone or email).
 *
 * USSO stores verification per identifier: `verified_at` is set once the
 * owner confirms a code, which the profile page already surfaces as
 * verified/unverified per row. A user counts as verified here as soon as any
 * one identifier is confirmed.
 *
 * While the session is still loading we report `verified: true` so the notice
 * never flashes at a user who turns out to be verified.
 */

function identifierLists(user) {
  return [user?.identifiers, user?.user_data?.identifiers].filter(Array.isArray);
}

function isVerifiedIdentifier(item) {
  return Boolean(item?.verified_at ?? item?.is_verified ?? item?.verified);
}

export function useIdentityVerified() {
  const { user, loading, authenticated } = useAuthContext();

  const lists = identifierLists(user);
  const hasAny = lists.some((list) => list.length > 0);
  const verified = lists.some((list) => list.some(isVerifiedIdentifier));

  return {
    verified: loading ? true : verified,
    loading,
    /**
     * Only prompt a signed-in user we can actually judge. When `/auth/me`
     * carries no identifiers at all we cannot tell verified from unverified,
     * so we stay quiet rather than accuse a verified user.
     */
    shouldPrompt: !loading && authenticated && hasAny && !verified,
  };
}
