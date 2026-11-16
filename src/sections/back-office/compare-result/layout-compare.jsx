'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { faNumber } from './labels';

// ----------------------------------------------------------------------
// OCR judging is mostly about layout: where each piece sits and how it looks.
// So the original page and the two rebuilt pages are shown side by side at
// the same size, page by page. A click opens the same three full screen.

const COLUMNS = [
  { key: 'source', label: 'صفحهٔ اصلی' },
  { key: 'A', label: 'A' },
  { key: 'B', label: 'B' },
];

function PageRow({ pages, index, onOpen, large }) {
  return (
    <Stack direction="row" spacing={large ? 2 : 1.5} sx={{ minWidth: 0 }}>
      {COLUMNS.map((col) => {
        const src = pages[col.key][index];
        return (
          <Box key={col.key} sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant={large ? 'h6' : 'subtitle2'}
              align="center"
              dir={col.key === 'source' ? 'rtl' : 'ltr'}
              sx={{ mb: 0.75 }}
            >
              {col.label}
            </Typography>
            {src ? (
              <Box
                component="img"
                src={src}
                alt={`${col.label} — صفحهٔ ${index + 1}`}
                onClick={onOpen}
                sx={{
                  display: 'block',
                  width: '100%',
                  border: '1px solid',
                  borderColor: col.key === 'source' ? 'primary.main' : 'divider',
                  borderRadius: 1,
                  bgcolor: 'common.white',
                  cursor: onOpen ? 'zoom-in' : 'default',
                }}
              />
            ) : (
              <Box
                sx={{
                  py: 6,
                  textAlign: 'center',
                  border: '1px dashed',
                  borderColor: 'divider',
                  borderRadius: 1,
                }}
              >
                <Typography variant="body2" color="text.disabled">
                  این صفحه را ندارد
                </Typography>
              </Box>
            )}
          </Box>
        );
      })}
    </Stack>
  );
}

export function LayoutCompare({ sourceImages = [], aImages = [], bImages = [] }) {
  const [open, setOpen] = useState(false);
  // Full screen: null = the three side by side; 'source' | 'A' | 'B' = one at full size.
  const [single, setSingle] = useState(null);
  const pages = { source: sourceImages, A: aImages, B: bImages };
  const count = Math.max(sourceImages.length, aImages.length, bImages.length);

  if (!count) return null;

  const rows = (large) =>
    Array.from({ length: count }, (_, i) => (
      <Box key={i}>
        {count > 1 && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            صفحهٔ {faNumber(i + 1)} از {faNumber(count)}
          </Typography>
        )}
        <PageRow
          pages={pages}
          index={i}
          large={large}
          onOpen={large ? null : () => setOpen(true)}
        />
      </Box>
    ));

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
      <Stack spacing={1.5}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
          <Typography variant="subtitle1">چیدمان صفحه: اصل کنار دو نسخه</Typography>
          <Button size="small" variant="outlined" onClick={() => setOpen(true)}>
            نمایش بزرگ
          </Button>
        </Stack>
        <Typography variant="body2" color="text.secondary">
          جای هر بخش، اندازه و شکل نوشته‌ها، جدول‌ها و تصویرها را با صفحهٔ اصلی بسنجید. متن
          استخراج‌شدهٔ هر نسخه زیر آن است.
        </Typography>
        {rows(false)}
      </Stack>

      <Dialog fullScreen open={open} onClose={() => setOpen(false)}>
        <Stack spacing={2} sx={{ p: { xs: 1.5, md: 3 } }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={1}
          >
            <Typography variant="h6">چیدمان صفحه</Typography>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={single || 'all'}
              onChange={(_, v) => v && setSingle(v === 'all' ? null : v)}
            >
              <ToggleButton value="all">کنار هم</ToggleButton>
              {COLUMNS.map((col) => (
                <ToggleButton key={col.key} value={col.key}>
                  {col.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Button variant="contained" onClick={() => setOpen(false)}>
              بستن
            </Button>
          </Stack>
          {single && (
            <Typography variant="body2" color="text.secondary">
              یک نسخه در اندازهٔ کامل. با دکمه‌های بالا بین اصل، A و B جابه‌جا شوید تا تفاوت جای
              بخش‌ها دیده شود.
            </Typography>
          )}
          {single
            ? Array.from({ length: count }, (_, i) =>
                pages[single][i] ? (
                  <Box
                    key={i}
                    component="img"
                    src={pages[single][i]}
                    alt={`${single} — صفحهٔ ${i + 1}`}
                    sx={{
                      display: 'block',
                      width: '100%',
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: 'common.white',
                    }}
                  />
                ) : null
              )
            : rows(true)}
        </Stack>
      </Dialog>
    </Paper>
  );
}
