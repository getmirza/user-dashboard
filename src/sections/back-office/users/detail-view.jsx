'use client';

import { useState } from 'react';
import NextLink from 'next/link';

import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import LinearProgress from '@mui/material/LinearProgress';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { paths } from 'src/routes/paths';

import { getUser } from 'src/lib/toolkit/backoffice';

import { useLoad } from '../hooks';
import { BackOfficeShell } from '../shell';
import { financeErrorMessage } from '../errors';
import { TaskTable } from '../tasks/task-table';
import { RevealContact } from './reveal-contact';
import { fmtNumber, fmtDateTime } from '../format';
import { labelOf, PERIOD_OPTIONS, TASK_TYPE_OPTIONS } from '../labels';
import {
  monoLtr,
  InfoItem,
  StatCard,
  SectionCard,
  ChannelChips,
  ApiErrorAlert,
} from '../components';

// ----------------------------------------------------------------------

export function UserDetailView({ userId }) {
  const [periodDays, setPeriodDays] = useState(30);
  const { data, error, loading, reload } = useLoad(`${userId}:${periodDays}`, () =>
    getUser(userId, { periodDays })
  );

  const finance = data?.finance;

  return (
    <BackOfficeShell
      title="جزئیات کاربر"
      subtitle={
        <Typography component="span" sx={monoLtr}>
          {userId}
        </Typography>
      }
      actions={
        <Stack direction="row" gap={1}>
          <Button
            component={NextLink}
            href={paths.backOffice.journey(userId)}
            variant="contained"
            size="small"
          >
            مسیر کاربر
          </Button>
          <Button
            component={NextLink}
            href={paths.backOffice.users}
            variant="outlined"
            size="small"
          >
            بازگشت به فهرست
          </Button>
        </Stack>
      }
    >
      <ApiErrorAlert error={error} onRetry={reload} />
      {loading && !data && <LinearProgress />}

      {data && (
        <Stack spacing={2.5}>
          {data.finance_error && (
            <Alert severity="warning">{financeErrorMessage(data.finance_error)}</Alert>
          )}

          <SectionCard
            title="مصرف و مالی"
            action={
              <ToggleButtonGroup
                exclusive
                size="small"
                value={periodDays}
                onChange={(_, value) => value && setPeriodDays(value)}
                aria-label="بازهٔ زمانی مصرف"
              >
                {PERIOD_OPTIONS.map((option) => (
                  <ToggleButton key={option.value} value={option.value}>
                    {option.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            }
          >
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, md: 3 }}>
                <StatCard label="موجودی" value={fmtNumber(finance?.balance)} />
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <StatCard
                  label="سکهٔ مصرفی"
                  value={fmtNumber(data.coins_used)}
                  hint={`${fmtNumber(periodDays)} روز گذشته`}
                />
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <StatCard label="تعداد خرید" value={fmtNumber(finance?.purchased?.count)} />
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <StatCard
                  label="مجموع مبلغ خرید"
                  value={fmtNumber(finance?.purchased?.total_price)}
                />
              </Grid>
            </Grid>
            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 6, md: 3 }}>
                <InfoItem label="وضعیت پرداخت">
                  {finance ? (finance.overdue ? 'معوق' : 'عادی') : '—'}
                </InfoItem>
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <InfoItem label="تسک‌ها">{fmtNumber(data.task_count)}</InfoItem>
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <InfoItem label="خطاها">{fmtNumber(data.failed_count)}</InfoItem>
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <InfoItem label="آخرین فعالیت">{fmtDateTime(data.last_active)}</InfoItem>
              </Grid>
            </Grid>
            <Stack mt={2}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
                کانال‌ها
              </Typography>
              <ChannelChips channels={data.channels} />
            </Stack>
          </SectionCard>

          <SectionCard title="تسک‌ها بر اساس نوع">
            {Object.keys(data.by_type || {}).length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                تسکی ثبت نشده است.
              </Typography>
            ) : (
              <Stack direction="row" gap={1} flexWrap="wrap">
                {Object.entries(data.by_type).map(([type, count]) => (
                  <Chip
                    key={type}
                    variant="outlined"
                    label={`${labelOf(TASK_TYPE_OPTIONS, type)}: ${fmtNumber(count)}`}
                  />
                ))}
              </Stack>
            )}
          </SectionCard>

          <SectionCard title="۲۰ تسک آخر">
            <TaskTable rows={data.recent_tasks} showUser={false} />
          </SectionCard>

          <RevealContact userId={userId} />
        </Stack>
      )}
    </BackOfficeShell>
  );
}
