'use client';

import { useMemo, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { useSearchParams } from 'src/routes/hooks';

import { CONFIG } from 'src/global-config';
import { ussoEndpoint } from 'src/lib/usso/auth';
import { DirectionToggle } from 'src/layouts/components/direction-toggle';

import { Logo } from 'src/components/logo';
import { Iconify } from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';

import { FormHead } from 'src/auth/components/form-head';

// ----------------------------------------------------------------------
// OAuth consent UI. USSO /oauth/authorize redirects here with client_id,
// client_name, scope and redirect_uri (= USSO consent URL carrying `state`).
// The decision is a native form POST to the same USSO base as auth/me, so
// the session cookie goes with it, and the browser itself follows the 302 to
// the client redirect_uri (often a custom app scheme such as mirza-flow's).
// ----------------------------------------------------------------------

export const SCOPE_ICON = {
  openid: 'solar:user-id-bold',
  profile: 'solar:user-rounded-bold',
  read: 'solar:eye-bold',
  write: 'solar:pen-bold',
};

const COPY = {
  fa: {
    title: 'درخواست دسترسی',
    description: (name) => (
      <>
        اپلیکیشن{' '}
        <Box component="strong" sx={{ color: 'text.primary' }}>
          {name}
        </Box>{' '}
        درخواست دسترسی به حساب کاربری شما در میرزا را دارد:
      </>
    ),
    unknownClient: 'یک اپلیکیشن',
    scopes: {
      openid: 'شناسه کاربری و احراز هویت',
      profile: 'اطلاعات حساب و پروفایل',
      read: 'دسترسی خواندن داده‌ها و سرویس‌ها',
      write: 'دسترسی ثبت و ویرایش داده‌ها (مانند دیکته)',
    },
    allow: 'تأیید و صدور دسترسی',
    deny: 'انصراف',
    invalidRequest: 'درخواست دسترسی نامعتبر است. از اپلیکیشن دوباره وارد شوید.',
    submitted: 'در حال بازگشت به اپلیکیشن… اگر اپلیکیشن باز نشد، این صفحه را ببندید.',
  },
  en: {
    title: 'Access request',
    description: (name) => (
      <>
        <Box component="strong" sx={{ color: 'text.primary' }}>
          {name}
        </Box>{' '}
        wants to access your Mirza account:
      </>
    ),
    unknownClient: 'An application',
    scopes: {
      openid: 'User ID and authentication',
      profile: 'Account and profile information',
      read: 'Read your data and services',
      write: 'Create and edit data (such as dictation)',
    },
    allow: 'Allow access',
    deny: 'Cancel',
    invalidRequest: 'This access request is not valid. Sign in again from the app.',
    submitted: 'Returning to the app… If the app did not open, you can close this page.',
  },
};

export const SCOPE_LABELS = { fa: COPY.fa.scopes, en: COPY.en.scopes };

/** USSO sends `state` only inside redirect_uri; accept a top-level one too. */
function resolveState(searchParams) {
  const direct = searchParams.get('state');
  if (direct) return direct;

  const redirectUri = searchParams.get('redirect_uri');
  if (!redirectUri) return '';
  try {
    return new URL(redirectUri).searchParams.get('state') || '';
  } catch {
    return '';
  }
}

function parseScopes(raw) {
  return [
    ...new Set(
      String(raw || '')
        .split(/\s+/)
        .filter(Boolean)
    ),
  ];
}

function consentAction(state, consent) {
  const query = new URLSearchParams({ state, consent: String(consent) }).toString();
  return `${ussoEndpoint('oauth/consent')}?${query}`;
}

export function ConsentView() {
  const searchParams = useSearchParams();
  const settings = useSettingsContext();

  const isFa = settings.state?.lang === 'fa' || settings.state?.direction === 'rtl';
  const t = COPY[isFa ? 'fa' : 'en'];

  const state = useMemo(() => resolveState(searchParams), [searchParams]);

  // Verified state from server-side session to prevent query-parameter spoofing
  const [verifiedInfo, setVerifiedInfo] = useState(null);
  const [loading, setLoading] = useState(Boolean(state));

  useEffect(() => {
    if (!state) return;
    let active = true;

    async function fetchConsentInfo() {
      try {
        const res = await fetch(`/api/usso/oauth/consent-info?state=${encodeURIComponent(state)}`, {
          credentials: 'include',
        });
        if (res.ok) {
          const data = await res.json();
          if (active) setVerifiedInfo(data);
        }
      } catch {
        /* fallback to query params if network fails */
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchConsentInfo();
    return () => {
      active = false;
    };
  }, [state]);

  const clientName =
    verifiedInfo?.client_name ||
    searchParams.get('client_name') ||
    searchParams.get('client_id') ||
    '';
  const scopes = useMemo(
    () => (verifiedInfo?.scopes ? verifiedInfo.scopes : parseScopes(searchParams.get('scope'))),
    [verifiedInfo, searchParams]
  );

  // 'allow' | 'deny' once the form is posted; the session is single-use.
  const [submitted, setSubmitted] = useState('');

  const onSubmit = (event) => {
    if (submitted) {
      event.preventDefault();
      return;
    }
    const decision = event.nativeEvent.submitter?.value || 'allow';
    // Lock the buttons after the browser has built the POST; disabling the
    // submitter during the submit event could drop its formAction.
    setTimeout(() => setSubmitted(decision), 0);
  };

  return (
    <Box
      sx={(theme) => ({
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        px: 2,
        py: 6,
        position: 'relative',
        backgroundImage: `radial-gradient(ellipse at top, ${theme.vars.palette.primary.lighter}55 0%, transparent 55%)`,
      })}
    >
      <Box sx={{ position: 'absolute', top: 16, insetInlineEnd: 16 }}>
        <DirectionToggle />
      </Box>

      <Stack spacing={1.5} alignItems="center">
        <Logo isSingle href="/" sx={{ width: 56, height: 56 }} />
        <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
          {CONFIG.appName}
        </Typography>
      </Stack>

      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4 },
          width: 1,
          maxWidth: 420,
          borderRadius: 2.5,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <form method="POST" action={consentAction(state, true)} onSubmit={onSubmit}>
          <Stack spacing={2.5}>
            <FormHead
              sx={{ mb: 0 }}
              title={t.title}
              description={t.description(clientName || t.unknownClient)}
            />

            {!state ? (
              <Alert severity="error" role="alert">
                {t.invalidRequest}
              </Alert>
            ) : null}

            {scopes.length ? (
              <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, listStyle: 'none' }}>
                {scopes.map((scope) => (
                  <Stack
                    key={scope}
                    component="li"
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    sx={{
                      px: 1.5,
                      py: 1.25,
                      borderRadius: 1,
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Box
                      sx={(theme) => ({
                        width: 36,
                        height: 36,
                        flexShrink: 0,
                        display: 'flex',
                        borderRadius: 1,
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'primary.main',
                        bgcolor: `rgba(${theme.vars.palette.primary.mainChannel} / 0.08)`,
                      })}
                    >
                      <Iconify icon={SCOPE_ICON[scope] || 'solar:shield-check-bold'} />
                    </Box>
                    <Typography variant="body2" sx={{ color: 'text.primary' }}>
                      {t.scopes[scope] || scope}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            ) : null}

            {submitted ? (
              <Alert severity="info" role="status">
                {t.submitted}
              </Alert>
            ) : null}

            <Stack spacing={1}>
              <Button
                type="submit"
                name="decision"
                value="allow"
                size="large"
                variant="contained"
                color="primary"
                fullWidth
                disabled={!state || Boolean(submitted)}
                loading={submitted === 'allow'}
              >
                {t.allow}
              </Button>
              <Button
                type="submit"
                name="decision"
                value="deny"
                formAction={consentAction(state, false)}
                size="large"
                variant="outlined"
                color="inherit"
                fullWidth
                disabled={!state || Boolean(submitted)}
                loading={submitted === 'deny'}
              >
                {t.deny}
              </Button>
            </Stack>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
}
