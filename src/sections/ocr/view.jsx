'use client';

import { toast } from 'sonner';
import { useRef, useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import * as ocrApi from 'src/lib/toolkit/ocr';
import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';
import { MarkdownRenderer } from 'src/components/markdown/markdown-renderer';
import { isFreeFallback, FreeFallbackBanner } from 'src/components/free-fallback-banner';

// ----------------------------------------------------------------------

export function OcrView() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | uploading | processing | done | error
  const [result, setResult] = useState('');
  const [taskUid, setTaskUid] = useState(null);
  const [graceTier, setGraceTier] = useState(false);
  const [error, setError] = useState(null);

  const onPick = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setResult('');
      setError(null);
      setStatus('idle');
      setTaskUid(null);
      setGraceTier(false);
    }
  };

  const run = async () => {
    if (!file) return;

    setStatus('uploading');
    setError(null);
    try {
      const task = await ocrApi.createOcrFromUpload(file);
      setTaskUid(task.uid);
      setStatus('processing');
      const done = await ocrApi.waitForOcr(task.uid);
      if (String(done.task_status).toLowerCase() === 'error') {
        throw new Error(done.task_report || 'OCR failed');
      }
      let text = done.result || '';
      if (!text) {
        try {
          text = await ocrApi.getOcrResultText(task.uid);
        } catch {
          text = '';
        }
      }
      setResult(text || '_نتیجه‌ای برنگشت_');
      setGraceTier(isFreeFallback(done));
      setStatus('done');
      toast.success('OCR کامل شد');
    } catch (err) {
      const msg = err.friendlyMessage || err.message || 'خطا در OCR';
      setError(msg);
      setStatus('error');
      toast.error(msg);
    }
  };

  const openViewer = () => {
    if (!result) return;
    const blob = new Blob([result], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    // blob: URLs won't work on view.uln.me cross-origin — show in-page; for public URLs use viewer
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <DashboardContent maxWidth="md">
      <Typography variant="h4">Image to Text</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        تصویر یا PDF را آپلود کنید تا متن استخراج شود (toolkit OCR).
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,.pdf,application/pdf"
          hidden
          onChange={onPick}
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center">
          <Button
            variant="outlined"
            startIcon={<Iconify icon="solar:upload-bold-duotone" />}
            onClick={() => inputRef.current?.click()}
          >
            انتخاب فایل
          </Button>
          <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }} noWrap>
            {file ? file.name : 'فایلی انتخاب نشده'}
          </Typography>
          <Button
            variant="contained"
            disabled={!file || status === 'uploading' || status === 'processing'}
            onClick={run}
            startIcon={<Iconify icon="solar:magic-stick-bold-duotone" />}
          >
            استخراج متن
          </Button>
        </Stack>

        {(status === 'uploading' || status === 'processing') && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              {status === 'uploading'
                ? 'در حال آپلود…'
                : `در حال پردازش${taskUid ? ` (${taskUid})` : ''}…`}
            </Typography>
            <LinearProgress sx={{ mt: 1, borderRadius: 1 }} />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>

      {result && graceTier && <FreeFallbackBanner sx={{ mt: 3 }} />}

      {result && (
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, mt: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="subtitle1">نتیجه</Typography>
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="soft"
                onClick={() => navigator.clipboard.writeText(result)}
              >
                کپی
              </Button>
              <Button size="small" variant="contained" onClick={openViewer}>
                پیش‌نمایش
              </Button>
            </Stack>
          </Stack>
          <MarkdownRenderer content={result} />
        </Paper>
      )}
    </DashboardContent>
  );
}
