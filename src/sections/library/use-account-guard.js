import { useRef, useEffect, useCallback } from 'react';

import { track } from 'src/lib/track';
import { ussoMe } from 'src/lib/usso/auth';
import { refreshAccessTokenOnce } from 'src/lib/http/refresh';

import { useAuthContext } from 'src/auth/hooks';

import { accountOf, otherAccount } from './library-model';

// ----------------------------------------------------------------------

const WAIT_MS = 5_000;

const readMe = async () => {
  const me = await ussoMe({ allowRefresh: false });
  if (me) return me;
  // A refresh token works once: share the one refresh of all the page's requests.
  return (await refreshAccessTokenOnce()) ? ussoMe({ allowRefresh: false }) : null;
};

let asking = null; // focus, visibility and the feed ask at the same moment

/** Who is signed in; null when not known (offline, slow, signed out). */
const whoNow = () => {
  asking ??= readMe()
    .catch(() => null)
    .finally(() => {
      asking = null;
    });
  return Promise.race([asking, new Promise((done) => setTimeout(done, WAIT_MS, null))]);
};

/**
 * The sign-in is a cookie of the whole browser, so another tab can change the
 * account under this page. Then the page starts over: nobody's talk is shown to
 * somebody else and nothing is sent from the wrong account.
 *
 * `guard(maxAge)` is false when the account changed; a check younger than
 * `maxAge` ms counts.
 */
export function useAccountGuard() {
  const { user } = useAuthContext();
  const shown = useRef(user);
  shown.current = user;
  const checkedAt = useRef(0);

  const guard = useCallback(async (maxAge = 0) => {
    if (!shown.current || Date.now() - checkedAt.current < maxAge) return true;
    const now = await whoNow();
    checkedAt.current = Date.now(); // a failed check too: no storm while sign-in is down
    if (!now) return true; // the request itself will tell
    if (otherAccount(shown.current, now)) {
      track('agent_account_changed', {});
      window.location.reload();
      return false;
    }
    return true;
  }, []);

  useEffect(() => {
    const look = () => document.visibilityState === 'visible' && guard();
    window.addEventListener('focus', look);
    document.addEventListener('visibilitychange', look);
    return () => {
      window.removeEventListener('focus', look);
      document.removeEventListener('visibilitychange', look);
    };
  }, [guard]);

  return { guard, account: accountOf(user) };
}
