'use client';

import { toast } from 'sonner';
import PropTypes from 'prop-types';
import { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { onlyDigits, toEnglishDigits } from 'src/utils/digits';

import { useTranslate } from 'src/locales';
import { BaleIcon } from 'src/assets/icons/bale-icon';
import { TelegramIcon } from 'src/assets/icons/telegram-icon';
import {
  fetchMyProfile,
  updateMyProfile,
  avatarFromProfile,
  displayNameFromProfile,
} from 'src/lib/usso/profile';
import {
  ussoAddIdentifier,
  ussoVerifyIdentifier,
  ussoListMyIdentifiers,
  ussoResendIdentifierVerification,
} from 'src/lib/usso/security';

import { Iconify } from 'src/components/iconify';

import { useMockedUser, useAuthContext } from 'src/auth/hooks';

import { AccountShell } from './account-shell';

// ----------------------------------------------------------------------
// Profile: personal info and contact methods. Every account must have a
// verified phone or email (Telegram/Google sign-ups included): it is what
// OTP secure step-up and account recovery use.
// ----------------------------------------------------------------------

function resolveUserId(user) {
  return user?.uid || user?.user_id || user?.sub || user?.id || null;
}

function Glyph({ type }) {
  const key = String(type || '').toLowerCase();
  const sx = { width: 22, height: 22, flexShrink: 0 };
  if (key.startsWith('telegram')) return <TelegramIcon sx={{ ...sx, color: '#229ED9' }} />;
  if (key.startsWith('bale')) return <BaleIcon sx={{ ...sx, color: '#2E2E74' }} />;
  if (key.includes('google')) return <Iconify icon="socials:google" width={22} />;
  if (key === 'email')
    return <Iconify icon="solar:letter-bold" width={22} sx={{ color: 'text.secondary' }} />;
  if (key === 'phone')
    return <Iconify icon="solar:smartphone-2-bold" width={22} sx={{ color: 'text.secondary' }} />;
  return <Iconify icon="solar:user-id-bold" width={22} sx={{ color: 'text.secondary' }} />;
}

Glyph.propTypes = { type: PropTypes.string };

const TYPE_LABELS = {
  email: 'profile.typeEmail',
  phone: 'profile.typePhone',
  username: 'profile.typeUsername',
  telegram_id: 'profile.typeTelegram',
  bale_id: 'profile.typeBale',
};

function normalize(item) {
  const type = String(item?.type || item?.identifier_type || 'id');
  const value = item?.identifier || item?.value;
  if (!value) return null;
  return {
    uid: item?.uid || item?.id || `${type}-${value}`,
    type,
    value: String(value),
    verified: Boolean(item?.verified_at ?? item?.is_verified ?? item?.verified),
    primary: Boolean(item?.is_primary ?? item?.primary),
  };
}

function ContactForm({ userId, pending, onDone }) {
  const { t } = useTranslate();
  const [type, setType] = useState('phone');
  const [value, setValue] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [added, setAdded] = useState(pending || null);

  useEffect(() => {
    if (pending) setAdded(pending);
  }, [pending]);

  const run = async (key, fn) => {
    setBusy(key);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err?.message || t('account.profile.contactFailed'));
    } finally {
      setBusy('');
    }
  };

  if (added) {
    return (
      <Stack spacing={1.5}>
        <Typography variant="body2">
          {t('account.profile.codeSentTo')}{' '}
          <Box component="span" dir="ltr" sx={{ fontWeight: 600 }}>
            {added.value}
          </Box>
        </Typography>
        {error ? <Alert severity="error">{error}</Alert> : null}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
          <TextField
            size="small"
            label={t('account.secure.code')}
            value={code}
            onChange={(e) => setCode(onlyDigits(e.target.value, 8))}
            autoComplete="one-time-code"
            inputProps={{ inputMode: 'numeric', dir: 'ltr' }}
            sx={{ maxWidth: 200 }}
          />
          <Button
            variant="contained"
            disabled={Boolean(busy) || !code.trim()}
            onClick={() =>
              run('verify', async () => {
                await ussoVerifyIdentifier(userId, added.uid, code);
                toast.success(t('account.profile.contactVerified'));
                setAdded(null);
                setCode('');
                await onDone();
              })
            }
          >
            {busy === 'verify' ? t('actions.saving') : t('account.secure.verify')}
          </Button>
          <Button
            variant="text"
            size="small"
            disabled={Boolean(busy)}
            onClick={() =>
              run('resend', async () => {
                await ussoResendIdentifierVerification(userId, added.uid);
                toast.success(t('account.profile.codeResent'));
              })
            }
          >
            {t('account.secure.resend')}
          </Button>
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack spacing={1.5}>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        <TextField
          select
          size="small"
          label={t('profile.security.contactType')}
          value={type}
          onChange={(e) => setType(e.target.value)}
          sx={{ minWidth: 140 }}
        >
          <MenuItem value="phone">{t('profile.security.channelPhone')}</MenuItem>
          <MenuItem value="email">{t('profile.security.channelEmail')}</MenuItem>
        </TextField>
        <TextField
          size="small"
          fullWidth
          label={
            type === 'email'
              ? t('profile.security.contactEmail')
              : t('profile.security.contactPhone')
          }
          placeholder={type === 'email' ? 'name@example.com' : '09xxxxxxxxx'}
          value={value}
          onChange={(e) => setValue(toEnglishDigits(e.target.value))}
          inputProps={{ dir: 'ltr', inputMode: type === 'email' ? 'email' : 'tel' }}
        />
        <Button
          variant="contained"
          disabled={Boolean(busy) || !value.trim()}
          onClick={() =>
            run('add', async () => {
              const created = await ussoAddIdentifier(userId, { type, identifier: value.trim() });
              setAdded({ uid: created?.uid || created?.data?.uid, value: value.trim() });
              setValue('');
            })
          }
          sx={{ whiteSpace: 'nowrap' }}
        >
          {busy === 'add' ? t('actions.saving') : t('account.profile.sendCode')}
        </Button>
      </Stack>
    </Stack>
  );
}

