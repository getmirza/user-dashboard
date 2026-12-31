'use client';

import { useMemo, useState } from 'react';

import Tab from '@mui/material/Tab';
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

import { paths } from 'src/routes/paths';
import { useRouter, useSearchParams } from 'src/routes/hooks';

import { listProblems, decideProblem } from 'src/lib/toolkit/backoffice';

import { toast } from 'src/components/snackbar';

import { useLoad } from '../hooks';
import { ProblemList } from './list';
import { fmtNumber } from '../format';
import { ProblemDrawer } from './detail';
import { BackOfficeShell } from '../shell';
import { AREAS, IMPACTS } from './catalog';
import { ApiErrorAlert } from '../components';
import {
  STATES,
  arrange,
  PERIODS,
  nextKey,
  DECISIONS,
  filterRows,
  countStates,
  relativeTime,
} from './model';

// ----------------------------------------------------------------------

const NO_FILTERS = { area: '', impact: '', query: '' };

const EMPTY = {
  open: 'مشکلی منتظر تصمیم نیست.',
  fix: 'چیزی برای درست‌شدن علامت نخورده است.',
  later: 'چیزی برای بعد نگه داشته نشده است.',
  fixed: 'مشکلی با علامت «درست شد» در این بازه دیده نشده است.',
  ignore: 'چیزی کنار گذاشته نشده است.',
};

