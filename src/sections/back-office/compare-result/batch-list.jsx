'use client';

import { toast } from 'sonner';
import { useRef, useState } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { importBatch } from 'src/lib/toolkit/gist-judge';

import { Iconify } from 'src/components/iconify';

import { faNumber, kindLabel } from './labels';

// ----------------------------------------------------------------------

function readJsonFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)));
      } catch {
        reject(new Error('فایل JSON معتبر نیست'));
      }
    };
    reader.onerror = () => reject(new Error('خواندن فایل انجام نشد'));
    reader.readAsText(file);
  });
}

export function BatchList({ batches, onOpen, onResults, onImported }) {
  const fileRef = useRef(null);
  const [importing, setImporting] = useState(false);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImporting(true);
    try {
      const bundle = await readJsonFile(file);
      let result;
      try {
        result = await importBatch(bundle);
      } catch (err) {
        if (err?.response?.status !== 409) throw err;
        const ok = window.confirm(
          `دستهٔ «${bundle.batch}» قبلاً وارد شده است. متن‌ها و جفت‌ها جایگزین شوند؟ (داوری‌های ثبت‌شده می‌مانند)`
        );
        if (!ok) return;
        result = await importBatch(bundle, { replace: true });
      }
      toast.success(
        `دستهٔ ${result.batch} وارد شد: ${faNumber(result.n_sources)} متن و ${faNumber(result.n_pairs)} جفت`
      );
      onImported?.();
    } catch (err) {
      toast.error(err.friendlyMessage || err.message || 'ورود دسته انجام نشد');
    } finally {
      setImporting(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
      >
        <Typography variant="h6">دسته‌ها</Typography>
        <Button
          variant="outlined"
          size="small"
          disabled={importing}
          onClick={() => fileRef.current?.click()}
          startIcon={<Iconify icon="solar:import-bold" />}
        >
          ورود دسته از فایل (bundle.json)
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={handleFile}
        />
      </Stack>

      {importing && <LinearProgress />}

      {batches.length === 0 && (
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
          <Typography color="text.secondary">
            هنوز دسته‌ای وارد نشده است. فایل bundle.json را وارد کنید: برای لب مطلب خروجی
            export_batch.py در پوشهٔ lab، برای OCR خروجی export_judge_batch.py.
          </Typography>
        </Paper>
      )}

      {batches.map((b) => {
        const pct = b.n_pairs ? Math.round((100 * b.judged) / b.n_pairs) : 0;
        return (
          <Paper key={b.batch} variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ sm: 'center' }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  <Typography variant="subtitle1">{b.batch}</Typography>
                  {b.kind === 'ocr' && (
                    <Chip size="small" variant="outlined" label={kindLabel(b.kind)} />
                  )}
                  {b.revealed && <Chip size="small" color="warning" label="نام سیستم‌ها باز شده" />}
                  {b.complete && !b.revealed && <Chip size="small" color="success" label="کامل" />}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {faNumber(b.n_texts)} متن · {faNumber(b.n_pairs)} جفت · داوری‌شده{' '}
                  {faNumber(b.judged)} از {faNumber(b.n_pairs)}
                  {b.created ? ` · ساخت ${b.created}` : ''}
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={pct}
                  sx={{ mt: 1.5, height: 6, borderRadius: 3 }}
                  aria-label="پیشرفت داوری"
                />
              </Box>
              <Stack direction="row" spacing={1}>
                <Button variant="contained" onClick={() => onOpen(b.batch)}>
                  {b.judged === 0 ? 'شروع داوری' : b.complete ? 'مرور داوری‌ها' : 'ادامهٔ داوری'}
                </Button>
                <Button
                  variant="outlined"
                  color={b.revealed || b.complete ? 'primary' : 'inherit'}
                  onClick={() => onResults(b.batch)}
                >
                  نتایج
                </Button>
              </Stack>
            </Stack>
          </Paper>
        );
      })}
    </Stack>
  );
}