ContactForm.propTypes = {
  userId: PropTypes.string,
  pending: PropTypes.object,
  onDone: PropTypes.func,
};

export function ProfileView() {
  const { t } = useTranslate();
  const { user } = useMockedUser();
  const { checkUserSession } = useAuthContext();
  const userId = resolveUserId(user);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [saving, setSaving] = useState(false);
  const [identifiers, setIdentifiers] = useState([]);
  const [loadingIds, setLoadingIds] = useState(true);
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyProfile();
      setProfile(data);
      setFirstName(data?.profile_data?.first_name || '');
      setLastName(data?.profile_data?.last_name || '');
    } catch (err) {
      setError(err?.message || t('profile.loadError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  const loadIdentifiers = useCallback(async () => {
    if (!userId) {
      setLoadingIds(false);
      return;
    }
    setLoadingIds(true);
    try {
      const items = await ussoListMyIdentifiers(userId);
      setIdentifiers((Array.isArray(items) ? items : []).map(normalize).filter(Boolean));
    } catch {
      setIdentifiers([]);
    } finally {
      setLoadingIds(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
    loadIdentifiers();
  }, [load, loadIdentifiers]);

  const displayName = useMemo(() => displayNameFromProfile(profile, user), [profile, user]);
  const photo = useMemo(() => avatarFromProfile(profile, user), [profile, user]);

  const contacts = identifiers.filter((item) => item.type === 'phone' || item.type === 'email');
  const hasVerifiedContact = contacts.some((item) => item.verified);
  const unverifiedContact = contacts.find((item) => !item.verified);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await updateMyProfile({
        profile_data: {
          ...(profile?.profile_data || {}),
          first_name: firstName.trim() || null,
          last_name: lastName.trim() || null,
        },
      });
      setProfile(updated);
      toast.success(t('profile.saveSuccess'));
      await checkUserSession?.();
    } catch (err) {
      toast.error(err?.message || t('profile.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const afterContact = async () => {
    setAdding(false);
    await loadIdentifiers();
    await checkUserSession?.();
  };

  return (
    <AccountShell title={t('account.title')} subtitle={t('account.profile.subtitle')}>
      {loading ? (
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 4 }}>
          <CircularProgress size={22} />
          <Typography variant="body2" color="text.secondary">
            {t('profile.loading')}
          </Typography>
        </Stack>
      ) : error ? (
        <Stack spacing={1.5}>
          <Alert severity="error">{error}</Alert>
          <Button variant="outlined" size="small" onClick={load} sx={{ alignSelf: 'flex-start' }}>
            {t('actions.retry')}
          </Button>
        </Stack>
      ) : (
        <>
          {!loadingIds && !hasVerifiedContact ? (
            <Card
              sx={{
                p: { xs: 2, sm: 3 },
                mb: 3,
                border: (theme) =>
                  `1px solid ${theme.vars?.palette.warning.main || theme.palette.warning.main}`,
              }}
            >
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Iconify
                  icon="solar:danger-triangle-bold"
                  width={26}
                  sx={{ color: 'warning.main', flexShrink: 0 }}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle1">{t('account.profile.requiredTitle')}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {t('account.profile.requiredHint')}
                  </Typography>
                  <ContactForm
                    userId={userId}
                    pending={
                      unverifiedContact
                        ? { uid: unverifiedContact.uid, value: unverifiedContact.value }
                        : null
                    }
                    onDone={afterContact}
                  />
                </Box>
              </Stack>
            </Card>
          ) : null}

          <Card sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
              <Avatar src={photo} alt={displayName} sx={{ width: 56, height: 56 }}>
                {displayName?.charAt(0).toUpperCase()}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" noWrap>
                  {displayName}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  dir="ltr"
                  component="div"
                  noWrap
                >
                  {contacts.find((item) => item.primary)?.value || contacts[0]?.value || ''}
                </Typography>
              </Box>
            </Stack>
            <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
              {t('account.profile.personalTitle')}
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
              <TextField
                label={t('profile.firstName')}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                size="small"
                fullWidth
              />
              <TextField
                label={t('profile.lastName')}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                size="small"
                fullWidth
              />
            </Stack>
            <Button variant="contained" disabled={saving} onClick={save}>
              {saving ? t('actions.saving') : t('actions.save')}
            </Button>
          </Card>

          <Card sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ sm: 'center' }}
              spacing={1.5}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="subtitle1">{t('profile.identifiersTitle')}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('account.profile.contactsHint')}
                </Typography>
              </Box>
              {hasVerifiedContact && !adding ? (
                <Button
                  variant="outlined"
                  onClick={() => setAdding(true)}
                  startIcon={<Iconify icon="mingcute:add-line" />}
                >
                  {t('account.profile.addContact')}
                </Button>
              ) : null}
            </Stack>

            {adding ? (
              <Box sx={{ mb: 2 }}>
                <ContactForm userId={userId} onDone={afterContact} />
              </Box>
            ) : null}

            {loadingIds ? (
              <CircularProgress size={18} />
            ) : identifiers.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {t('profile.noIdentifiers')}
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
                {identifiers.map((item) => (
                  <Stack
                    key={item.uid}
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                    sx={{ px: 2, py: 1.5 }}
                  >
                    <Glyph type={item.type} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        fontWeight={500}
                        dir="ltr"
                        noWrap
                        sx={{ textAlign: 'start' }}
                      >
                        {item.value}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {TYPE_LABELS[item.type] ? t(TYPE_LABELS[item.type]) : item.type}
                      </Typography>
                    </Box>
                    {item.primary ? (
                      <Chip size="small" variant="soft" color="info" label={t('profile.primary')} />
                    ) : null}
                    <Chip
                      size="small"
                      variant="soft"
                      color={item.verified ? 'success' : 'default'}
                      label={item.verified ? t('profile.verified') : t('profile.unverified')}
                    />
                  </Stack>
                ))}
              </Stack>
            )}
          </Card>
        </>
      )}
    </AccountShell>
  );
}
