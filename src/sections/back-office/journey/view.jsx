'use client';

import NextLink from 'next/link';
import { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import LinearProgress from '@mui/material/LinearProgress';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { paths } from 'src/routes/paths';

import { getJourney, getContacts } from 'src/lib/toolkit/backoffice';

import { toast } from 'src/components/snackbar';

import { useLoad } from '../hooks';
import { DayStrip } from './day-strip';
import { BackOfficeShell } from '../shell';
import { ToneDot, Timeline } from './timeline';
import { SectionCard, ContactValue, ApiErrorAlert } from '../components';
import { FILTERS, dayName, toLines, dayFacts, filterLines, journeyBrief } from './model';

// ----------------------------------------------------------------------

/** What the list below cannot show, said once and only when it is true for this day. */
function Gaps({ data }) {
  const notes = [];
  if (
    data.signals_since &&
    new Date(`${data.date}T23:59:59+03:30`) < new Date(data.signals_since)
  ) {
    notes.push('از این روز فقط کارهای سرور و گزارش خطاها مانده است؛ جزئیات دیکته ثبت نشده بود.');
  }
  if (!data.steps_complete) {
    notes.push('بعضی قدم‌های این روز نیامده است.');
  }
  if (!data.sync.configured || data.sync.failed.length) notes.push('گزارش خطاها کاملاً تازه نیست.');
  if (data.truncated) notes.push('کارهای این کاربر زیاد است و قدیمی‌ترها نیامده است.');
  return notes.map((note) => (
    <Alert key={note} severity="info" sx={{ py: 0 }}>
      {note}
    </Alert>
  ));
}

export function JourneyView({ userId, initialDay }) {
  const [day, setDay] = useState(initialDay);
  const [filter, setFilter] = useState('all');
  const { data, error, loading, reload } = useLoad(`${userId}:${day}`, () =>
    getJourney(userId, day)
  );
  // A separate, audited call; without it the page still works.
  const contact = useLoad(`contact:${userId}`, () => getContacts([userId])).data?.[userId];

  const lines = useMemo(() => toLines(data?.items), [data]);
  const facts = useMemo(() => dayFacts(data?.items), [data]);
  const shown = filterLines(lines, filter);

  const pickDay = (value) => {
    setDay(value);
    window.history.replaceState(null, '', paths.backOffice.journey(userId, value));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(journeyBrief(shown, { date: data.date, facts }));
      toast.success('مسیر این روز کپی شد');
    } catch {
      toast.error('کپی انجام نشد');
    }
  };

  return (
    <BackOfficeShell
      title="مسیر کاربر"
      subtitle={
        contact?.best ? <ContactValue contact={contact} /> : 'هر کاری که کرد، به ترتیب زمان'
      }
      actions={
        <Button
          component={NextLink}
          href={paths.backOffice.user(userId)}
          variant="outlined"
          size="small"
        >
          مصرف و مالی
        </Button>
      }
    >
      <ApiErrorAlert error={error} onRetry={reload} />
      {data && <DayStrip days={data.days} selected={data.date} onSelect={pickDay} />}
      <Box sx={{ height: 4 }}>{loading && <LinearProgress />}</Box>
      {data && (
        <SectionCard
          title={dayName(data.date)}
          action={
            <Button size="small" color="inherit" onClick={copy} disabled={!shown.length}>
              کپی برای ایجنت
            </Button>
          }
          sx={{ opacity: loading ? 0.5 : 1 }}
        >
          <Stack spacing={2}>
            {facts.length > 0 && (
              <Stack direction="row" columnGap={3} rowGap={0.5} flexWrap="wrap">
                {facts.map((fact) => (
                  <Stack key={fact.text} direction="row" gap={1} alignItems="center">
                    <ToneDot tone={fact.tone} />
                    <Typography variant="body2">{fact.text}</Typography>
                  </Stack>
                ))}
              </Stack>
            )}
            <Gaps data={data} />
            <ToggleButtonGroup
              exclusive
              size="small"
              value={filter}
              onChange={(_, value) => value && setFilter(value)}
              aria-label="چه چیزهایی نشان داده شود"
              sx={{ alignSelf: 'flex-start' }}
            >
              {FILTERS.map((option) => (
                <ToggleButton key={option.value} value={option.value}>
                  {option.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Typography variant="caption" color="text.secondary">
              قدم‌های ریز، مثل برگرداندن اصلاح خودکار، فقط وقتی می‌رسد که گوشی گزارش خطا بفرستد.
              نبودنشان یعنی خبر نداریم، نه اینکه نبوده است.
            </Typography>
            {shown.length ? (
              <Timeline key={`${data.date}:${filter}`} lines={shown} />
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                {lines.length
                  ? 'در این روز چیزی از این نوع ثبت نشده است.'
                  : 'در این روز کاری ثبت نشده است. روز دیگری را از بالا انتخاب کن.'}
              </Typography>
            )}
          </Stack>
        </SectionCard>
      )}
    </BackOfficeShell>
  );
}
