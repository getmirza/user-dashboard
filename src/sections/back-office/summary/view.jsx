'use client';

import { useMemo } from 'react';

import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';

import { getSummary } from 'src/lib/toolkit/backoffice';

import { useLoad } from '../hooks';
import { refundCounts } from '../refunds';
import { BackOfficeShell } from '../shell';
import { fmtNumber, fmtDateTime } from '../format';
import { labelOf, TASK_TYPE_OPTIONS } from '../labels';
import { StatCard, ApiErrorAlert } from '../components';

// ----------------------------------------------------------------------

const sumCounts = (counts = {}) => Object.values(counts).reduce((total, n) => total + n, 0);

export function SummaryView() {
  const { data, error, loading, reload } = useLoad('summary', getSummary);

  const refunds = refundCounts(data);

  const rows = useMemo(() => {
    if (!data) return [];
    return TASK_TYPE_OPTIONS.map((type) => {
      const week = data.tasks?.['7d']?.[type.value] || {};
      const day = data.tasks?.['24h']?.[type.value] || {};
      return {
        type: type.value,
        label: type.label,
        total7d: sumCounts(week),
        done7d: week.completed || 0,
        error7d: week.error || 0,
        total24h: sumCounts(day),
        error24h: day.error || 0,
      };
    });
  }, [data]);

  return (
    <BackOfficeShell
      title="خلاصهٔ بک‌آفیس"
      subtitle={data ? `آخرین به‌روزرسانی: ${fmtDateTime(data.generated_at)}` : null}
      actions={
        <Button variant="outlined" size="small" onClick={reload} disabled={loading}>
          به‌روزرسانی
        </Button>
      }
    >
      <ApiErrorAlert error={error} onRetry={reload} />
      {loading && !data && <LinearProgress />}

      {data && (
        <>
          <Grid container spacing={2}>
            <Grid size={{ xs: 6, md: 3 }}>
              <StatCard label="کل کاربران" value={fmtNumber(data.users_total)} />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <StatCard label="فعال در ۷ روز" value={fmtNumber(data.active_7d)} />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <StatCard label="فعال در ۳۰ روز" value={fmtNumber(data.active_30d)} />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <StatCard label="خطا در ۲۴ ساعت" value={fmtNumber(data.failures_24h)} />
            </Grid>
            <Grid size={{ xs: 6, md: 4 }}>
              <StatCard label="سکهٔ مصرفی ۲۴ ساعت" value={fmtNumber(data.cost?.['24h'])} />
            </Grid>
            <Grid size={{ xs: 6, md: 4 }}>
              <StatCard label="سکهٔ مصرفی ۷ روز" value={fmtNumber(data.cost?.['7d'])} />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <StatCard label="سکهٔ مصرفی ۳۰ روز" value={fmtNumber(data.cost?.['30d'])} />
            </Grid>
            {refunds && (
              <>
                <Grid size={{ xs: 6, md: 6 }}>
                  <StatCard
                    label="بازپرداخت در انتظار"
                    value={fmtNumber(refunds.pending)}
                    hint="سرور خودش دوباره تلاش می‌کند. برای دیدن فهرست بزنید."
                    href={`${paths.backOffice.tasks}?refund=pending`}
                  />
                </Grid>
                <Grid size={{ xs: 6, md: 6 }}>
                  <StatCard
                    label="بازپرداخت نیازمند بررسی"
                    value={fmtNumber(refunds.needs_review)}
                    hint="تلاش دوباره نمی‌شود؛ یک نفر باید بررسی کند. برای دیدن فهرست بزنید."
                    href={`${paths.backOffice.tasks}?refund=needs_review`}
                  />
                </Grid>
              </>
            )}
          </Grid>

          <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
            <Typography variant="subtitle1" sx={{ p: 2, pb: 1 }}>
              تسک‌ها بر اساس نوع
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>نوع</TableCell>
                    <TableCell align="center">۲۴ ساعت: کل</TableCell>
                    <TableCell align="center">۲۴ ساعت: خطا</TableCell>
                    <TableCell align="center">۷ روز: کل</TableCell>
                    <TableCell align="center">۷ روز: انجام‌شده</TableCell>
                    <TableCell align="center">۷ روز: خطا</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.type} hover>
                      <TableCell>{labelOf(TASK_TYPE_OPTIONS, row.type)}</TableCell>
                      <TableCell align="center">{fmtNumber(row.total24h)}</TableCell>
                      <TableCell
                        align="center"
                        sx={{ color: row.error24h ? 'error.main' : undefined }}
                      >
                        {fmtNumber(row.error24h)}
                      </TableCell>
                      <TableCell align="center">{fmtNumber(row.total7d)}</TableCell>
                      <TableCell align="center">{fmtNumber(row.done7d)}</TableCell>
                      <TableCell
                        align="center"
                        sx={{ color: row.error7d ? 'error.main' : undefined }}
                      >
                        {fmtNumber(row.error7d)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          <Stack direction="row" gap={1} flexWrap="wrap">
            <Typography variant="caption" color="text.secondary">
              عددها از سرور در همین لحظه خوانده شده‌اند. سکه‌ها پس از بازپرداخت محاسبه شده‌اند.
            </Typography>
          </Stack>
        </>
      )}
    </BackOfficeShell>
  );
}
