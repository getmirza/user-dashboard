'use client';

import NextLink from 'next/link';
import { useState, Fragment } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';

import { fmtNumber } from '../format';
import { monoLtr } from '../components';
import { TONES, clock, pauseBefore } from './model';

// ----------------------------------------------------------------------

export function ToneDot({ tone, sx }) {
  return (
    <Box
      role="img"
      aria-label={TONES[tone].label}
      sx={{
        width: 10,
        height: 10,
        flexShrink: 0,
        borderRadius: '50%',
        bgcolor: TONES[tone].color,
        ...sx,
      }}
    />
  );
}

function Raw({ text }) {
  return (
    <Typography variant="caption" component="div" sx={{ ...monoLtr, wordBreak: 'break-word' }}>
      {text}
    </Typography>
  );
}

function Line({ line }) {
  const [open, setOpen] = useState(false);
  const loud = line.tone === 'error' || line.tone === 'warning';
  const problems = line.problems ?? [];
  const hasMore = Boolean(line.raw) || problems.length > 0;

  return (
    <Stack
      direction="row"
      gap={1.5}
      component="li"
      sx={{ py: line.tone === 'quiet' ? 0.25 : 0.75 }}
    >
      <Typography
        variant="caption"
        component="time"
        dateTime={line.at}
        color="text.secondary"
        sx={{ width: 40, flexShrink: 0, lineHeight: '22px' }}
      >
        {clock(line.at)}
      </Typography>
      <ToneDot tone={line.tone} sx={{ mt: '6px' }} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant={loud ? 'subtitle2' : 'body2'}
          color={line.tone === 'quiet' ? 'text.secondary' : 'text.primary'}
        >
          {line.title}
          {line.count > 1 && (
            <Typography component="span" variant="body2" color="text.secondary">
              {' '}
              ({fmtNumber(line.count)} بار تا {clock(line.until)})
            </Typography>
          )}
        </Typography>
        {line.why && <Typography variant="body2">{line.why}</Typography>}
        {line.meta && (
          <Typography variant="caption" color="text.secondary" component="div">
            {line.meta}
          </Typography>
        )}
        {(hasMore || line.task) && (
          <Stack direction="row" gap={2} alignItems="center">
            {hasMore && (
              <Button
                size="small"
                color="inherit"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                sx={{ px: 0, minWidth: 0, color: 'text.secondary' }}
              >
                {open ? 'بستن جزئیات' : 'جزئیات خطا'}
              </Button>
            )}
            {line.task && line.tone !== 'quiet' && (
              <Link
                component={NextLink}
                href={paths.backOffice.task(...line.task)}
                variant="caption"
                color="text.secondary"
              >
                دیدن تسک
              </Link>
            )}
          </Stack>
        )}
        {open && (
          <Stack
            spacing={1}
            sx={{ p: 1.5, mt: 0.5, borderRadius: 1, bgcolor: 'background.neutral' }}
          >
            {line.raw && <Raw text={line.raw} />}
            {problems.map((problem, index) => (
              <Box key={index}>
                <Typography variant="body2">{problem.title}</Typography>
                <Raw text={problem.raw} />
              </Box>
            ))}
          </Stack>
        )}
      </Box>
    </Stack>
  );
}

/** Oldest first; a long silence splits the day into sittings. */
export function Timeline({ lines }) {
  return (
    <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {lines.map((line, index) => {
        const pause = pauseBefore(line, lines[index - 1]);
        return (
          <Fragment key={`${line.at}:${index}`}>
            {pause && (
              <Typography
                component="li"
                variant="caption"
                color="text.disabled"
                sx={{ py: 1, borderTop: 1, mt: 1, borderColor: 'divider' }}
              >
                {pause}
              </Typography>
            )}
            <Line line={line} />
          </Fragment>
        );
      })}
    </Box>
  );
}
