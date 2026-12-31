'use client';

import { useRef, useEffect } from 'react';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';

import { dayName } from './model';
import { fmtNumber } from '../format';

// ----------------------------------------------------------------------

const HEIGHT = 48;

const dayNumber = (date) =>
  new Date(date).toLocaleDateString('fa-IR', { day: 'numeric', timeZone: 'Asia/Tehran' });

/** The last 30 days, oldest on the right. Height: how much was done; red: how much failed. */
export function DayStrip({ days, selected, onSelect }) {
  const top = Math.max(1, ...days.map((day) => day.count));
  const box = useRef(null);

  // On a phone the strip is wider than the screen: keep the chosen day in sight.
  useEffect(() => {
    box.current
      ?.querySelector('[aria-pressed="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [selected]);

  return (
    <Box ref={box} sx={{ display: 'flex', gap: 0.5, overflowX: 'auto', pb: 0.5 }}>
      {days.map((day) => {
        const height = day.count ? Math.max(6, (day.count / top) * HEIGHT) : 2;
        const chosen = day.date === selected;
        return (
          <ButtonBase
            key={day.date}
            onClick={() => onSelect(day.date)}
            aria-pressed={chosen}
            aria-label={`${dayName(day.date)}: ${fmtNumber(day.count)} کار، ${fmtNumber(day.trouble)} خطا`}
            title={`${dayName(day.date)}: ${fmtNumber(day.count)} کار، ${fmtNumber(day.trouble)} خطا`}
            sx={{
              flex: '1 0 28px',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              pt: 0.5,
              borderRadius: 1,
              border: 1,
              borderColor: chosen ? 'primary.main' : 'transparent',
              bgcolor: chosen ? 'action.selected' : 'transparent',
              '&:hover': { bgcolor: 'action.hover' },
              '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
            }}
          >
            <Box
              sx={{
                width: 14,
                height,
                display: 'flex',
                borderRadius: 0.5,
                overflow: 'hidden',
                alignItems: 'flex-end',
                bgcolor: day.count ? 'primary.main' : 'divider',
              }}
            >
              <Box
                sx={{
                  width: 1,
                  bgcolor: 'error.main',
                  height: day.count ? `${(day.trouble / day.count) * 100}%` : 0,
                }}
              />
            </Box>
            <Box
              component="span"
              sx={{ typography: 'caption', color: chosen ? 'text.primary' : 'text.secondary' }}
            >
              {dayNumber(day.date)}
            </Box>
          </ButtonBase>
        );
      })}
    </Box>
  );
}
