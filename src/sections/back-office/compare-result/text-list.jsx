'use client';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ListItemButton from '@mui/material/ListItemButton';

import { Iconify } from 'src/components/iconify';

import { kindOf, faNumber, langLabel, familyLabel } from './labels';

// ----------------------------------------------------------------------

export function TextList({ detail, onBack, onPick, onFinish, onResults, onShowcase }) {
  const total = detail.texts.length;
  const judged = detail.texts.filter((t) => t.judged.length === t.pairs.length).length;

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
        <Button
          size="small"
          color="inherit"
          onClick={onBack}
          startIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
        >
          پرونده‌ها
        </Button>
        <Typography variant="h6" sx={{ flex: 1 }}>
          {detail.batch}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          داوری‌شده {faNumber(judged)} از {faNumber(total)} نمونه
        </Typography>
      </Stack>

      <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
        {detail.texts.map((t) => {
          const done = t.judged.length >= t.pairs.length && t.pairs.length > 0;
          return (
            <ListItemButton
              key={t.sid}
              divider
              onClick={() => onPick(t.sid)}
              sx={{ py: 1.5, gap: 2, alignItems: 'center' }}
            >
              <Iconify
                icon={done ? 'solar:check-circle-bold' : 'solar:document-text-linear'}
                width={24}
                sx={{ color: done ? 'success.main' : 'text.disabled', flexShrink: 0 }}
              />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="subtitle2" dir="ltr" sx={{ textAlign: 'start' }}>
                  {t.sid}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {familyLabel(t.family)}
                  {t.lang && t.lang !== '?' ? ` · ${langLabel(t.lang)}` : ''}
                  {kindOf(detail.kind) === 'ocr'
                    ? ` · ${faNumber(t.n_images)} صفحه`
                    : ` · ${faNumber(t.words)} کلمه`}
                </Typography>
              </Box>
              <Chip
                size="small"
                variant={done ? 'filled' : 'outlined'}
                color={done ? 'success' : t.judged.length ? 'warning' : 'default'}
                label={done ? 'داوری‌شده' : 'داوری‌نشده'}
              />
            </ListItemButton>
          );
        })}
      </Paper>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="flex-end">
        {onShowcase && (
          <Button variant="outlined" onClick={onShowcase}>
            نتایج و مقایسهٔ مدل‌ها
          </Button>
        )}
        {detail.revealed ? (
          <Button variant="contained" onClick={onResults}>
            نمایش نتایج
          </Button>
        ) : (
          <Button variant="contained" onClick={onFinish} disabled={!detail.complete}>
            ارسال برای ارزیابی
          </Button>
        )}
      </Stack>
      {!detail.revealed && !detail.complete && (
        <Typography variant="caption" color="text.secondary">
          بعد از داوری همهٔ نمونه‌ها می‌توانید پرونده را برای ارزیابی بفرستید.
        </Typography>
      )}
    </Stack>
  );
}
