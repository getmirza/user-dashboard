'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';

import { getProblemPeople } from 'src/lib/toolkit/backoffice';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';

import { useLoad } from '../hooks';
import { ApiErrorAlert } from '../components';
import { fmtNumber, fmtDateTime } from '../format';
import { People, Occurrences } from './occurrences';
import { Trend, DayBars, ImpactLabel } from './parts';
import { signs, PERIODS, DECISIONS, appsLabel, agentBrief } from './model';

// ----------------------------------------------------------------------

function Section({ title, children }) {
  return (
    <Box component="section">
      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

function Versions({ versions }) {
  const top = Math.max(...versions.map((version) => version.count));
  return (
    <Stack spacing={0.75}>
      {versions.slice(0, 6).map((version) => (
        <Stack
          key={`${version.app}-${version.build}`}
          direction="row"
          alignItems="center"
          gap={1.5}
          sx={{ typography: 'body2' }}
        >
          <Box sx={{ width: 150, flexShrink: 0 }}>
            {appsLabel([version.app])} <bdi>{version.version}</bdi>
          </Box>
          <Box sx={{ flex: 1 }}>
            <Box
              sx={{
                height: 8,
                minWidth: 4,
                borderRadius: 1,
                bgcolor: 'primary.main',
                width: `${(version.count / top) * 100}%`,
              }}
            />
          </Box>
          <Box sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
            {fmtNumber(version.people)} نفر، {fmtNumber(version.count)} بار
          </Box>
        </Stack>
      ))}
    </Stack>
  );
}

/** Always in reach at the bottom, so a decision never needs scrolling. */
function DecisionBar({ row, saving, onDecide, note, setNote }) {
  const current = row.decision?.state;
  return (
    <Stack
      spacing={1.5}
      sx={{ p: 2, borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper' }}
    >
      <TextField
        size="small"
        fullWidth
        value={note}
        onChange={(event) => setNote(event.target.value)}
        label="یادداشت (اختیاری)"
        slotProps={{ htmlInput: { maxLength: 500 } }}
      />
      {row.source !== 'server' && (
        <Typography variant="caption" color="text.secondary">
          تصمیم برای خود مشکل است و هر جا دیده شود (کیبورد، بات یا قلم) حساب می‌شود.
        </Typography>
      )}
      <Box
        sx={{
          display: 'grid',
          gap: 1,
          gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' },
        }}
      >
        {DECISIONS.map((decision) => (
          <Button
            key={decision.value}
            color={decision.color}
            variant={current === decision.value ? 'contained' : 'outlined'}
            aria-pressed={current === decision.value}
            disabled={saving}
            onClick={() => onDecide(decision.value, note)}
            sx={{ flexDirection: 'column', py: 0.75 }}
          >
            {decision.label}
            <Typography component="span" variant="caption" sx={{ opacity: 0.8 }}>
              {decision.hint}
            </Typography>
          </Button>
        ))}
      </Box>
      {row.decision && (
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
          <Typography variant="caption" color="text.secondary">
            تصمیم در {fmtDateTime(row.decision.decided_at)}
          </Typography>
          <Button size="small" color="inherit" disabled={saving} onClick={() => onDecide(null)}>
            برداشتن تصمیم
          </Button>
        </Stack>
      )}
    </Stack>
  );
}

function Detail({ row, days, saving, onClose, onDecide }) {
  const [note, setNote] = useState(row.decision?.note ?? '');
  const { data, error, loading, reload } = useLoad(`${row.key}:${row.surface}:${days}`, () =>
    getProblemPeople(row.key, days, row.surface)
  );
  const server = row.source === 'server';
  const period = PERIODS.find((option) => option.value === days)?.label;

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(agentBrief(row, { days, note, recent: data?.recent }));
      toast.success('شرح مشکل کپی شد');
    } catch {
      toast.error('کپی انجام نشد');
    }
  };

  return (
    <>
      <Stack direction="row" alignItems="flex-start" gap={1} sx={{ p: 2, pb: 1 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
            <Typography variant="h6" component="h2" dir="auto" sx={{ wordBreak: 'break-word' }}>
              {row.title}
            </Typography>
            {!server && <ImpactLabel impact={row.impact} />}
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {row.felt}
          </Typography>
        </Box>
        <IconButton onClick={onClose} aria-label="بستن">
          <Iconify icon="mingcute:close-line" />
        </IconButton>
      </Stack>

      <Stack spacing={3} sx={{ p: 2, flex: 1, overflowY: 'auto' }}>
        <Stack spacing={1}>
          {signs(row, { days }).map((sign) => (
            <Alert key={sign.text} severity={sign.tone} sx={{ py: 0 }}>
              {sign.text}
            </Alert>
          ))}
        </Stack>

        <Box>
          <Stack direction="row" alignItems="baseline" gap={2} sx={{ mb: 1 }} flexWrap="wrap">
            <Typography variant="subtitle1">
              {row.people > 0 && `${fmtNumber(row.people)} نفر، `}
              {fmtNumber(row.count)} بار در {period}
            </Typography>
            <Trend row={row} />
          </Stack>
          <DayBars daily={row.daily} height={56} barWidth={10} />
        </Box>

        {row.reasons.length > 0 && (
          <Section title="متن گزارش‌ها">
            <Stack spacing={0.75}>
              {row.reasons.map((reason) => (
                <Stack key={reason.text} direction="row" gap={1.5} sx={{ typography: 'body2' }}>
                  <Box sx={{ width: 48, flexShrink: 0, color: 'text.secondary' }}>
                    {fmtNumber(reason.count)} بار
                  </Box>
                  <Box dir="auto" sx={{ flex: 1, minWidth: 0, wordBreak: 'break-word' }}>
                    {reason.text}
                  </Box>
                </Stack>
              ))}
            </Stack>
          </Section>
        )}

        {row.versions.length > 0 && (
          <Section title="در کدام نسخه‌ها">
            <Versions versions={row.versions} />
          </Section>
        )}

        <ApiErrorAlert error={error} onRetry={reload} />
        {loading && <LinearProgress />}
        {data && !server && (
          <Section title="برای چه کسانی">
            <People people={data.people} total={data.people_total} />
          </Section>
        )}
        {data && data.recent.length > 0 && (
          <Section title="آخرین موارد">
            <Occurrences items={data.recent} />
          </Section>
        )}

        <Button
          variant="text"
          color="inherit"
          onClick={copyBrief}
          startIcon={<Iconify icon="solar:copy-bold" />}
          sx={{ alignSelf: 'flex-start' }}
        >
          کپی شرح برای ایجنت
        </Button>
      </Stack>

      <DecisionBar row={row} saving={saving} onDecide={onDecide} note={note} setNote={setNote} />
    </>
  );
}

export function ProblemDrawer({ row, onClose, ...other }) {
  return (
    <Drawer
      anchor="right"
      open={Boolean(row)}
      onClose={onClose}
      slotProps={{
        paper: { sx: { width: { xs: 1, sm: 560 }, display: 'flex', flexDirection: 'column' } },
      }}
    >
      {row && <Detail key={`${row.surface}:${row.key}`} row={row} onClose={onClose} {...other} />}
    </Drawer>
  );
}
