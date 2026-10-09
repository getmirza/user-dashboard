'use client';

import { useRef, useState, useEffect } from 'react';

import { paths } from 'src/routes/paths';
import { useRouter, usePathname } from 'src/routes/hooks';

import { refreshAccessTokenOnce } from 'src/lib/http/refresh';

import { SplashScreen } from 'src/components/loading-screen';

import { useAuthContext } from '../hooks';

// ----------------------------------------------------------------------
// Protect dashboard. On a dead access token: refresh first, stay put if
// that works. Only send the user to sign-in when refresh itself fails.
// ----------------------------------------------------------------------

export function SSOAuthGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { authenticated, loading, checkUserSession } = useAuthContext();
  const [isChecking, setIsChecking] = useState(true);
  const triedRefresh = useRef(false);
  const refreshWorked = useRef(false);

  useEffect(() => {
    if (loading) return undefined;

    if (authenticated) {
      setIsChecking(false);
      return undefined;
    }

    let cancelled = false;

    const recoverOrRedirect = async () => {
      if (!triedRefresh.current) {
        triedRefresh.current = true;
        const refreshed = await refreshAccessTokenOnce();
        if (cancelled) return;
        if (refreshed) {
          refreshWorked.current = true;
          await checkUserSession?.();
          return;
        }
      }

      if (cancelled) return;
      if (refreshWorked.current) {
        setIsChecking(false);
        return;
      }
      // Keep the query: OAuth consent needs its client/state params after sign-in.
      const returnTo = pathname ? `${pathname}${window.location.search}` : paths.dashboard.root;
      const query = new URLSearchParams({ returnTo }).toString();
      router.replace(`${paths.auth.signIn}/?${query}`);
    };

    recoverOrRedirect();
    return () => {
      cancelled = true;
    };
  }, [authenticated, checkUserSession, loading, pathname, router]);

  if (loading || isChecking) return <SplashScreen />;

  return <>{children}</>;
}
