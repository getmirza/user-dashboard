'use client';

import { useEffect, useSyncExternalStore } from 'react';

import { usePathname } from 'src/routes/hooks';

import { getBackofficeAccess } from 'src/lib/toolkit/backoffice';
import { createAccessStore, watchAccessExpiry } from 'src/lib/toolkit/backoffice-access';

import { useAuthContext } from 'src/auth/hooks';

// ----------------------------------------------------------------------
// True only when the server confirmed back-office access for the signed-in
// person. False while loading, on 403, on any error and after sign-out.

const store = createAccessStore({ check: () => getBackofficeAccess() });

export function useBackofficeAccess() {
  const { user } = useAuthContext();
  const pathname = usePathname();
  const userKey = user ? String(user.uid || user.sub || user.id || user.user_id || '') : '';

  // Re-run on sign-in change and on navigation (the store only asks the
  // server again when its short-lived answer has expired).
  useEffect(() => {
    store.sync(userKey || null);
  }, [userKey, pathname]);

  // Staying on one page must not keep an old "yes" past the time limit.
  useEffect(() => {
    if (!userKey) return undefined;
    return watchAccessExpiry(store, () => userKey);
  }, [userKey]);

  return useSyncExternalStore(
    store.subscribe,
    () => store.getSnapshot(userKey),
    () => false
  );
}
