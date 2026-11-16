'use client';

import NextLink from 'next/link';

import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';

import { listListening } from 'src/lib/toolkit/backoffice-listening';

import { useLoad } from '../hooks';
import { fmtNumber } from '../format';
import { BackOfficeShell } from '../shell';
import { monoLtr, SectionCard, ApiErrorAlert } from '../components';

// ----------------------------------------------------------------------

export function ListeningListView() {
  const { data, error, loading, reload } = useLoad('listening', listListening);

  return (
    <BackOfficeShell
      title="داوری شنیداری"
      subtitle="هر صدا را با هدفون بشنوید و دو نمره بدهید. نام موتورها پنهان است. نمره‌ها خودکار ذخیره می‌شوند و فقط برای خود شما دیده می‌شوند."
    >
      <ApiErrorAlert error={error} onRetry={reload} />
      {loading && !data && <LinearProgress />}

      {data && data.configured === false && (
        <Alert severity="info">
          پوشهٔ صداهای آزمون روی این سرور تنظیم نشده است. مالک سیستم باید مسیر آن را تنظیم کند.
        </Alert>
      )}

      {data && data.configured && data.items.length === 0 && (
        <Alert severity="info">هنوز آزمون شنیداری آماده نیست.</Alert>
      )}

      {data && data.items.length > 0 && (
        <SectionCard title="آزمون‌ها">
          <Stack spacing={2}>
            {data.items.map((run) => (
              <Stack
                key={run.run_id}
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                flexWrap="wrap"
                gap={1.5}
              >
                <Stack spacing={0.25}>
                  <Typography variant="subtitle2" sx={monoLtr}>
                    {run.run_id}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {fmtNumber(run.done, 0)} از {fmtNumber(run.total, 0)} کامل
                  </Typography>
                </Stack>
                <Button
                  component={NextLink}
                  href={paths.backOffice.listeningRun(run.run_id)}
                  variant={run.done >= run.total ? 'outlined' : 'contained'}
                  size="small"
                >
                  {run.done === 0 ? 'شروع' : run.done >= run.total ? 'مرور' : 'ادامه'}
                </Button>
              </Stack>
            ))}
          </Stack>
        </SectionCard>
      )}
    </BackOfficeShell>
  );
}
