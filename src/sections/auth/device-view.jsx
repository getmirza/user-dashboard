'use client';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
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

import { SCOPE_ICON, SCOPE_LABELS } from './consent-view';
import { formatUserCode, deviceErrorMessage } from './device-code';

// ----------------------------------------------------------------------
// RFC 8628 device approval. USSO's verification_uri_complete lands here with
// ?user_code=XXXX-XXXX (e.g. the meeting extension). The signed-in user sees
// the requesting client and scopes, then approves or denies via
// GET/POST {USSO}/oauth/device with the session cookie. The device keeps
// polling /oauth/token and finishes sign-in on its own.
// ----------------------------------------------------------------------

const COPY = {
  fa: {
    title: 'تأیید ورود دستگاه',
    description: (name) => (
      <>
        <Box component="strong" sx={{ color: 'text.primary' }}>
          {name}
        </Box>{' '}
        می‌خواهد با حساب میرزای شما وارد شود. کد زیر باید با کدی که در اپلیکیشن می‌بینید یکی باشد:
      </>
    ),
    enterTitle: 'ورود با کد دستگاه',
    enterDescription: 'کدی را که اپلیکیشن یا اکستنشن نشان می‌دهد وارد کنید.',
    codeLabel: 'کد دستگاه',
    next: 'ادامه',
    unknownClient: 'یک اپلیکیشن',
    allow: 'تأیید ورود',
    deny: 'انصراف',
    allowed: 'ورود تأیید شد. به اکستنشن یا اپلیکیشن برگردید؛ این صفحه را می‌توانید ببندید.',
    denied: 'درخواست ورود رد شد. این صفحه را می‌توانید ببندید.',
    failed: 'بررسی کد انجام نشد. دوباره از اپلیکیشن وارد شوید.',
  },
  en: {
    title: 'Approve device sign-in',
    description: (name) => (
      <>
        <Box component="strong" sx={{ color: 'text.primary' }}>
          {name}
        </Box>{' '}
        wants to sign in with your Mirza account. Check that this code matches the one shown in the
        app:
      </>
    ),
    enterTitle: 'Sign in with a device code',
    enterDescription: 'Enter the code shown by the app or extension.',
    codeLabel: 'Device code',
    next: 'Continue',
    unknownClient: 'An application',
    allow: 'Approve sign-in',
    deny: 'Cancel',
    allowed: 'Sign-in approved. Return to the extension or app; you can close this page.',
    denied: 'Sign-in request denied. You can close this page.',
    failed: 'Could not check the code. Sign in again from the app.',
  },
};

async function ussoDevice(init, query = '') {
  const res = await fetch(`${ussoEndpoint('oauth/device')}${query}`, {
    credentials: 'include',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    ...init,
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, body };
}

export function DeviceView() {
  const searchParams = useSearchParams();
  const settings = useSettingsContext();

  const lang = settings.state?.lang === 'fa' || settings.state?.direction === 'rtl' ? 'fa' : 'en';
  const t = COPY[lang];

  const [userCode, setUserCode] = useState(() => formatUserCode(searchParams.get('user_code')));
  const [typedCode, setTypedCode] = useState('');
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(userCode));
  // '' | 'allow' | 'deny' while posting; 'allowed' | 'denied' when done.
  const [decision, setDecision] = useState('');

  useEffect(() => {
    if (!userCode) return undefined;
    let active = true;
    setLoading(true);
    setError('');
    ussoDevice({ method: 'GET' }, `?${new URLSearchParams({ user_code: userCode })}`)
      .then(({ ok, body }) => {
        if (!active) return;
        if (ok) setInfo(body);
        else setError(deviceErrorMessage(body, lang, t.failed));
      })
      .catch(() => active && setError(t.failed))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [userCode, lang, t.failed]);

  const decide = useCallback(
    async (approve) => {
      setDecision(approve ? 'allow' : 'deny');
      setError('');
      try {
        const { ok, body } = await ussoDevice({
          method: 'POST',
          body: JSON.stringify({ user_code: userCode, approve }),
        });
        if (!ok) throw new Error(deviceErrorMessage(body, lang, t.failed));
        setDecision(approve ? 'allowed' : 'denied');
      } catch (caught) {
        setDecision('');
        setError(caught.message || t.failed);
      }
    },
    [userCode, lang, t.failed]
  );

  const onEnterCode = (event) => {
    event.preventDefault();
    const code = formatUserCode(typedCode);
    if (code) setUserCode(code);
  };

  const done = decision === 'allowed' || decision === 'denied';
  const busy = decision === 'allow' || decision === 'deny';
  const scopes = info?.scope || [];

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
        {!userCode ? (
          <Stack component="form" spacing={2.5} onSubmit={onEnterCode}>
            <FormHead sx={{ mb: 0 }} title={t.enterTitle} description={t.enterDescription} />
            <TextField
              autoFocus
              label={t.codeLabel}
              value={typedCode}
              onChange={(event) => setTypedCode(formatUserCode(event.target.value))}
              slotProps={{ htmlInput: { dir: 'ltr', maxLength: 9, autoComplete: 'off' } }}
            />
            <Button type="submit" size="large" variant="contained" fullWidth disabled={!typedCode}>
              {t.next}
            </Button>
          </Stack>
        ) : (
          <Stack spacing={2.5}>
            <FormHead
              sx={{ mb: 0 }}
              title={t.title}
              description={t.description(info?.client_name || info?.client_id || t.unknownClient)}
            />

            <Typography
              dir="ltr"
              variant="h4"
              sx={{ textAlign: 'center', letterSpacing: 4, fontFamily: 'monospace' }}
            >
              {userCode}
            </Typography>

            {loading ? (
              <Stack alignItems="center">
                <CircularProgress size={28} />
              </Stack>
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
                      {SCOPE_LABELS[lang][scope] || scope}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            ) : null}

            {error ? (
              <Alert severity="error" role="alert">
                {error}
              </Alert>
            ) : null}

            {done ? (
              <Alert severity={decision === 'allowed' ? 'success' : 'info'} role="status">
                {decision === 'allowed' ? t.allowed : t.denied}
              </Alert>
            ) : null}

            {info && !done ? (
              <Stack spacing={1}>
                <Button
                  size="large"
                  variant="contained"
                  color="primary"
                  fullWidth
                  disabled={busy}
                  loading={decision === 'allow'}
                  onClick={() => decide(true)}
                >
                  {t.allow}
                </Button>
                <Button
                  size="large"
                  variant="outlined"
                  color="inherit"
                  fullWidth
                  disabled={busy}
                  loading={decision === 'deny'}
                  onClick={() => decide(false)}
                >
                  {t.deny}
                </Button>
              </Stack>
            ) : null}
          </Stack>
        )}
      </Paper>
    </Box>
  );
}
