'use client';

import { diffArrays } from 'diff';
import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

// Keep Persian words (including half-spaces) and whole numbers together.
function tokens(text) {
  return text.match(/[\p{L}\p{M}\p{N}\u200c\u200d]+|[^\S\r\n]+|\r\n|./gsu) || [];
}

function DiffColumn({ changes, label, opposite, original }) {
  return (
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="subtitle2">{label}</Typography>
      <Box
        dir="auto"
        sx={{
          p: 1.5,
          overflow: 'auto',
          maxHeight: 440,
          overflowWrap: 'anywhere',
          whiteSpace: 'pre-wrap',
          bgcolor: 'background.neutral',
        }}
      >
        {changes
          ? changes.map((part, index) => {
              if (part[opposite]) return null;
              return part.added || part.removed ? (
                <Box
                  key={index}
                  component="mark"
                  sx={{ bgcolor: 'warning.light', color: 'grey.900' }}
                >
                  {part.value.join('')}
                </Box>
              ) : (
                <span key={index}>{part.value.join('')}</span>
              );
            })
          : original}
      </Box>
    </Box>
  );
}

function DiffResult({ left, right }) {
  const [changes, setChanges] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    diffArrays(tokens(left.text), tokens(right.text), {
      timeout: 350,
      callback: (result) => {
        if (active) {
          setChanges(result);
          setReady(true);
        }
      },
    });
    return () => {
      active = false;
    };
  }, [left.text, right.text]);

  if (!ready) return <Typography role="status">در حال بررسی اختلاف متن‌ها…</Typography>;

  return (
    <Stack spacing={1}>
      <Typography variant="body2" role="status">
        {!changes
          ? 'اختلاف‌گیری در زمان مقرر کامل نشد. متن کامل هر دو نسخه در ادامه آمده است.'
          : changes.some((part) => part.added || part.removed)
            ? 'بخش‌های متفاوت در هر نسخه برجسته شده‌اند.'
            : 'متن دو نسخه یکسان است.'}
      </Typography>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <DiffColumn changes={changes} label={left.label} opposite="added" original={left.text} />
        <DiffColumn
          changes={changes}
          label={right.label}
          opposite="removed"
          original={right.text}
        />
      </Stack>
    </Stack>
  );
}

export function TextDiff({ left, right }) {
  const [open, setOpen] = useState(false);
  return (
    <Stack spacing={1}>
      <Box>
        <Button size="small" variant="outlined" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'بستن اختلاف متن‌ها' : 'نمایش اختلاف متن‌ها'}
        </Button>
      </Box>
      {open && (
        <DiffResult key={JSON.stringify([left.label, right.label])} left={left} right={right} />
      )}
    </Stack>
  );
}
