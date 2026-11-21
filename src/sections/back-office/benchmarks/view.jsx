'use client';

import { useMemo } from 'react';
import NextLink from 'next/link';

import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';

import { listBenchmarks } from 'src/lib/toolkit/backoffice';

import { useLoad } from '../hooks';
import { fmtDateTime } from '../format';
import { BackOfficeShell } from '../shell';
import { ScoreTable } from './score-table';
import { RunStatusChip } from './run-status-chip';
import { labelOf, AREA_OPTIONS } from '../labels';
import { monoLtr, SectionCard, ApiErrorAlert } from '../components';

// ----------------------------------------------------------------------

const AREA_ORDER = AREA_OPTIONS.map((option) => option.value);

function groupByArea(items) {
  const groups = new Map(AREA_ORDER.map((area) => [area, []]));
  items.forEach((item) => {
    if (!groups.has(item.area)) groups.set(item.area, []);
    groups.get(item.area).push(item);
  });
  return [...groups.entries()].filter(([, runs]) => runs.length > 0);
}

export function BenchmarksView() {
  const { data, error, loading, reload } = useLoad('benchmarks', listBenchmarks);
  const groups = useMemo(() => groupByArea(data?.items || []), [data]);

  return (
    <BackOfficeShell
      title="بنچمارک‌ها"
      subtitle="نتیجهٔ اجرای آزمون‌ها به تفکیک حوزه. برای دیدن گزارش کامل، روی شناسهٔ اجرا بزنید."
    >
      <ApiErrorAlert error={error} onRetry={reload} />
      {loading && !data && <LinearProgress />}

      {data && data.configured === false && (
        <Alert severity="info">
          پوشهٔ نتایج بنچمارک روی این سرور تنظیم نشده است. مالک سیستم باید مسیر نتایج را تنظیم کند.
        </Alert>
      )}

      {data && data.configured && groups.length === 0 && (
        <Alert severity="info">هنوز نتیجهٔ بنچمارکی ثبت نشده است.</Alert>
      )}

      {groups.map(([area, runs]) => (
        <SectionCard key={area} title={labelOf(AREA_OPTIONS, area)}>
          <Stack spacing={2.5}>
            {runs.map((run) => (
              <Stack key={`${area}:${run.run_id}`} spacing={1}>
                <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
                  <Link
                    component={NextLink}
                    href={paths.backOffice.benchmark(area, run.run_id)}
                    underline="hover"
                    sx={monoLtr}
                  >
                    {run.run_id}
                  </Link>
                  <RunStatusChip status={run.status} />
                  <Typography variant="caption" color="text.secondary">
                    {fmtDateTime(run.date)}
                  </Typography>
                  {run.engines?.map((engine) => (
                    <Chip key={engine} size="small" variant="outlined" label={engine} />
                  ))}
                </Stack>
                <ScoreTable rows={run.headline} emptyText="ردیفی برای نمایش نیست." />
              </Stack>
            ))}
          </Stack>
        </SectionCard>
      ))}
    </BackOfficeShell>
  );
}
