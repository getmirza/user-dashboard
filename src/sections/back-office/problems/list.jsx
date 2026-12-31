'use client';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';

import { Label } from 'src/components/label';

import { fmtNumber } from '../format';
import { Trend, DayBars, ImpactLabel } from './parts';
import { appsLabel, areaLabel, relativeTime } from './model';

// ----------------------------------------------------------------------
// One line per problem. The number of people comes first: it is what the
// list is ordered by and what most decisions rest on.

function Affected({ row }) {
  // Without any known person, "0 people" would be a wrong claim.
  const server = row.source === 'server' || !row.people;
  return (
    <Box sx={{ width: 64, flexShrink: 0, textAlign: 'center' }}>
      <Typography variant="h4" component="div" sx={{ lineHeight: 1.1 }}>
        {fmtNumber(server ? row.count : row.people)}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {server ? 'بار' : 'نفر'}
      </Typography>
    </Box>
  );
}

function VersionSign({ row }) {
  if (row.in_newest === null) return null;
  return <span>{row.in_newest ? 'در آخرین نسخه هم هست' : 'فقط در نسخه‌های قدیمی یا آزمایشی'}</span>;
}

function ProblemRow({ row, selected, onOpen }) {
  const facts = [
    row.source !== 'server' && row.people > 0 && `${fmtNumber(row.count)} بار`,
    row.area !== 'server' && areaLabel(row.area),
    appsLabel(row.apps),
    `آخرین: ${relativeTime(row.last_seen)}`,
  ].filter(Boolean);

  return (
    <ButtonBase
      component="button"
      onClick={() => onOpen(row.key)}
      aria-current={selected || undefined}
      sx={{
        p: 2,
        gap: 2,
        width: 1,
        display: 'flex',
        textAlign: 'start',
        alignItems: 'center',
        borderBottom: 1,
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 0 },
        '&:hover, &:focus-visible': { bgcolor: 'action.hover' },
        ...(selected && { bgcolor: 'action.selected' }),
      }}
    >
      <Affected row={row} />

      <Stack spacing={0.5} sx={{ minWidth: 0, flex: 1 }}>
        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
          <Typography
            variant="subtitle1"
            dir="auto"
            sx={{
              wordBreak: 'break-word',
              ...(!row.known && { fontFamily: 'monospace', fontSize: 14 }),
            }}
          >
            {row.title}
          </Typography>
          {row.source !== 'server' && <ImpactLabel impact={row.impact} />}
          {row.came_back && (
            <Label variant="filled" color="error">
              برگشته
            </Label>
          )}
        </Stack>
        {row.source !== 'server' && (
          <Typography variant="body2" color="text.secondary">
            {row.felt}
          </Typography>
        )}
        <Stack
          direction="row"
          columnGap={1.5}
          flexWrap="wrap"
          sx={{ typography: 'caption', color: 'text.secondary' }}
        >
          {facts.map((fact) => (
            <span key={fact}>{fact}</span>
          ))}
          <VersionSign row={row} />
        </Stack>
        {row.decision?.note && (
          <Typography variant="caption" sx={{ fontStyle: 'normal' }}>
            یادداشت: {row.decision.note}
          </Typography>
        )}
      </Stack>

      <Stack
        alignItems="flex-start"
        spacing={0.5}
        sx={{ width: 132, flexShrink: 0, display: { xs: 'none', sm: 'flex' } }}
      >
        <DayBars daily={row.daily} sx={{ width: 1 }} />
        <Trend row={row} />
      </Stack>
    </ButtonBase>
  );
}

export function ProblemList({ rows, selectedKey, onOpen }) {
  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
      {rows.map((row) => (
        <ProblemRow key={row.key} row={row} selected={row.key === selectedKey} onOpen={onOpen} />
      ))}
    </Paper>
  );
}
