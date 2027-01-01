'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { listShortfalls, listWordMisses } from 'src/lib/toolkit/backoffice';

import { useLoad } from '../hooks';
import { fmtNumber } from '../format';
import { relativeTime } from './model';
import { ApiErrorAlert } from '../components';
import { Overview, KindCounts } from './shortfalls';
import { KINDS, viaLabel, changedPart, searchItems, restoreShare } from './words-model';

// ----------------------------------------------------------------------
// What the person did, what we gave and what they ended up with. Said in the
// same three places in every row, so the eye learns it once.

function Said({ label, children, tone = 'text.primary' }) {
  return (
    <Box sx={{ minWidth: 110 }}>
      <Typography variant="caption" color="text.secondary" component="div">
        {label}
      </Typography>
      <Typography
        variant="subtitle1"
        component="div"
        sx={{
          color: tone,
          overflowWrap: 'anywhere',
        }}
      >
        <bdi>{children || '—'}</bdi>
      </Typography>
    </Box>
  );
}

function Row({ children, facts }) {
  return (
    <Box
      sx={{ p: 2, borderBottom: 1, borderColor: 'divider', '&:last-of-type': { borderBottom: 0 } }}
    >
      {children}
      <Stack
        direction="row"
        columnGap={1.5}
        flexWrap="wrap"
        sx={{ mt: 1, typography: 'caption', color: 'text.secondary' }}
      >
        {facts.filter(Boolean).map((fact) => (
          <span key={fact}>{fact}</span>
        ))}
      </Stack>
    </Box>
  );
}

const groupFacts = (item) => [
  `${fmtNumber(item.count)} بار`,
  `${fmtNumber(item.installs)} گوشی`,
  `آخرین: ${relativeTime(item.last_at)}`,
  item.app_version && `نسخه‌ی ${item.app_version}`,
];
const singleFacts = (item) => [relativeTime(item.created_at), `نسخه‌ی ${item.app_version}`];

function RestoredRow({ item }) {
  return (
    <Row facts={groupFacts(item)}>
      <Stack direction="row" gap={3} flexWrap="wrap">
        <Said label="کاربر زد و نگه داشت" tone="success.main">
          {item.typed}
        </Said>
        <Said label="ما عوضش کردیم به" tone="error.main">
          {item.suggested}
        </Said>
      </Stack>
    </Row>
  );
}

function Offers({ strips }) {
  const filled = strips.filter((strip) => strip.words.length);
  if (!filled.length) return <Said label="ما پیشنهاد دادیم">هیچ</Said>;
  return (
    <Stack spacing={0.5} sx={{ minWidth: 0, flex: 1 }}>
      <Typography variant="caption" color="text.secondary">
        ما پیشنهاد دادیم
      </Typography>
      {filled.map((strip) => (
        <Typography key={strip.letters} variant="body2" sx={{ overflowWrap: 'anywhere' }}>
          <Box component="span" sx={{ color: 'text.secondary' }}>
            بعد از {fmtNumber(strip.letters)} حرف:{' '}
          </Box>
          {strip.words.join('، ')}
        </Typography>
      ))}
    </Stack>
  );
}

function NoOfferRow({ item }) {
  return (
    <Row
      facts={[
        ...groupFacts(item),
        item.offered_at && `آخرین بار بعد از ${fmtNumber(item.offered_at)} حرف آمد`,
      ]}
    >
      <Stack direction="row" gap={3} flexWrap="wrap">
        <Said label="کاربر می‌خواست" tone="success.main">
          {item.word}
        </Said>
        <Offers strips={item.strips} />
      </Stack>
    </Row>
  );
}

/** The finger's way over the keys. Coordinates are parts of 1000 of the keyboard. */
function SwipeShape({ path, keys }) {
  const at = ([x, y]) => `${x},${y * 0.6}`;
  return (
    <Box
      component="svg"
      viewBox="-20 -20 1040 640"
      role="img"
      aria-label="شکل سوایپ روی کیبورد؛ نقطه‌ی سبز شروع است"
      sx={{
        width: 300,
        maxWidth: 1,
        flexShrink: 0,
        borderRadius: 1,
        bgcolor: 'background.neutral',
      }}
    >
      {keys.map(([label, x, y]) => (
        <Box
          component="text"
          key={`${label}-${x}-${y}`}
          x={x}
          y={y * 0.6}
          sx={{ fontSize: 44, fill: 'currentColor', color: 'text.secondary', textAnchor: 'middle' }}
          dominantBaseline="middle"
        >
          {label}
        </Box>
      ))}
      <Box
        component="polyline"
        points={path.map(at).join(' ')}
        sx={{
          fill: 'none',
          strokeWidth: 12,
          opacity: 0.75,
          stroke: 'currentColor',
          color: 'primary.main',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }}
      />
      <Box
        component="circle"
        cx={path[0][0]}
        cy={path[0][1] * 0.6}
        r={20}
        sx={{ fill: 'currentColor', color: 'success.main' }}
      />
    </Box>
  );
}

