'use client';

import { useMemo, useState, useCallback } from 'react';

import Tab from '@mui/material/Tab';
import Chip from '@mui/material/Chip';
import Tabs from '@mui/material/Tabs';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import LinearProgress from '@mui/material/LinearProgress';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import {
  getProblems,
  saveProblemState,
  categorizeProblems,
} from 'src/lib/toolkit/backoffice-problems';

import { toast } from 'src/components/snackbar';

import { useLoad } from '../hooks';
import { fmtNumber } from '../format';
import { BackOfficeShell } from '../shell';
import { monoLtr, SectionCard, ApiErrorAlert } from '../components';
import {
  KINDS,
  untyped,
  FILTERS,
  GROUPINGS,
  applyChange,
  countStatus,
  ORIGIN_LABELS,
  groupProblems,
} from './logic';

// ----------------------------------------------------------------------

export function ProblemsView() {
  const [kind, setKind] = useState('ocr');
  const [round, setRound] = useState(0);
  // Kept here so they survive the reload after automatic typing.
  const [by, setBy] = useState('system');
  const [filter, setFilter] = useState('open');
  const loadKey = `${kind}:${round}`;
  const { data, error, loading, reload } = useLoad(loadKey, () => getProblems(kind));

  return (
    <BackOfficeShell
      title="ایرادهای داوری"
      subtitle="ایرادهایی که در داوری دیده شده، یک‌جا: نکته‌ها و نمره‌های پایین شما و یافته‌های دستیار. اینجا می‌بینید هر سیستم بیشتر چه ایرادی دارد، و هر ایراد را بعد از رفع، «حل شد» می‌زنید. نام سیستم‌ها تا پایان داوری هر آزمون پنهان می‌ماند."
    >
      <Tabs value={kind} onChange={(_, value) => setKind(value)} sx={{ mb: 2 }}>
        {KINDS.map((k) => (
          <Tab key={k.value} value={k.value} label={k.label} />
        ))}
      </Tabs>
      <ApiErrorAlert error={error} onRetry={reload} />
      {loading && <LinearProgress />}
      {data && !loading && (
        <ProblemsBody
          key={loadKey}
          kind={kind}
          view={{ by, setBy, filter, setFilter }}
          data={data}
          onCategorized={() => setRound((n) => n + 1)}
        />
      )}
    </BackOfficeShell>
  );
}

function ProblemsBody({ kind, data, view, onCategorized }) {
  const { by, setBy, filter, setFilter } = view;
  const [items, setItems] = useState(data.items);
  const [busy, setBusy] = useState(false);
  const groups = useMemo(() => groupProblems(items, by, filter), [items, by, filter]);
  const counts = countStatus(items);
  const missing = untyped(items);

  // Show the change at once; put the old item back if the server refuses it.
  const change = useCallback(
    (item, patch) => {
      setItems((list) => list.map((i) => (i.key === item.key ? applyChange(i, patch) : i)));
      saveProblemState(kind, item.key, patch).catch(() => {
        setItems((list) => list.map((i) => (i.key === item.key ? item : i)));
        toast.error('ذخیره انجام نشد. دوباره تلاش کنید.');
      });
    },
    [kind]
  );

  const categorize = async () => {
    setBusy(true);
    try {
      const { categorized } = await categorizeProblems(kind);
      toast.success(
        categorized
          ? `نوع ${fmtNumber(categorized, 0)} ایراد مشخص شد.`
          : 'دستیار برای هیچ موردی نوع مناسبی پیدا نکرد.'
      );
      onCategorized();
    } catch {
      toast.error('دستیار در دسترس نبود. کمی بعد دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  };

  if (items.length === 0) {
    return <Alert severity="info">هنوز در این داوری ایرادی ثبت نشده است.</Alert>;
  }

  return (
    <Stack spacing={2}>
      <Stack direction="row" flexWrap="wrap" alignItems="center" gap={1.5}>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={filter}
          onChange={(_, value) => value && setFilter(value)}
        >
          {FILTERS.map((f) => (
            <ToggleButton key={f.value} value={f.value}>
              {f.label} ({fmtNumber(counts[f.value], 0)})
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={by}
          onChange={(_, value) => value && setBy(value)}
        >
          {GROUPINGS.map((g) => (
            <ToggleButton key={g.value} value={g.value}>
              {g.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Button
          variant="outlined"
          size="small"
          disabled={busy || missing === 0}
          onClick={categorize}
          sx={{ ms: 'auto' }}
        >
          {busy ? 'در حال دسته‌بندی…' : `دسته‌بندی خودکار (${fmtNumber(missing, 0)} بی‌نوع)`}
        </Button>
      </Stack>
      {busy && <LinearProgress />}

      {groups.length === 0 && (
        <Alert severity="success">
          {filter === 'open' ? 'ایراد بازی نمانده است.' : 'موردی برای نمایش نیست.'}
        </Alert>
      )}

      {groups.map((group) => (
        <SectionCard
          key={group.label}
          title={group.label}
          action={
            <Typography variant="body2" color="text.secondary">
              {fmtNumber(group.items.length, 0)} مورد، {fmtNumber(group.open, 0)} باز
            </Typography>
          }
        >
          <Stack spacing={1.5}>
            {group.items.map((item) => (
              <ProblemRow
                key={item.key}
                item={item}
                by={by}
                categories={data.categories}
                onChange={change}
              />
            ))}
          </Stack>
        </SectionCard>
      ))}
    </Stack>
  );
}

function ProblemRow({ item, by, categories, onChange }) {
  const resolved = item.status === 'resolved';
  // The heading already says the system or the type; the row shows the other one.
  const system = item.hidden ? null : item.system_label || item.system;

  return (
    <Stack
      spacing={1}
      data-testid="problem"
      sx={{
        p: 1.5,
        borderRadius: 1.5,
        border: 1,
        borderColor: 'divider',
        opacity: resolved ? 0.6 : 1,
      }}
    >
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
        <Chip
          size="small"
          variant="outlined"
          color={item.origin === 'assistant' ? 'info' : 'default'}
          label={ORIGIN_LABELS[item.origin] || item.origin}
        />
        {resolved && <Chip size="small" color="success" label="حل‌شده" />}
        {by === 'category' && system && <Chip size="small" label={system} sx={monoLtr} />}
        <Typography variant="caption" color="text.secondary" sx={monoLtr}>
          {item.case} · {item.sample}
        </Typography>
      </Stack>

      <Typography variant="body2">{item.text}</Typography>
      {item.fix && (
        <Typography variant="body2" color="text.secondary">
          پیشنهاد: {item.fix}
        </Typography>
      )}
      {item.context && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {item.context}
        </Typography>
      )}

      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
        <TextField
          select
          size="small"
          label="نوع ایراد"
          value={item.category || ''}
          onChange={(e) => onChange(item, { category: e.target.value })}
          sx={{ minWidth: 200 }}
          helperText={item.category_by === 'assistant' ? 'پیشنهاد دستیار' : undefined}
        >
          {categories.map((c) => (
            <MenuItem key={c} value={c}>
              {c}
            </MenuItem>
          ))}
        </TextField>
        <Button
          size="small"
          variant={resolved ? 'text' : 'contained'}
          color={resolved ? 'inherit' : 'success'}
          onClick={() => onChange(item, { status: resolved ? 'open' : 'resolved' })}
        >
          {resolved ? 'باز کن' : 'حل شد'}
        </Button>
      </Stack>
    </Stack>
  );
}
