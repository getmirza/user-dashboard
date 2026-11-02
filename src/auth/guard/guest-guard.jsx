'use client';

import { useRef, useState, useEffect } from 'react';

import { useRouter, useSearchParams } from 'src/routes/hooks';
import { isSafeRedirectUrl } from 'src/routes/utils/redirect';

import { CONFIG } from 'src/global-config';
import { refreshAccessTokenOnce } from 'src/lib/http/refresh';

import { SplashScreen } from 'src/components/loading-screen';

import { useAuthContext } from '../hooks';

// ----------------------------------------------------------------------
// Sign-in page: if a refresh cookie is still valid, skip the form.
// ----------------------------------------------------------------------

export function GuestGuard({ children }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { loading, authenticated, checkUserSession } = useAuthContext();

  const rawTarget = searchParams.get('returnTo') ?? searchParams.get('redirect_to');
  const returnTo = isSafeRedirectUrl(rawTarget) ? rawTarget : CONFIG.auth.redirectPath;

  const [isChecking, setIsChecking] = useState(true);
  const triedRefresh = useRef(false);

  useEffect(() => {
    const checkPermissions = async () => {
      if (loading) {
        return;
      }

      if (authenticated) {
        if (returnTo.startsWith('http://') || returnTo.startsWith('https://')) {
          window.location.href = returnTo;
        } else {
          router.replace(returnTo);
        }
        return;
      }

      if (!triedRefresh.current) {
        triedRefresh.current = true;
        const refreshed = await refreshAccessTokenOnce();
        if (refreshed) {
          await checkUserSession?.();
          return;
        }
      }

      setIsChecking(false);
    };

    checkPermissions();
  }, [authenticated, checkUserSession, loading, returnTo, router]);

  if (isChecking) {
    return <SplashScreen />;
  }

  return <>{children}</>;
}
