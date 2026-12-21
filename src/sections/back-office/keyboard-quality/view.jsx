'use client';

import { useState } from 'react';

import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import LinearProgress from '@mui/material/LinearProgress';

import { getKeyboardQuality } from 'src/lib/toolkit/backoffice';

import { useLoad } from '../hooks';
import { ActionEvidence } from './actions';
import { BackOfficeShell } from '../shell';
import { StatCard, ApiErrorAlert } from '../components';
import {
  labels,
  filters,
  metrics,
  features,
  filtersFor,
  changeFilter,
  networkLabels,
  displayMetric as show,
} from './model';

const initial = { days: '7' };

function Issues({ issues }) {
  if (!issues.length) return <Alert severity="info">در این برش نشانه‌ای ثبت نشده است.</Alert>;
  return (
    <Stack spacing={1.5}>
      {issues.map((issue) => (
        <Paper key={issue.code} variant="outlined" sx={{ p: 2 }}>
          <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
            <Typography variant="subtitle1">
              {features[issue.feature]} · {labels[issue.code] ?? issue.code}
            </Typography>
            <Chip
              size="small"
              color={
                issue.status === 'regression'
                  ? 'error'
                  : issue.status === 'new'
                    ? 'warning'
                    : 'default'
              }
              label={labels[issue.status] ?? issue.status}
            />
            <Typography variant="body2">
              شدت {labels[issue.severity]} · اطمینان {labels[issue.confidence]}
            </Typography>
          </Stack>
          <Typography sx={{ my: 1 }} variant="body2">
            {show(issue.count)} رخداد در {show(issue.sessions)} نشست · سهم نشست‌ها{' '}
            {show(issue.rate, '%')} · مرجع {show(issue.previous_rate, '%')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            فرضیه — {issue.hypothesis}
          </Typography>
          <Typography variant="body2">پیشنهاد بررسی — {issue.action}</Typography>
        </Paper>
      ))}
    </Stack>
  );
}

function Results({ data, baseline }) {
  return (
    <>
      {data.gaps.map((gap) => (
        <Alert severity="warning" key={gap}>
          {gap}
        </Alert>
      ))}
      {!data.current.windows && (
        <Alert severity="info">
          در این بازه داده‌ای نرسیده است. نبود داده نشانه‌ی کیفیت بالا نیست.
        </Alert>
      )}
      <Typography variant="h6">
        مقایسه با{' '}
        {baseline ? (
          <>
            نسخه‌ی <bdi>{baseline}</bdi> در همین بازه
          </>
        ) : (
          'بازه‌ی پیشین'
        )}
      </Typography>
      <Grid container spacing={1.5}>
        {metrics.map(([key, title, unit]) => (
          <Grid key={key} size={{ xs: 12, sm: 6, md: 4 }}>
            <StatCard
              label={title}
              value={show(data.current[key], unit)}
              hint={`مرجع ${show(data.previous[key], unit)}`}
            />
          </Grid>
        ))}
      </Grid>
      <ActionEvidence
        count={data.current.action_count}
        groups={data.action_groups}
        recent={data.recent_actions}
      />
      <Typography variant="h6">مشکلات به ترتیب اولویت بررسی</Typography>
      <Issues issues={data.issues} />
      {data.trend.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small" aria-label="روند روزانه">
            <TableHead>
              <TableRow>
                <TableCell>روز</TableCell>
                {metrics.map(([key, title]) => (
                  <TableCell sx={{ whiteSpace: 'nowrap' }} key={key}>
                    {title}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {data.trend.map((row) => (
                <TableRow key={row.date}>
                  <TableCell>
                    <bdi>{row.date}</bdi>
                  </TableCell>
                  {metrics.map(([key, , unit]) => (
                    <TableCell key={key} sx={{ whiteSpace: 'nowrap' }}>
                      {show(row[key], unit)}
                      {key === 'quality' && Number.isFinite(row[key]) && (
                        <LinearProgress variant="determinate" value={row[key]} aria-label="کیفیت" />
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Typography variant="h6">گزارش‌های خودکار کل داده‌های دریافتی، بدون فیلتر</Typography>
      {!data.reports.length && <Alert severity="info">هنوز گزارشی در دسترس نیست.</Alert>}
      {data.reports.map((report) => (
        <Paper
          component="details"
          variant="outlined"
          key={report.date + '-' + report.days}
          sx={{ p: 2 }}
        >
          <Typography component="summary" sx={{ cursor: 'pointer' }}>
            {report.days === 1 ? 'روزانه' : 'هفتگی'} · <bdi>{report.date}</bdi> · کیفیت{' '}
            {show(report.current.quality)} · اصطکاک {show(report.current.friction)} · تلاش{' '}
            {show(report.current.effort)} · پوشش نتیجه‌ی سوایپ {show(report.current.coverage, '%')}
          </Typography>
          {report.gaps?.map((gap) => (
            <Alert key={gap} severity="warning">
              {gap}
            </Alert>
          ))}
          <Issues issues={report.issues} />
          {report.release ? (
            <>
              <Typography variant="subtitle2">
                نسخه‌ی <bdi>{report.release.version}</bdi> در برابر{' '}
                <bdi>{report.release.baseline}</bdi> در همان بازه
              </Typography>
              {Math.min(report.release.sessions, report.release.baseline_sessions) < 30 ? (
                <Alert severity="info">تعداد نشست‌ها برای تشخیص افت کافی نیست.</Alert>
              ) : (
                <Issues issues={report.release.issues} />
              )}
            </>
          ) : (
            <Typography>دو نسخه‌ی پایدار هم‌زمان مشاهده نشد.</Typography>
          )}
        </Paper>
      ))}
    </>
  );
}

export function KeyboardQualityView() {
  const [values, setValues] = useState(initial);
  const { data, loading, error, reload } = useLoad(JSON.stringify(values), () =>
    getKeyboardQuality(values)
  );
  return (
    <BackOfficeShell
      title="کیفیت کیبورد"
      subtitle="نشست‌ها کاربران یکتا نیستند. خط تیره یعنی داده برای محاسبه کافی نیست. رفتار جبرانی به‌تنهایی علت را ثابت نمی‌کند."
      actions={
        <Button variant="outlined" onClick={reload} disabled={loading}>
          به‌روزرسانی
        </Button>
      }
    >
      <Grid container spacing={1.5}>
        {Object.entries(filters).map(([key, title]) => (
          <Grid key={key} size={{ xs: 6, md: 3 }}>
            <TextField
              fullWidth
              select
              size="small"
              label={title}
              disabled={key === 'baseline_version' && !values.app_version}
              value={values[key] ?? ''}
              onChange={(event) => setValues(changeFilter(values, key, event.target.value))}
            >
              {key !== 'days' && <MenuItem value="">همه</MenuItem>}
              {filtersFor(data?.options ?? {}, key, values[key]).map((value) => (
                <MenuItem
                  key={value}
                  value={value}
                  disabled={key === 'baseline_version' && value === values.app_version}
                >
                  {key === 'days' ? (
                    show(Number(value)) + ' روز'
                  ) : key === 'feature' ? (
                    features[value]
                  ) : (
                    <bdi>{key === 'network_type' ? (networkLabels[value] ?? value) : value}</bdi>
                  )}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        ))}
      </Grid>
      <Button sx={{ alignSelf: 'flex-start' }} onClick={() => setValues(initial)}>
        پاک کردن فیلترها
      </Button>
      <ApiErrorAlert error={error} onRetry={reload} />
      {loading && <LinearProgress />}
      {data && !loading && <Results data={data} baseline={values.baseline_version} />}
    </BackOfficeShell>
  );
}
