'use client';

import { toast } from 'sonner';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ListItemButton from '@mui/material/ListItemButton';
import CircularProgress from '@mui/material/CircularProgress';

import { useRouter, useSearchParams } from 'src/routes/hooks';

import * as transcribeApi from 'src/lib/toolkit/transcribe';

import { Iconify } from 'src/components/iconify';

import {
  previewText,
  formatDuration,
  sessionFilename,
  formatSessionDate,
} from './realtime-sessions';

// ----------------------------------------------------------------------

const PAGE_SIZE = 20;

function SessionDetail({ session }) {
  const downloadText = () => {
    const blob = new Blob(['﻿', session.text], { type: 'text/plain;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href;
    a.download = sessionFilename(session, 'txt');
    a.click();
    URL.revokeObjectURL(href);
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(session.text);
      toast.success('متن کپی شد');
    } catch {
      toast.error('کپی انجام نشد');
    }
  };

  const duration = formatDuration(session.duration_seconds);

  return (
    <Paper
      variant="outlined"
      sx={{ p: 3, borderRadius: 2 }}
      component="section"
      aria-labelledby="rt-session-title"
    >
      <Typography id="rt-session-title" variant="h6" tabIndex={-1}>
        {formatSessionDate(session.created_at) || 'جلسه زنده'}
      </Typography>
      {duration && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          مدت: {duration}
        </Typography>
      )}

      {session.audio_url ? (
        <Box sx={{ mt: 2 }}>
          {/* eslint-disable-next-line jsx-a11y/media-has-caption -- the transcript below is the text alternative */}
          <audio
            controls
            preload="metadata"
            src={session.audio_url}
            dir="ltr"
            aria-label="صدای ضبط‌شده جلسه"
            style={{ width: '100%' }}
          />
        </Box>
      ) : (
        <Alert severity="info" sx={{ mt: 2 }}>
          صدای این جلسه ذخیره نشده است.
        </Alert>
      )}

      <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap', rowGap: 1 }}>
        {session.audio_url && (
          <Button
            size="small"
            variant="soft"
            component="a"
            href={session.audio_url}
            download={sessionFilename(session, 'ogg')}
            startIcon={<Iconify icon="solar:download-bold" />}
          >
            دانلود صدا
          </Button>
        )}
        <Button
          size="small"
          variant="soft"
          onClick={downloadText}
          disabled={!session.text}
          startIcon={<Iconify icon="solar:download-bold" />}
        >
          دانلود متن
        </Button>
        <Button size="small" variant="soft" onClick={copyText} disabled={!session.text}>
          کپی متن
        </Button>
      </Stack>

      <Typography
        variant="body1"
        dir="auto"
        sx={{ mt: 2, whiteSpace: 'pre-wrap', lineHeight: 2 }}
      >
        {session.text || 'متنی برای این جلسه ثبت نشده است.'}
      </Typography>
    </Paper>
  );
}

export function RealtimeSessionsSection() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const taskUid = searchParams.get('task');

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(null);

  const [selected, setSelected] = useState(null);
  const [selectedError, setSelectedError] = useState(null);

  const loadMore = useCallback(async (offset) => {
    setLoading(true);
    setListError(null);
    try {
      const page = await transcribeApi.listRealtimeSessions({ offset, limit: PAGE_SIZE });
      setItems((prev) => (offset === 0 ? page.items : [...prev, ...page.items]));
      setTotal(page.total);
    } catch (err) {
      setListError(err.friendlyMessage || err.message || 'بارگذاری جلسه‌ها انجام نشد');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMore(0);
  }, [loadMore]);

  useEffect(() => {
    setSelected(null);
    setSelectedError(null);
    if (!taskUid) return undefined;
    let cancelled = false;
    transcribeApi
      .getRealtimeSession(taskUid)
      .then((session) => {
        if (!cancelled) setSelected(session);
      })
      .catch((err) => {
        if (cancelled) return;
        setSelectedError(
          err.response?.status === 404
            ? 'این جلسه پیدا نشد یا متعلق به حساب شما نیست.'
            : err.friendlyMessage || err.message || 'بارگذاری جلسه انجام نشد'
        );
      });
    return () => {
      cancelled = true;
    };
  }, [taskUid]);

  useEffect(() => {
    if (selected) document.getElementById('rt-session-title')?.focus();
  }, [selected]);

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h5" component="h2">
        جلسه‌های زنده افزونه
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
        رونویسی‌ها و صدای جلسه‌هایی که با افزونه کروم میرزا ضبط کرده‌اید.
      </Typography>

      {selectedError && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {selectedError}
        </Alert>
      )}
      {selected && (
        <Box sx={{ mb: 3 }}>
          <SessionDetail session={selected} />
        </Box>
      )}

      {listError && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => loadMore(0)}>
              تلاش دوباره
            </Button>
          }
        >
          {listError}
        </Alert>
      )}

      {!loading && !listError && items.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          هنوز جلسه‌ای ضبط نشده است. با افزونه کروم میرزا یک جلسه را زنده رونویسی کنید تا اینجا
          ظاهر شود.
        </Typography>
      )}

      {items.length > 0 && (
        <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {items.map((item) => (
              <Box component="li" key={item.uid} sx={{ '&:not(:last-of-type)': { borderBlockEnd: 1, borderColor: 'divider' } }}>
                <ListItemButton
                  selected={item.uid === taskUid}
                  aria-current={item.uid === taskUid ? 'true' : undefined}
                  onClick={() => router.replace(`?task=${encodeURIComponent(item.uid)}`)}
                  sx={{ display: 'block', py: 1.5 }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Typography variant="subtitle2">
                      {formatSessionDate(item.created_at) || 'جلسه زنده'}
                    </Typography>
                    {formatDuration(item.duration_seconds) && (
                      <Typography variant="caption" color="text.secondary">
                        {formatDuration(item.duration_seconds)}
                      </Typography>
                    )}
                    {item.audio_url && (
                      <Iconify
                        icon="solar:microphone-bold-duotone"
                        width={16}
                        aria-label="صدا موجود است"
                      />
                    )}
                  </Stack>
                  <Typography variant="body2" color="text.secondary" dir="auto" sx={{ mt: 0.5 }}>
                    {previewText(item.text) || 'بدون متن'}
                  </Typography>
                </ListItemButton>
              </Box>
            ))}
          </Box>
        </Paper>
      )}

      <Stack alignItems="center" sx={{ mt: 2 }}>
        {loading && <CircularProgress size={24} aria-label="در حال بارگذاری" />}
        {!loading && items.length < total && (
          <Button variant="outlined" onClick={() => loadMore(items.length)}>
            نمایش بیشتر
          </Button>
        )}
      </Stack>
    </Box>
  );
}
