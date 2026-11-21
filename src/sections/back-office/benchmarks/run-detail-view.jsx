'use client';

import NextLink from 'next/link';

import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';

import { getBenchmark } from 'src/lib/toolkit/backoffice';

import { useLoad } from '../hooks';
import { fmtDateTime } from '../format';
import { BackOfficeShell } from '../shell';
import { ScoreTable } from './score-table';
import { RunStatusChip } from './run-status-chip';
import { labelOf, AREA_OPTIONS } from '../labels';
import { ReportMarkdown } from './report-markdown';
import { monoLtr, InfoItem, SectionCard, ApiErrorAlert } from '../components';

// ----------------------------------------------------------------------

export function BenchmarkRunView({ area, runId }) {
  const { data, error, loading, reload } = useLoad(`${area}:${runId}`, () =>
    getBenchmark(area, runId)
  );

  const run = data?.run || {};

  return (
    <BackOfficeShell
      title={`بنچمارک: ${labelOf(AREA_OPTIONS, area)}`}
      subtitle={
        <Typography component="span" sx={monoLtr}>
          {runId}
        </Typography>
      }
      actions={
        <Button
          component={NextLink}
          href={paths.backOffice.benchmarks}
          variant="outlined"
          size="small"
        >
          بازگشت به فهرست
        </Button>
      }
    >
      <ApiErrorAlert error={error} onRetry={reload} />
      {loading && !data && <LinearProgress />}

      {data && (
        <Stack spacing={2.5}>
          <SectionCard title="مشخصات اجرا">
            <Stack direction={{ xs: 'column', sm: 'row' }} gap={2}>
              {run.status && (
                <InfoItem label="وضعیت">
                  <RunStatusChip status={run.status} />
                </InfoItem>
              )}
              <InfoItem label="تاریخ">{fmtDateTime(run.date)}</InfoItem>
              <InfoItem label="موتورها">
                {Array.isArray(run.engines) ? run.engines.join('، ') : null}
              </InfoItem>
            </Stack>
          </SectionCard>

          <SectionCard title="امتیازها">
            <ScoreTable rows={data.scores} />
          </SectionCard>

          <SectionCard title="گزارش">
            {data.report_truncated && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                گزارش خیلی بلند است و فقط بخش اول آن نمایش داده می‌شود.
              </Alert>
            )}
            {data.report_md ? (
              <ReportMarkdown content={data.report_md} />
            ) : (
              <Typography variant="body2" color="text.secondary">
                گزارشی برای این اجرا ثبت نشده است.
              </Typography>
            )}
          </SectionCard>
        </Stack>
      )}
    </BackOfficeShell>
  );
}