function FilterSelect({ label, value, onChange, options }) {
  return (
    <TextField
      select
      size="small"
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      sx={{ minWidth: 130, flex: { xs: 1, sm: 'none' } }}
    >
      <MenuItem value="">همه</MenuItem>
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}

function SyncNotice({ sync }) {
  if (!sync.configured) {
    return (
      <Alert severity="warning">
        ردیاب خطا وصل نیست. فقط کارهای شکست‌خورده دیده می‌شوند، نه خطاهای کیبورد و قلم.
      </Alert>
    );
  }
  if (!sync.failed.length) return null;
  return (
    <Alert severity="warning">
      خطاهای تازه خوانده نشد. آنچه می‌بینی{' '}
      {sync.synced_at ? `مال ${relativeTime(sync.synced_at)} است` : 'ناقص است'}.
    </Alert>
  );
}

export function ProblemsView() {
  const router = useRouter();
  const selectedKey = useSearchParams().get('p');
  const [days, setDays] = useState(7);
  const [side, setSide] = useState('users');
  const [tab, setTab] = useState('open');
  const [filters, setFilters] = useState(NO_FILTERS);
  // Decisions saved since the list was read; the list itself is not read again.
  const [saved, setSaved] = useState({});
  const [saving, setSaving] = useState(false);

  const { data, error, loading, reload } = useLoad(`problems:${days}`, async () => {
    const answer = await listProblems(days);
    setSaved({});
    return answer;
  });

  const rows = useMemo(
    () =>
      arrange(
        (data?.items ?? []).map((item) =>
          item.key in saved ? { ...item, decision: saved[item.key], came_back: false } : item
        )
      ),
    [data, saved]
  );
  const matching = useMemo(() => filterRows(rows, { side, ...filters }), [rows, side, filters]);
  const counts = countStates(matching);
  const shown = matching.filter((row) => row.state === tab);
  const selected = rows.find((row) => row.key === selectedKey) ?? null;
  const filtered = Object.values(filters).some(Boolean);

  const open = (key) =>
    router.replace(
      key
        ? `${paths.backOffice.problems}/?p=${encodeURIComponent(key)}`
        : `${paths.backOffice.problems}/`,
      { scroll: false }
    );
  const setFilter = (name) => (value) => setFilters((prev) => ({ ...prev, [name]: value }));

  const save = async (key, state, note) => {
    setSaving(true);
    try {
      const { decision } = await decideProblem(key, { state, note });
      setSaved((prev) => ({ ...prev, [key]: decision }));
      return true;
    } catch (failure) {
      toast.error(
        failure?.response?.status === 403
          ? 'این حساب اجازه‌ی ثبت تصمیم ندارد.'
          : 'تصمیم ذخیره نشد. دوباره تلاش کن.'
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const decide = async (state, note) => {
    const { key, title, decision: before, came_back: wasBack } = selected;
    // Taken before saving: the row leaves this tab once it is decided.
    const following = shown.some((row) => row.key === key) ? nextKey(shown, key) : null;
    if (!(await save(key, state, note))) return;
    if (state === null) {
      toast.success('تصمیم برداشته شد');
      return;
    }
    const label = DECISIONS.find((option) => option.value === state).label;
    // Isolated as right-to-left: the toaster itself runs left to right.
    toast.success(`\u2067«${label}» ثبت شد\u2069`, {
      description: `\u2067${title}\u2069`,
      actionButtonStyle: { flexShrink: 0, whiteSpace: 'nowrap' },
      action: {
        label: 'برگردان',
        // "Fixed" saved again would silence the alarm that it came back.
        onClick: () => save(key, wasBack ? null : (before?.state ?? null), before?.note),
      },
    });
    if (state !== tab) open(following);
  };

  return (
    <BackOfficeShell
      title="مشکلات کاربران"
      subtitle={
        data
          ? `${fmtNumber(data.people)} نفر در این بازه دست‌کم یک خطا داشته‌اند. مشکلی که افراد بیشتری را گرفته بالاتر است.`
          : null
      }
      actions={
        <Stack direction="row" gap={1} alignItems="center">
          <ToggleButtonGroup
            exclusive
            size="small"
            value={days}
            disabled={saving}
            onChange={(_, value) => value && setDays(value)}
            aria-label="بازه‌ی زمانی"
          >
            {PERIODS.map((period) => (
              <ToggleButton key={period.value} value={period.value} sx={{ px: 1.5 }}>
                {period.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <Button variant="outlined" onClick={reload} disabled={loading || saving}>
            به‌روزرسانی
          </Button>
        </Stack>
      }
    >
      <Stack direction="row" gap={1.5} flexWrap="wrap" alignItems="center">
        <ToggleButtonGroup
          exclusive
          size="small"
          value={side}
          onChange={(_, value) => {
            if (!value) return;
            setSide(value);
            setFilters(NO_FILTERS);
          }}
          aria-label="کدام خطاها"
        >
          <ToggleButton value="users" sx={{ px: 1.5 }}>
            کاربر دیده
          </ToggleButton>
          <ToggleButton value="server" sx={{ px: 1.5 }}>
            خطای سرور
          </ToggleButton>
        </ToggleButtonGroup>
        {side === 'users' && (
          <>
            <FilterSelect
              label="بخش"
              value={filters.area}
              onChange={setFilter('area')}
              options={AREAS}
            />
            <FilterSelect
              label="اثر روی کاربر"
              value={filters.impact}
              onChange={setFilter('impact')}
              options={IMPACTS}
            />
          </>
        )}
        <TextField
          size="small"
          type="search"
          label="جست‌وجو"
          value={filters.query}
          onChange={(event) => setFilter('query')(event.target.value)}
        />
        {filtered && (
          <Button color="inherit" onClick={() => setFilters(NO_FILTERS)}>
            پاک‌کردن فیلتر
          </Button>
        )}
      </Stack>

      <ApiErrorAlert error={error} onRetry={reload} />
      {data && <SyncNotice sync={data.sync} />}
      {data?.truncated && (
        <Alert severity="warning">
          گزارش‌های قدیمی‌ترِ این بازه کامل خوانده نشده‌اند. عددها ممکن است کمتر از واقعیت باشند.
        </Alert>
      )}

      <Tabs
        value={tab}
        onChange={(_, value) => setTab(value)}
        variant="scrollable"
        aria-label="وضعیت تصمیم"
      >
        {STATES.map((state) => (
          <Tab
            key={state.value}
            value={state.value}
            label={data ? `${state.label} (${fmtNumber(counts[state.value])})` : state.label}
          />
        ))}
      </Tabs>

      {loading && <LinearProgress aria-label="در حال خواندن خطاها" />}
      {shown.length > 0 && <ProblemList rows={shown} selectedKey={selectedKey} onOpen={open} />}
      {data && !shown.length && (
        <Typography color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>
          {filtered ? 'با این فیلتر چیزی پیدا نشد.' : EMPTY[tab]}
        </Typography>
      )}

      <ProblemDrawer
        row={selected}
        days={data?.days ?? days}
        // A list being read would bring back the state from before the decision.
        saving={saving || loading}
        onDecide={decide}
        onClose={() => open(null)}
      />
    </BackOfficeShell>
  );
}
