'use client';

import { useAuthContext } from './use-auth-context';

// ----------------------------------------------------------------------

/**
 * Whether the signed-in user has completed identity verification (KYC).
 *
 * USSO marks a successful KYC in two ways (see `activate_user` in
 * `usso/app/apps/identity/kyc/services.py`): it appends the `exchange-user`
 * role and stores a verified `national_id` identifier. The role is what
 * `/auth/me` returns, so it is the primary signal; the identifier is checked
 * too because a token minted before the role was added would otherwise read
 * as unverified until the session refreshes.
 *
 * While the session is still loading we report `verified: true` so the banner
 * never flashes at a user who turns out to be verified.
 */

const VERIFIED_ROLE = 'exchange-user';
const NATIONAL_ID = 'national_id';

function hasVerifiedNationalId(user) {
  const lists = [user?.identifiers, user?.user_data?.identifiers].filter(Array.isArray);

  return lists.some((list) =>
    list.some((item) => {
      const type = String(item?.type ?? item?.identifier_type ?? '').toLowerCase();
      if (type !== NATIONAL_ID) return false;
      return Boolean(item?.verified_at ?? item?.is_verified ?? item?.verified);
    })
  );
}

export function useIdentityVerified() {
  const { user, loading, authenticated } = useAuthContext();

  const roles = Array.isArray(user?.roles) ? user.roles : [];
  const hasRole = roles.some((role) => String(role).toLowerCase() === VERIFIED_ROLE);

  const verified = hasRole || hasVerifiedNationalId(user);

  return {
    verified: loading ? true : verified,
    loading,
    // Only a signed-in, unverified user should be prompted to verify.
    shouldPrompt: !loading && authenticated && !verified,
  };
}
