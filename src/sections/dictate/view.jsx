'use client';

import { toast } from 'sonner';
import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Autocomplete from '@mui/material/Autocomplete';
import LinearProgress from '@mui/material/LinearProgress';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  getVocabulary,
  saveVocabulary,
  cleanupDictation,
  openDictationSocket,
  sendDictationFeedback,
} from 'src/lib/toolkit/dictate';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

// idle → connecting → recording → finishing → cleaning → done | error
const BUSY = new Set(['connecting', 'finishing', 'cleaning']);
const MIME = 'audio/webm;codecs=opus';
const CHUNK_MS = 250;

function isTypingTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable;
}

export function DictateView() {
  const [status, setStatus] = useState('idle');
  const [finalText, setFinalText] = useState('');
  const [partial, setPartial] = useState('');
  const [cleaned, setCleaned] = useState(null);
  const [error, setError] = useState(null);
  const [rated, setRated] = useState(null);
  const [note, setNote] = useState('');
  const [terms, setTerms] = useState([]);

  const sessionRef = useRef(null);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const finalRef = useRef('');
  const statusRef = useRef('idle');

  const go = (next) => {
    statusRef.current = next;
    setStatus(next);
  };

  useEffect(() => {
    getVocabulary()
      .then(setTerms)
      .catch(() => {});
  }, []);

  const releaseMic = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    recorderRef.current = null;
  };

  const fail = useCallback((msg) => {
    releaseMic();
    sessionRef.current?.close();
    sessionRef.current = null;
    setError(msg);
    go('error');
  }, []);

  const runCleanup = useCallback(
    async (taskUid) => {
      const raw = finalRef.current.trim();
      if (!raw) {
        setError('صدایی شنیده نشد. دوباره امتحان کنید.');
        go('error');
        return;
      }
      go('cleaning');
      try {
        const res = await cleanupDictation(raw, taskUid);
        setCleaned(res);
        go('done');
      } catch (err) {
        fail(err.friendlyMessage || err.message || 'پاک‌نویس انجام نشد');
      }
    },
    [fail]
  );

  const start = useCallback(async () => {
    if (
      statusRef.current !== 'idle' &&
      statusRef.current !== 'done' &&
      statusRef.current !== 'error'
    )
      return;
    if (typeof window === 'undefined' || !window.MediaRecorder) {
      fail('این مرورگر ضبط صدا را پشتیبانی نمی‌کند.');
      return;
    }

    setError(null);
    setCleaned(null);
    setRated(null);
    setNote('');
    setPartial('');
    setFinalText('');
    finalRef.current = '';
    go('connecting');

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      fail('دسترسی به میکروفون داده نشد.');
      return;
    }
    streamRef.current = stream;

    const session = openDictationSocket({
      onPartial: setPartial,
      onFinal: (text) => {
        finalRef.current += text;
        setFinalText(finalRef.current);
        setPartial('');
      },
      onFinished: (msg) => {
        sessionRef.current = null;
        setPartial('');
        runCleanup(msg.task_uid);
      },
      onError: (err) => {
        if (err.code === 'retry') fail('نشست تمدید شد؛ دوباره دکمه را نگه دارید.');
        else if (err.code === 'unauthorized') fail('لطفاً دوباره وارد شوید.');
        else fail(err.message);
      },
    });
    sessionRef.current = session;

    try {
      await session.ready;
    } catch (err) {
      if (!err.code) fail('اتصال به سرور برقرار نشد.');
      return;
    }
    if (statusRef.current === 'error') return;

    const mimeType = MediaRecorder.isTypeSupported(MIME) ? MIME : undefined;
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    recorder.addEventListener('dataavailable', async (e) => {
      if (e.data.size > 0) session.sendAudio(await e.data.arrayBuffer());
    });
    recorder.addEventListener('stop', () => {
      // Let the last dataavailable flush before signalling end.
      setTimeout(() => session.end(), 50);
    });
    recorderRef.current = recorder;
    recorder.start(CHUNK_MS);

    // Released while still connecting → stop right away.
    if (statusRef.current === 'connecting-release') {
      go('finishing');
      recorder.stop();
      releaseMic();
      return;
    }
    go('recording');
  }, [fail, runCleanup]);

  const stop = useCallback(() => {
    if (statusRef.current === 'connecting') {
      statusRef.current = 'connecting-release';
      return;
    }
    if (statusRef.current !== 'recording') return;
    go('finishing');
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    releaseMic();
  }, []);

  // Hold Space to talk (unless typing in a field).
  useEffect(() => {
    const down = (e) => {
      if (e.code !== 'Space' || e.repeat || isTypingTarget(e.target)) return;
      e.preventDefault();
      start();
    };
    const up = (e) => {
      if (e.code !== 'Space' || isTypingTarget(e.target)) return;
      e.preventDefault();
      stop();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [start, stop]);

  useEffect(
    () => () => {
      releaseMic();
      sessionRef.current?.close();
    },
    []
  );

  const copy = async () => {
    await navigator.clipboard.writeText(cleaned.text);
    toast.success('کپی شد');
  };

  const rate = async (rating) => {
    try {
      await sendDictationFeedback(cleaned.uid, rating, note);
      setRated(rating);
      toast.success('ممنون از بازخوردتان');
    } catch (err) {
      toast.error(err.friendlyMessage || err.message || 'ثبت بازخورد انجام نشد');
    }
  };

  const onTermsChange = async (_e, value) => {
    const previous = terms;
    setTerms(value);
    try {
      setTerms(await saveVocabulary(value));
    } catch (err) {
      setTerms(previous);
      toast.error(err.friendlyMessage || err.message || 'ذخیره‌ی واژه‌ها انجام نشد');
    }
  };

  const recording = status === 'recording';
  const busy = BUSY.has(status);
  const live = `${finalText}${partial}`;

  const statusLabel = {
    connecting: 'در حال اتصال…',
    recording: 'در حال شنیدن… رها کنید تا تمام شود',
    finishing: 'در حال تکمیل رونویسی…',
    cleaning: 'در حال پاک‌نویس…',
  }[status];

  return (
    <DashboardContent maxWidth="md">
      <Stack direction="row" alignItems="center" spacing={1}>
        <Typography variant="h4">دیکته</Typography>
        <Chip label="آزمایشی" size="small" color="info" variant="soft" />
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        دکمه را نگه دارید (یا کلید Space) و حرف بزنید. با رها کردن، متن تمیز و آماده‌ی کپی می‌شود.
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, textAlign: 'center' }}>
        <Button
          size="large"
          variant={recording ? 'contained' : 'outlined'}
          color={recording ? 'error' : 'primary'}
          disabled={busy && status !== 'connecting'}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            start();
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
              e.preventDefault();
              if (recording) stop();
              else start();
            }
          }}
          aria-pressed={recording}
          aria-label={recording ? 'پایان ضبط' : 'شروع ضبط؛ نگه دارید و حرف بزنید'}
          startIcon={<Iconify icon="solar:microphone-bold-duotone" width={28} />}
          sx={{ minWidth: 240, py: 2, touchAction: 'none', userSelect: 'none' }}
        >
          {recording ? 'در حال ضبط…' : 'نگه دارید و حرف بزنید'}
        </Button>

        <Box aria-live="polite" sx={{ minHeight: 28, mt: 2 }}>
          {statusLabel && (
            <>
              <Typography variant="caption" color="text.secondary">
                {statusLabel}
              </Typography>
              {busy && <LinearProgress sx={{ mt: 1, borderRadius: 1 }} />}
            </>
          )}
        </Box>

        {error && (
          <Alert severity="error" sx={{ mt: 2, textAlign: 'start' }}>
            {error}
          </Alert>
        )}
      </Paper>

      {(live || cleaned) && (
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mt: 3 }}>
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, flex: 1 }}>
            <Typography variant="overline" color="text.secondary">
              متن خام
            </Typography>
            <Typography variant="body1" sx={{ mt: 1, whiteSpace: 'pre-wrap' }}>
              {finalText}
              <Box component="span" sx={{ color: 'text.disabled' }}>
                {partial}
              </Box>
            </Typography>
          </Paper>

          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, flex: 1 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="overline" color="text.secondary">
                متن تمیز
              </Typography>
              {cleaned && (
                <Button
                  size="small"
                  variant="soft"
                  onClick={copy}
                  startIcon={<Iconify icon="solar:copy-bold" />}
                >
                  کپی
                </Button>
              )}
            </Stack>
            <Typography variant="body1" sx={{ mt: 1, whiteSpace: 'pre-wrap' }}>
              {cleaned?.text || (status === 'cleaning' ? '…' : '')}
            </Typography>
          </Paper>
        </Stack>
      )}

      {cleaned && (
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, mt: 2 }}>
          <Typography variant="subtitle2">نتیجه چطور بود؟</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 1.5 }}>
            <TextField
              size="small"
              fullWidth
              placeholder="یادداشت اختیاری: چه چیزی درست یا غلط بود؟"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={Boolean(rated)}
              inputProps={{ maxLength: 1000 }}
            />
            <Stack direction="row" spacing={1}>
              <Button
                variant={rated === 'good' ? 'contained' : 'outlined'}
                color="success"
                disabled={Boolean(rated)}
                onClick={() => rate('good')}
                startIcon={<Iconify icon="solar:like-bold" />}
              >
                خوب بود
              </Button>
              <Button
                variant={rated === 'bad' ? 'contained' : 'outlined'}
                color="error"
                disabled={Boolean(rated)}
                onClick={() => rate('bad')}
                startIcon={<Iconify icon="solar:dislike-bold" />}
              >
                بد بود
              </Button>
            </Stack>
          </Stack>
        </Paper>
      )}

      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, mt: 3 }}>
        <Typography variant="subtitle2">واژه‌های شخصی</Typography>
        <Typography variant="caption" color="text.secondary">
          نام‌ها، برندها و اصطلاحاتی که باید دقیق نوشته شوند. هر واژه را بنویسید و Enter بزنید.
        </Typography>
        <Autocomplete
          multiple
          freeSolo
          options={[]}
          value={terms}
          onChange={onTermsChange}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => {
              const { key, ...tagProps } = getTagProps({ index });
              return <Chip key={key} size="small" label={option} {...tagProps} />;
            })
          }
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              placeholder="مثلاً: میرزا، Soniox"
              sx={{ mt: 1.5 }}
            />
          )}
        />
      </Paper>
    </DashboardContent>
  );
}
