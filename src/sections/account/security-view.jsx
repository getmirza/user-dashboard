'use client';

import { toast } from 'sonner';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { ussoLogout } from 'src/lib/usso/auth';
import { isWebAuthnAvailable } from 'src/lib/usso/webauthn';
import { useSecureSession } from 'src/lib/usso/secure-session';
import { markPasskeyOnDevice } from 'src/lib/usso/passkey-hint';
import {
  ussoSetPassword,
  ussoListPasskeys,
  ussoRegisterPasskey,
  ussoDeleteCredential,
} from 'src/lib/usso/security';

import { Iconify } from 'src/components/iconify';

import { useAuthContext } from 'src/auth/hooks';

import { SecureGate } from './secure-gate';
import { AccountShell } from './account-shell';

// ----------------------------------------------------------------------

function Locked({ locked, children }) {
  const { t } = useTranslate();
  return locked ? (
    <Tooltip title={t('account.secure.lockedTooltip')}>
      <span>{children}</span>
    </Tooltip>
  ) : (
    children
  );
}

export function SecurityView() {
  const { t } = useTranslate();
  const router = useRouter();
  const { checkUserSession } = useAuthContext();
  const secure = useSecureSession();
  const locked = !secure.ready;
  const webauthnOk = isWebAuthnAvailable();

  const [passkeys, setPasskeys] = useState([]);
  const [loadingPasskeys, setLoadingPasskeys] = useState(true);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const loadPasskeys = useCallback(async () => {
    setLoadingPasskeys(true);
    try {
      setPasskeys((await ussoListPasskeys()).items);
    } catch {
      setPasskeys([]);
    } finally {
      setLoadingPasskeys(false);
    }
  }, []);

  useEffect(() => {
    loadPasskeys();
  }, [loadPasskeys]);

  const guarded = (key, fn, failKey) =>
    secure
      .runSecure(async () => {
        setError('');
        setBusy(key);
        try {
          await fn();
        } finally {
          setBusy('');
        }
      })
      .catch((err) => setError(err?.message || t(failKey)));

  const changePassword = () => {
    if (password.length < 8) {
      setError(t('profile.security.passwordPolicy'));
      return undefined;
    }
    if (password !== confirm) {
      setError(t('profile.security.passwordMismatch'));
      return undefined;
    }
    return guarded(
      'password',
      async () => {
        await ussoSetPassword({ newPassword: password });
        toast.success(t('profile.security.passwordChanged'));
        await ussoLogout();
        await checkUserSession?.();
        router.replace(
          `${paths.auth.signIn}?returnTo=${encodeURIComponent(paths.dashboard.security)}`
        );
      },
      'profile.security.passwordFailed'
    );
  };

  const addPasskey = () =>
    guarded(
      'passkey',
      async () => {
        await ussoRegisterPasskey();
        markPasskeyOnDevice();
        toast.success(t('profile.security.passkeyAdded'));
        await loadPasskeys();
        await secure.reloadMethods();
      },
      'profile.security.passkeyFailed'
    );

  const removePasskey = (uid) =>
    guarded(
      `delete:${uid}`,
      async () => {
        await ussoDeleteCredential(uid);
        toast.success(t('profile.security.passkeyRemoved'));
        await loadPasskeys();
        await secure.reloadMethods();
      },
      'profile.security.passkeyRemoveFailed'
    );

  return (
    <AccountShell title={t('account.title')} subtitle={t('account.security.subtitle')}>
      <SecureGate secure={secure} purpose={t('account.security.purpose')} />

      {error ? (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      ) : null}

      <Card sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ sm: 'center' }}
          spacing={1.5}
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography variant="subtitle1">{t('profile.security.passkeyTitle')}</Typography>
            <Typography variant="body2" color="text.secondary">
              {t('profile.security.passkeyHint')}
            </Typography>
          </Box>
          <Locked locked={locked}>
            <Button
              variant="outlined"
              disabled={locked || Boolean(busy) || !webauthnOk}
              onClick={addPasskey}
              startIcon={
                busy === 'passkey' ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <Iconify icon="ic:round-vpn-key" />
                )
              }
            >
              {t('profile.security.addPasskey')}
            </Button>
          </Locked>
        </Stack>
        {!webauthnOk ? (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {t('profile.security.webauthnUnavailable')}
          </Alert>
        ) : null}
        {loadingPasskeys ? (
          <CircularProgress size={16} />
        ) : passkeys.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t('profile.security.noPasskeys')}
          </Typography>
        ) : (
          <Stack
            divider={<Divider flexItem />}
            sx={{
              borderRadius: 1,
              border: (theme) =>
                `1px solid ${theme.vars?.palette.divider || theme.palette.divider}`,
            }}
          >
            {passkeys.map((item) => (
              <Stack
                key={item.uid}
                direction="row"
                alignItems="center"
                spacing={1.5}
                sx={{ px: 2, py: 1.5 }}
              >
                <Iconify
                  icon="solar:shield-keyhole-bold-duotone"
                  width={22}
                  sx={{ color: 'text.secondary' }}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={500} noWrap>
                    {item.label || item.meta_data?.device || t('account.security.passkeyFallback')}
                  </Typography>
                  {item.last_used_at ? (
                    <Typography variant="caption" color="text.secondary">
                      {t('account.security.lastUsed', {
                        date: new Date(item.last_used_at).toLocaleDateString(),
                      })}
                    </Typography>
                  ) : null}
                </Box>
                <Locked locked={locked}>
                  <IconButton
                    color="error"
                    size="small"
                    disabled={locked || Boolean(busy)}
                    onClick={() => removePasskey(item.uid)}
                    aria-label={t('account.security.removePasskey')}
                  >
                    {busy === `delete:${item.uid}` ? (
                      <CircularProgress size={14} />
                    ) : (
                      <Iconify icon="solar:trash-bin-trash-bold" width={18} />
                    )}
                  </IconButton>
                </Locked>
              </Stack>
            ))}
          </Stack>
        )}
      </Card>

      <Card sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Typography variant="subtitle1">{t('profile.security.passwordTitle')}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t('profile.security.passwordHint')}
        </Typography>
        <Stack spacing={2} sx={{ maxWidth: 420 }}>
          <TextField
            label={t('profile.security.newPassword')}
            type={show ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            size="small"
            disabled={locked || Boolean(busy)}
            autoComplete="new-password"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => setShow((v) => !v)}
                    edge="end"
                    aria-label={t('account.security.togglePassword')}
                  >
                    <Iconify icon={show ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label={t('profile.security.confirmPassword')}
            type={show ? 'text' : 'password'}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            size="small"
            disabled={locked || Boolean(busy)}
            autoComplete="new-password"
          />
          <Locked locked={locked}>
            <Button
              variant="contained"
              disabled={locked || Boolean(busy) || !password}
              onClick={changePassword}
              sx={{ alignSelf: 'flex-start' }}
            >
              {busy === 'password' ? t('actions.saving') : t('profile.security.changePassword')}
            </Button>
          </Locked>
        </Stack>
      </Card>
    </AccountShell>
  );
}
