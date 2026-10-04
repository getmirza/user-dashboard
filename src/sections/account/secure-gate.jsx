'use client';

import PropTypes from 'prop-types';
import { useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { UssoAltcha } from 'src/components/usso-altcha/usso-altcha';

// ----------------------------------------------------------------------
// Secure-session gate. Sensitive controls below stay disabled until this
// reports `ready`. Passkey first (one step, no captcha), then OAuth re-login,
// then OTP (captcha only here, to protect SMS/email delivery).
// ----------------------------------------------------------------------

function formatRemaining(ms) {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}

const OAUTH_ICONS = { google: 'socials:google' };

export function SecureGate({ secure, purpose }) {
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'en' ? 'en' : 'fa';
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [target, setTarget] = useState(0);
  const [captcha, setCaptcha] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [code, setCode] = useState('');

  const otpTargets = secure.methods.otp;
  const chosen = otpTargets[target];

  const run = useCallback(
    async (key, fn) => {
      setBusy(key);
      setError('');
      try {
        await fn();
      } catch (err) {
        setError(err?.message || t('account.secure.failed'));
      } finally {
        setBusy('');
      }
    },
    [t]
  );

  const onCaptcha = useCallback((ev) => {
    const raw = ev?.detail?.payload || '';
    const ok = ev?.detail?.state === 'verified' && typeof raw === 'string' && raw.length > 20;
    setCaptcha(ok ? raw : '');
  }, []);

  if (secure.loading) {
    return (
      <Stack direction="row" spacing={1} alignItems="center" sx={{ py: 2 }}>
        <CircularProgress size={16} />
        <Typography variant="body2" color="text.secondary">
          {t('account.secure.checking')}
        </Typography>
      </Stack>
    );
  }

  if (secure.ready) {
    return (
      <Alert
        severity="success"
        icon={<Iconify icon="solar:shield-check-bold" width={22} />}
        sx={{ mb: 3 }}
        role="status"
      >
        <Typography variant="subtitle2">{t('account.secure.readyTitle')}</Typography>
        <Typography variant="body2">
          {t('account.secure.readyBody', { time: formatRemaining(secure.remainingMs) })}
        </Typography>
      </Alert>
    );
  }

  const nothingAvailable =
    !secure.passkeyAvailable && otpTargets.length === 0 && secure.methods.oauth.length === 0;

  return (
    <Box
      component="section"
      aria-labelledby="secure-gate-title"
      sx={{
        mb: 3,
        p: { xs: 2, sm: 3 },
        borderRadius: 1.5,
        border: (theme) =>
          `1px solid ${theme.vars?.palette.warning.light || theme.palette.warning.light}`,
        bgcolor: (theme) => theme.vars?.palette.warning.lighter || theme.palette.warning.lighter,
      }}
    >
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Iconify
          icon="solar:shield-keyhole-bold-duotone"
          width={28}
          sx={{ color: 'warning.dark', flexShrink: 0 }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography id="secure-gate-title" variant="subtitle1">
            {secure.expired || secure.hasPendingAction
              ? t('account.secure.expiredTitle')
              : t('account.secure.title', { purpose })}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {secure.hasPendingAction ? t('account.secure.resumeHint') : t('account.secure.hint')}
          </Typography>

          {error ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          ) : null}

          {nothingAvailable ? (
            <Stack spacing={1.5}>
              <Alert severity="info">{t('account.secure.needContact')}</Alert>
              <Button
                href={paths.dashboard.profile}
                variant="contained"
                size="small"
                sx={{ alignSelf: 'flex-start' }}
              >
                {t('account.secure.addContact')}
              </Button>
            </Stack>
          ) : (
            <Stack spacing={2}>
              {secure.passkeyAvailable ? (
                <Button
                  variant="contained"
                  onClick={() => run('passkey', secure.withPasskey)}
                  disabled={Boolean(busy)}
                  startIcon={
                    busy === 'passkey' ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <Iconify icon="ic:round-vpn-key" />
                    )
                  }
                  sx={{ alignSelf: 'flex-start' }}
                >
                  {t('account.secure.passkey')}
                </Button>
              ) : null}

              {secure.methods.oauth.length ? (
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {secure.methods.oauth.map((provider) => (
                    <Button
                      key={provider}
                      variant="outlined"
                      onClick={() => secure.withOAuth(provider)}
                      disabled={Boolean(busy)}
                      startIcon={
                        <Iconify icon={OAUTH_ICONS[provider] || 'eva:external-link-fill'} />
                      }
                    >
                      {t('account.secure.oauth', { provider })}
                    </Button>
                  ))}
                </Stack>
              ) : null}

              {chosen ? (
                <Stack spacing={1.5}>
                  {secure.passkeyAvailable || secure.methods.oauth.length ? (
                    <Typography variant="caption" color="text.secondary">
                      {t('account.secure.orCode')}
                    </Typography>
                  ) : null}
                  {otpTargets.length > 1 ? (
                    <TextField
                      select
                      size="small"
                      label={t('account.secure.sendTo')}
                      value={target}
                      onChange={(e) => {
                        setTarget(Number(e.target.value));
                        setOtpSent(false);
                      }}
                      sx={{ maxWidth: 320 }}
                    >
                      {otpTargets.map((item, index) => (
                        <MenuItem key={item.identifier} value={index} dir="ltr">
                          {item.identifier}
                        </MenuItem>
                      ))}
                    </TextField>
                  ) : null}
                  {!otpSent ? (
                    <>
                      <UssoAltcha language={lang} onStateChange={onCaptcha} />
                      <Button
                        variant="outlined"
                        disabled={Boolean(busy) || !captcha}
                        onClick={() =>
                          run('otp', async () => {
                            await secure.sendOtp({ ...chosen, captchaPayload: captcha });
                            setOtpSent(true);
                          })
                        }
                        startIcon={
                          busy === 'otp' ? <CircularProgress size={16} color="inherit" /> : null
                        }
                        sx={{ alignSelf: 'flex-start' }}
                      >
                        {t('account.secure.sendCode', { target: chosen.identifier })}
                      </Button>
                    </>
                  ) : (
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={1.5}
                      alignItems={{ sm: 'center' }}
                    >
                      <TextField
                        size="small"
                        label={t('account.secure.code')}
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        autoComplete="one-time-code"
                        inputProps={{ inputMode: 'numeric', dir: 'ltr' }}
                        sx={{ maxWidth: 200 }}
                      />
                      <Button
                        variant="contained"
                        disabled={Boolean(busy) || !code.trim()}
                        onClick={() => run('verify', () => secure.verifyOtp({ ...chosen, code }))}
                      >
                        {busy === 'verify' ? t('actions.saving') : t('account.secure.verify')}
                      </Button>
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => {
                          setOtpSent(false);
                          setCode('');
                          setCaptcha('');
                        }}
                      >
                        {t('account.secure.resend')}
                      </Button>
                    </Stack>
                  )}
                </Stack>
              ) : null}
            </Stack>
          )}
        </Box>
      </Stack>
    </Box>
  );
}

SecureGate.propTypes = {
  secure: PropTypes.object.isRequired,
  purpose: PropTypes.string,
};
