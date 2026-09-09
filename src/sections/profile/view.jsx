'use client';

import { toast } from 'sonner';
import { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';
import {
  fetchMyProfile,
  updateMyProfile,
  avatarFromProfile,
  displayNameFromProfile,
} from 'src/lib/usso/profile';
import { ussoListMyIdentifiers } from 'src/lib/usso/security';

import { Iconify } from 'src/components/iconify';
import { TelegramIcon } from 'src/assets/icons/telegram-icon';
import { BaleIcon } from 'src/assets/icons/bale-icon';

import { useMockedUser, useAuthContext } from 'src/auth/hooks';

import { ProfileSecurityCard } from './security-card';

// ----------------------------------------------------------------------

function resolveUserId(user) {
  return user?.uid || user?.user_id || user?.sub || user?.id || null;
}

function IdentifierGlyph({ type, sx }) {
  const key = String(type || '').toLowerCase();
  const sizeSx = { width: 24, height: 24, flexShrink: 0, ...sx };
  if (key === 'telegram_id' || key === 'telegram') {
    return <TelegramIcon sx={{ ...sizeSx, color: '#229ED9' }} />;
  }
  if (key === 'bale_id' || key === 'bale') {
    return <BaleIcon sx={{ ...sizeSx, color: '#2E2E74' }} />;
  }
  if (key === 'google' || key.includes('google') || key === 'oauth') {
    return <Iconify icon="socials:google" width={24} sx={{ flexShrink: 0, ...sx }} />;
  }
  if (key === 'email') return <Iconify icon="solar:letter-bold-duotone" width={24} sx={sizeSx} />;
  if (key === 'phone') return <Iconify icon="solar:phone-bold-duotone" width={24} sx={sizeSx} />;
  if (key === 'username') return <Iconify icon="solar:user-bold-duotone" width={24} sx={sizeSx} />;
  return <Iconify icon="solar:user-id-bold-duotone" width={24} sx={sizeSx} />;
}

function identifierTypeLabel(type, t) {
  const key = String(type || '').toLowerCase();
  if (key === 'email') return t('profile.typeEmail');
  if (key === 'phone') return t('profile.typePhone');
  if (key === 'username') return t('profile.typeUsername');
  if (key === 'telegram_id' || key === 'telegram') return t('profile.typeTelegram');
  if (key === 'bale_id' || key === 'bale') return t('profile.typeBale');
  if (key === 'google' || key.includes('google')) return t('profile.typeGoogle');
  return type || 'id';
}

function normalizeIdentifier(item, t) {
  const type = item?.type || item?.identifier_type || 'id';
  const value = item?.identifier || item?.value || item?.username;
  if (!value) return null;
  return {
    uid: item?.uid || item?.id || `${type}-${value}`,
    type,
    value: String(value),
    label: identifierTypeLabel(type, t),
    verified: Boolean(item?.is_verified ?? item?.verified),
    primary: Boolean(item?.is_primary ?? item?.primary),
  };
}

export function ProfileView() {
  const { t } = useTranslate();
  const { user } = useMockedUser();
  const { checkUserSession } = useAuthContext();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [identifiers, setIdentifiers] = useState([]);
  const [identifiersLoading, setIdentifiersLoading] = useState(true);
  const [identifiersError, setIdentifiersError] = useState('');

  const userId = resolveUserId(user);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyProfile();
      setProfile(data);
      setFirstName(data?.profile_data?.first_name || '');
      setLastName(data?.profile_data?.last_name || '');
      setAvatarUrl(data?.profile_data?.avatar_url || '');
    } catch (err) {
      setError(err?.message || t('profile.loadError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  const loadIdentifiers = useCallback(async () => {
    if (!userId) {
      setIdentifiers([]);
      setIdentifiersLoading(false);
      return;
    }
    setIdentifiersLoading(true);
    setIdentifiersError('');
    try {
      const items = await ussoListMyIdentifiers(userId);
      const list = (Array.isArray(items) ? items : [])
        .map((item) => normalizeIdentifier(item, t))
        .filter(Boolean);
      setIdentifiers(list);
    } catch (err) {
      setIdentifiers([]);
      setIdentifiersError(err?.message || t('profile.identifiersLoadError'));
    } finally {
      setIdentifiersLoading(false);
    }
  }, [t, userId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    loadIdentifiers();
  }, [loadIdentifiers]);

  const displayName = useMemo(
    () => displayNameFromProfile(profile, user),
    [profile, user]
  );
  const photo = useMemo(
    () => avatarFromProfile(profile, user) || avatarUrl,
    [profile, user, avatarUrl]
  );

  const onSave = async () => {
    setSaving(true);
    try {
      const updated = await updateMyProfile({
        profile_data: {
          first_name: firstName.trim() || null,
          last_name: lastName.trim() || null,
          avatar_url: avatarUrl.trim() || null,
          ...(profile?.profile_data?.meta_data
            ? { meta_data: profile.profile_data.meta_data }
            : {}),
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

  return (
    <DashboardContent maxWidth="md">
      <Typography variant="h4" sx={{ mb: 3 }}>
        {t('profile.title')}
      </Typography>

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
          <Card sx={{ p: 3, mb: 3 }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
              <Avatar src={photo} alt={displayName} sx={{ width: 64, height: 64 }}>
                {displayName?.charAt(0).toUpperCase()}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle1">{displayName}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.email || user?.phoneNumber || user?.uid}
                </Typography>
              </Box>
            </Stack>

            <Stack spacing={2}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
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
              <TextField
                label={t('profile.avatarUrl')}
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                size="small"
                fullWidth
              />
              <Button
                variant="contained"
                size="small"
                disabled={saving}
                onClick={onSave}
                sx={{ alignSelf: 'flex-start' }}
              >
                {saving ? t('actions.saving') : t('actions.save')}
              </Button>
            </Stack>
          </Card>

          <Card sx={{ p: 3, mb: 3 }}>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              {t('profile.identifiersTitle')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('profile.identifiersSubtitle')}
            </Typography>

            {identifiersLoading ? (
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 1 }}>
                <CircularProgress size={18} />
                <Typography variant="body2" color="text.secondary">
                  {t('profile.identifiersLoading')}
                </Typography>
              </Stack>
            ) : identifiersError ? (
              <Stack spacing={1.5}>
                <Alert severity="warning">{identifiersError}</Alert>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={loadIdentifiers}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  {t('actions.retry')}
                </Button>
              </Stack>
            ) : (
              <Stack spacing={1.5} divider={<Divider flexItem />}>
                {identifiers.length ? (
                  identifiers.map((account) => (
                    <Stack
                      key={account.uid}
                      direction="row"
                      alignItems="center"
                      spacing={2}
                      sx={{ py: 0.5 }}
                    >
                      <IdentifierGlyph type={account.type} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={500}>
                          {account.label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          {account.value}
                        </Typography>
                      </Box>
                      <Stack direction="row" spacing={0.75} flexShrink={0}>
                        {account.primary ? (
                          <Chip
                            label={t('profile.primary')}
                            size="small"
                            color="info"
                            variant="soft"
                          />
                        ) : null}
                        <Chip
                          label={
                            account.verified ? t('profile.verified') : t('profile.unverified')
                          }
                          size="small"
                          color={account.verified ? 'success' : 'default'}
                          variant="soft"
                        />
                      </Stack>
                    </Stack>
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    {t('profile.noIdentifiers')}
                  </Typography>
                )}
              </Stack>
            )}
          </Card>

          <Box sx={{ mb: 3 }}>
            <ProfileSecurityCard profile={profile} user={user} />
          </Box>
        </>
      )}
    </DashboardContent>
  );
}
