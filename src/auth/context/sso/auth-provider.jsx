'use client';

import { useSetState } from 'minimal-shared/hooks';
import { useMemo, useEffect, useCallback } from 'react';

import { paths } from 'src/routes/paths';

import { ussoMe } from 'src/lib/usso/auth';
import { purgeLegacyAccessToken } from 'src/lib/auth-token';

import { AuthContext } from '../auth-context';

// ----------------------------------------------------------------------
// USSO provider: cookie session via /auth/me (+ refresh fallback).
// ----------------------------------------------------------------------

export function SSOAuthProvider({ children }) {
  const { state, setState } = useSetState({ user: null, loading: true });

  const checkUserSession = useCallback(async () => {
    try {
      purgeLegacyAccessToken();
      const me = await ussoMe();

      if (me) {
        setState({ user: me, loading: false });
        return;
      }

      setState({ user: null, loading: false });
    } catch {
      setState({ user: null, loading: false });
    }
  }, [setState]);

  useEffect(() => {
    checkUserSession();
  }, [checkUserSession]);

  const status = state.loading ? 'loading' : state.user ? 'authenticated' : 'unauthenticated';

  const memoizedValue = useMemo(
    () => ({
      user: state.user,
      checkUserSession,
      loading: status === 'loading',
      authenticated: status === 'authenticated',
      unauthenticated: status === 'unauthenticated',
      ssoLoginUrl: paths.auth.signIn,
    }),
    [checkUserSession, state.user, status]
  );

  return <AuthContext value={memoizedValue}>{children}</AuthContext>;
}