function SwipeRow({ item }) {
  return (
    <Row facts={[...singleFacts(item), viaLabel(item.via)]}>
      <Stack direction="row" gap={3} flexWrap="wrap">
        <SwipeShape path={item.path} keys={item.keys} />
        <Stack spacing={1.5} sx={{ minWidth: 0, flex: '1 1 200px' }}>
          <Said label="کاربر می‌خواست" tone="success.main">
            {item.chosen}
          </Said>
          <Said label="ما نوشتیم" tone="error.main">
            {item.written}
          </Said>
          <Box>
            <Typography variant="caption" color="text.secondary">
              حدس‌های ما به ترتیب
            </Typography>
            <Typography variant="body2">{item.guesses.join('، ') || 'هیچ'}</Typography>
          </Box>
        </Stack>
      </Stack>
    </Row>
  );
}

function Marked({ label, parts, color }) {
  return (
    <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography dir="auto" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {parts[0]}
        {parts[1] && (
          <Box
            component="mark"
            sx={{ px: 0.25, borderRadius: 0.5, color: 'grey.900', bgcolor: `${color}.light` }}
          >
            {parts[1]}
          </Box>
        )}
        {parts[2]}
      </Typography>
    </Box>
  );
}

function VoiceRow({ item }) {
  const parts = changedPart(item.before, item.after);
  return (
    <Row facts={[...singleFacts(item), `${fmtNumber(item.ms / 1000, 1)} ثانیه بعد از صدا دکمه زد`]}>
      <Stack direction="row" gap={3} flexWrap="wrap">
        {item.before ? (
          <Marked label="ما از صدا نوشتیم" parts={parts.before} color="error" />
        ) : (
          <Said label="ما از صدا نوشتیم">هیچ</Said>
        )}
        <Marked label="کاربر آخرش گذاشت" parts={parts.after} color="success" />
      </Stack>
    </Row>
  );
}

const ROWS = {
  restored: RestoredRow,
  never: NoOfferRow,
  late: NoOfferRow,
  swipe: SwipeRow,
  voice: VoiceRow,
};

// ----------------------------------------------------------------------

export function KeyboardWords({ days, reads, query }) {
  const { data, error, loading, reload } = useLoad(`${days}:${reads}`, () => listWordMisses(days));
  const counted = useLoad(`shortfalls:${days}:${reads}`, () => listShortfalls(days));
  const [kind, setKind] = useState('restored');
  const KindRow = ROWS[kind];
  const items = data ? searchItems(data.kinds[kind].items, query) : [];
  // "Not recorded yet" must never look like "nothing went wrong".
  const waiting = data && !data.recording && kind !== 'restored';
  const share = data && kind === 'restored' ? restoreShare(data) : null;

  return (
    <Stack spacing={2}>
      <ApiErrorAlert error={counted.error} onRetry={counted.reload} />
      {counted.loading && <LinearProgress aria-label="در حال خواندن شمارش‌ها" />}
      {counted.data && <Overview kinds={counted.data.kinds} selected={kind} onSelect={setKind} />}

      <Tabs
        value={kind}
        onChange={(_, value) => setKind(value)}
        variant="scrollable"
        aria-label="کیبورد کجا کم آورد"
      >
        {KINDS.map((option) => (
          <Tab key={option.value} value={option.value} label={option.label} />
        ))}
      </Tabs>

      <Typography variant="body2" color="text.secondary">
        {KINDS.find((option) => option.value === kind).hint}
      </Typography>
      {counted.data?.kinds[kind] && <KindCounts kind={kind} counts={counted.data.kinds[kind]} />}

      <Typography variant="h6" component="h2">
        خود کلمه‌ها
        {data && !waiting && ` (${fmtNumber(data.kinds[kind].count)})`}
      </Typography>
      {share && (
        <Typography variant="body2" color="text.secondary">
          {share} این فهرست نسخه‌های آزمایشی و کاربران واردنشده را هم دارد؛ برای همین با شمارش بالا
          فرق می‌کند.
        </Typography>
      )}

      <ApiErrorAlert error={error} onRetry={reload} />
      {loading && <LinearProgress aria-label="در حال خواندن کلمه‌ها" />}
      {waiting && (
        <Alert severity="info">
          متن و کلمه‌های این مورد هنوز ضبط نمی‌شود. با نسخه‌ی تازه‌ی کیبورد شروع می‌شود.
        </Alert>
      )}
      {data?.kinds[kind].truncated && (
        <Alert severity="warning">
          فهرست کامل نیست؛ فقط {fmtNumber(data.kinds[kind].items.length)} ردیف اول آمده و جست‌وجو هم
          فقط در همین‌هاست. بازه را کوتاه‌تر کن.
        </Alert>
      )}
      {items.length > 0 && (
        <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
          {items.map((item, index) => (
            <KindRow key={index} item={item} />
          ))}
        </Paper>
      )}
      {data && !waiting && !items.length && (
        <Typography color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>
          {query ? 'با این جست‌وجو چیزی پیدا نشد.' : 'در این بازه موردی ضبط نشده است.'}
        </Typography>
      )}
    </Stack>
  );
}
