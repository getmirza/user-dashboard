'use client';

import { useState, useEffect } from 'react';

import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import {
  fetchCoinQuota,
  formatCoinBalance,
  formatBillingSummary,
} from 'src/lib/saas/balance';

import { Iconify } from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';

// ----------------------------------------------------------------------

export function BalanceChip({ sx }) {
  const settings = useSettingsContext();
  const isFa = settings.state?.lang === 'fa' || settings.state?.direction === 'rtl';

  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const data = await fetchCoinQuota({ signal: controller.signal });
        if (!controller.signal.aborted) {
          setSnapshot(data);
          setError(false);
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          setSnapshot(null);
          setError(true);
        }
      }
    })();

    return () => controller.abort();
  }, []);

  const label = (() => {
    if (error) return '—';
    if (!snapshot) return '…';
    if (snapshot.isPostpaid) {
      const parts = [];
      if (snapshot.leftover > 0) {
        parts.push(
          isFa
            ? `مانده ${formatCoinBalance(snapshot.leftover, { locale: 'fa' })}`
            : `Bal ${formatCoinBalance(snapshot.leftover, { locale: 'en' })}`
        );
      }
      if (snapshot.outstandingDebt > 0) {
        parts.push(
          isFa
            ? `${formatCoinBalance(snapshot.outstandingDebt, { locale: 'fa' })} بدهکاری`
            : `${formatCoinBalance(snapshot.outstandingDebt, { locale: 'en' })} debt`
        );
      } else if (snapshot.leftover <= 0) {
        parts.push(
          isFa
            ? `اعتبار نسیه ${formatCoinBalance(snapshot.remainingHeadroom, { locale: 'fa' })}`
            : `Headroom ${formatCoinBalance(snapshot.remainingHeadroom, { locale: 'en' })}`
        );
      }
      return parts.join(' · ') || (isFa ? 'بدون بدهی' : 'No debt');
    }
    return formatCoinBalance(snapshot.available, { locale: isFa ? 'fa' : 'en' });
  })();

  const title = (() => {
    if (error) {
      return isFa ? 'خطا در دریافت موجودی از SaaS' : 'Failed to load balance from SaaS';
    }
    if (!snapshot) {
      return isFa ? 'در حال بارگذاری…' : 'Loading…';
    }
    return formatBillingSummary(snapshot, { locale: isFa ? 'fa' : 'en' });
  })();

  return (
    <Tooltip title={title}>
      <Chip
        component={RouterLink}
        href={paths.dashboard.billing}
        label={label}
        size="small"
        variant="soft"
        color={error ? 'default' : snapshot?.overdue ? 'error' : 'warning'}
        icon={<Iconify icon="solar:wallet-bold-duotone" width={16} />}
        clickable
        sx={[
          {
            fontWeight: 600,
            fontSize: '0.8rem',
            height: 32,
            borderRadius: 2,
            px: 0.5,
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      />
    </Tooltip>
  );
}
