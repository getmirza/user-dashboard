'use client';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';
import { useAuthContext, useIdentityVerified } from 'src/auth/hooks';
import {
  submitKyc,
  fetchMyKyc,
  toShamsiDate,
  jalaliMonthLength,
  isValidNationalCode,
} from 'src/lib/usso/kyc';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

/**
 * Identity verification (KYC): national code + Jalali birth date.
 *
 * The birth date is entered day → month → year, the order these are spoken
 * and written in Persian. The value is sent as Shamsi `yyyy/MM/dd`, which the
 * backend accepts directly (`normalize_birth_date`), so no calendar
 * conversion happens in the browser.
 */

const MONTHS_FA = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

/** Plausible birth years: covers anyone between 18 and ~110 years old. */
const CURRENT_JALALI_YEAR = 1405;
const MIN_YEAR = CURRENT_JALALI_YEAR - 110;
const MAX_YEAR = CURRENT_JALALI_YEAR - 18;

function resolveUserId(user) {
  return user?.uid || user?.user_id || user?.sub || user?.id || '';
}

export function VerifyIdentityView() {
  const { t } = useTranslate();
  const router = useRouter();
  const { user, checkUserSession } = useAuthContext();
  const { verified } = useIdentityVerified();

  const [nationalCode, setNationalCode] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [record, setRecord] = useState(null);
  const [touched, setTouched] = useState(false);

  const userId = resolveUserId(user);

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      setRecord(await fetchMyKyc(userId));
    } catch {
      setRecord(null);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  // Clamp the day when a shorter month is picked (Esfand 30 → 29, etc.)
  const maxDay = month && year ? jalaliMonthLength(Number(year), Number(month)) : 31;
  useEffect(() => {
    if (day && Number(day) > maxDay) setDay('');
  }, [day, maxDay]);

  const codeValid = isValidNationalCode(nationalCode);
  const dateComplete = Boolean(day && month && year);
  const canSubmit = codeValid && dateComplete && !submitting;

  const onSubmit = async () => {
    setTouched(true);
    if (!canSubmit) return;

    setSubmitting(true);
    setError('');
    try {
      await submitKyc({
        nationalCode,
        birthDate: toShamsiDate({ year, month, day }),
      });
      toast.success(t('identity.submitSuccess'));
      // The approving response mints a fresh token carrying the new role.
      await checkUserSession?.();
      router.push(paths.dashboard.profile);
    } catch (err) {
      setError(err?.message || t('identity.submitError'));
    } finally {
      setSubmitting(false);
    }
  };

  const status = String(record?.status || '').toLowerCase();

  if (verified || status === 'approved') {
    return (
      <DashboardContent maxWidth="sm">
        <Typography variant="h4" sx={{ mb: 3 }}>
          {t('identity.title')}
        </Typography>
        <Alert severity="success" icon={<Iconify icon="solar:shield-check-bold" width={22} />}>
          {t('identity.alreadyVerified')}
        </Alert>
      </DashboardContent>
    );
  }

  return (
    <DashboardContent maxWidth="sm">
      <Typography variant="h4" sx={{ mb: 1 }}>
        {t('identity.title')}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, maxWidth: '60ch' }}>
        {t('identity.description')}
      </Typography>

      {status === 'rejected' && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {t('identity.rejected')}
        </Alert>
      )}
      {status === 'pending' && (
        <Alert severity="info" sx={{ mb: 3 }}>
          {t('identity.pending')}
        </Alert>
      )}

      <Card sx={{ p: 3 }}>
        <Stack spacing={3}>
          <TextField
            fullWidth
            value={nationalCode}
            label={t('identity.nationalCode')}
            placeholder={t('identity.nationalCodePlaceholder')}
            onChange={(e) => setNationalCode(e.target.value.replace(/\D/g, '').slice(0, 10))}
            onBlur={() => setTouched(true)}
            error={touched && nationalCode.length > 0 && !codeValid}
            helperText={
              touched && nationalCode.length > 0 && !codeValid
                ? t('identity.nationalCodeInvalid')
                : t('identity.nationalCodeHint')
            }
            inputProps={{ inputMode: 'numeric', dir: 'ltr', maxLength: 10 }}
          />

          <Stack spacing={1}>
            <Typography variant="subtitle2">{t('identity.birthDate')}</Typography>
            {/* Day first, then month, then year — the order these are said
                and written in Persian. */}
            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1.4fr 1fr' },
              }}
            >
              <TextField
                select
                value={day}
                label={t('identity.day')}
                onChange={(e) => setDay(e.target.value)}
              >
                {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
                  <MenuItem key={d} value={String(d)}>
                    {d}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                value={month}
                label={t('identity.month')}
                onChange={(e) => setMonth(e.target.value)}
              >
                {MONTHS_FA.map((name, i) => (
                  <MenuItem key={name} value={String(i + 1)}>
                    {name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                value={year}
                label={t('identity.year')}
                onChange={(e) => setYear(e.target.value)}
              >
                {Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MAX_YEAR - i).map(
                  (y) => (
                    <MenuItem key={y} value={String(y)}>
                      {y}
                    </MenuItem>
                  )
                )}
              </TextField>
            </Box>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {t('identity.birthDateHint')}
            </Typography>
          </Stack>

          {error && <Alert severity="error">{error}</Alert>}

          <Button
            size="large"
            variant="contained"
            onClick={onSubmit}
            disabled={!canSubmit}
            sx={{ alignSelf: 'flex-start' }}
          >
            {submitting ? t('identity.submitting') : t('identity.submit')}
          </Button>
        </Stack>
      </Card>
    </DashboardContent>
  );
}
