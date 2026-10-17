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

import { DashboardContent } from 'src/layouts/dashboard';
import * as transcribeApi from 'src/lib/toolkit/transcribe';

import { Iconify } from 'src/components/iconify';
import { MarkdownRenderer } from 'src/components/markdown/markdown-renderer';
import { isFreeFallback, FreeFallbackBanner } from 'src/components/free-fallback-banner';

import { RealtimeSessionsSection } from './realtime-sessions-section';

// ----------------------------------------------------------------------

function extractTranscript(task) {
  if (!task) return '';
  if (typeof task.result === 'string') return task.result;
  if (task.result?.text) return task.result.text;
  if (task.transcript) return task.transcript;
  if (Array.isArray(task.result?.chunks)) {
    return task.result.chunks
      .map((c) => c.text)
      .filter(Boolean)
      .join('\n');
  }
  return '';
}

export function VoiceView() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle');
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
      const task = await transcribeApi.createTranscribeFromUpload(file);
      setTaskUid(task.uid);
      setStatus('processing');
      const done = await transcribeApi.waitForTranscribe(task.uid);
      if (String(done.task_status).toLowerCase() === 'error') {
        throw new Error(done.task_report || 'Transcription failed');
      }
      setResult(extractTranscript(done) || '_نتیجه‌ای برنگشت_');
      setGraceTier(isFreeFallback(done));
      setStatus('done');
      toast.success('رونویسی کامل شد');
    } catch (err) {
      const msg = err.friendlyMessage || err.message || 'خطا در رونویسی';
      setError(msg);
      setStatus('error');
      toast.error(msg);
    }
  };

  return (
    <DashboardContent maxWidth="md">
      <Typography variant="h4">Voice / Transcribe</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        فایل صوتی یا ویدیو را آپلود کنید تا رونویسی شود.
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,video/*,.mp3,.wav,.m4a,.ogg,.webm,.mp4"
          hidden
          onChange={onPick}
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center">
          <Button
            variant="outlined"
            startIcon={<Iconify icon="solar:microphone-bold-duotone" />}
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
            startIcon={<Iconify icon="solar:play-bold-duotone" />}
          >
            شروع رونویسی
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
            <Typography variant="subtitle1">رونوشت</Typography>
            <Button
              size="small"
              variant="soft"
              onClick={() => navigator.clipboard.writeText(result)}
            >
              کپی
            </Button>
          </Stack>
          <MarkdownRenderer content={result} />
        </Paper>
      )}

      <RealtimeSessionsSection />
    </DashboardContent>
  );
}
