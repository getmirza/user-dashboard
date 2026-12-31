'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Label } from 'src/components/label';

import { fmtNumber } from '../format';
import { trend, dayLabel, impactOf } from './model';

// ----------------------------------------------------------------------

export function ImpactLabel({ impact }) {
  const option = impactOf(impact);
  return (
    <Label variant="soft" color={option.color} sx={{ flexShrink: 0 }}>
      {option.label}
    </Label>
  );
}

/** One bar per day; the oldest day is on the right, as Persian is read. */
export function DayBars({ daily, height = 32, barWidth = 6, sx }) {
  const top = Math.max(1, ...daily.map((day) => day.count));
  return (
    <Box
      role="img"
      aria-label={`روزانه از قدیم به جدید: ${daily.map((day) => fmtNumber(day.count)).join('، ')}`}
      sx={{ gap: '2px', height, display: 'flex', alignItems: 'flex-end', ...sx }}
    >
      {daily.map((day) => (
        <Box
          key={day.date}
          title={`${dayLabel(day.date)}: ${fmtNumber(day.count)} بار، ${fmtNumber(day.people)} نفر`}
          sx={{
            flex: `1 1 ${barWidth}px`,
            maxWidth: barWidth * 4,
            borderRadius: 0.5,
            minHeight: 2,
            height: `${(day.count / top) * 100}%`,
            bgcolor: day.count ? 'primary.main' : 'divider',
          }}
        />
      ))}
    </Box>
  );
}

const TREND = {
  up: { mark: '▲', color: 'error.main', label: 'بیشتر شده' },
  down: { mark: '▼', color: 'success.main', label: 'کمتر شده' },
  same: { mark: '', color: 'text.secondary', label: '' },
};

export function Trend({ row }) {
  const change = trend(row);
  if (!change) return null;
  const { mark, color, label } = TREND[change.direction];
  return (
    <Typography variant="caption" sx={{ color, whiteSpace: 'nowrap' }}>
      {mark && <span aria-label={label}>{mark} </span>}
      {change.text}
    </Typography>
  );
}
