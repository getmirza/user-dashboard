'use client';

import NextLink from 'next/link';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';

import {
  exportListening,
  getListeningRun,
  saveListeningRating,
} from 'src/lib/toolkit/backoffice-listening';

import { toast } from 'src/components/snackbar';

import { useLoad } from '../hooks';
import { fmtNumber } from '../format';
import { SampleCard } from './sample-card';
import { BackOfficeShell } from '../shell';
import { monoLtr, ApiErrorAlert } from '../components';
import { toPayload, countDone, unratedIds, ratingsFrom, firstUnrated } from './logic';

// ----------------------------------------------------------------------

const NOTE_DELAY_MS = 600;

export function ListeningRunView({ runId }) {
  const { data, error, loading, reload } = useLoad(`listening:${runId}`, () =>
    getListeningRun(runId)
  );

  return (
    <BackOfficeShell
      title="داوری شنیداری"
      subtitle={
        <Typography component="span" sx={monoLtr}>
          {runId}
        </Typography>
      }
      actions={
        <Button
          component={NextLink}
          href={paths.backOffice.listening}
          variant="outlined"
          size="small"
        >
          بازگشت به فهرست
        </Button>
      }
    >
      <ApiErrorAlert error={error} onRetry={reload} />
      {loading && !data && <LinearProgress />}
      {data && <RunBody runId={runId} samples={data.samples} />}
    </BackOfficeShell>
  );
}

function RunBody({ runId, samples }) {
  const [ratings, setRatings] = useState(() => ratingsFrom(samples));
  const [onlyIds, setOnlyIds] = useState(null);
  const [saving, setSaving] = useState(0);
  const latest = useRef(ratings);
  const queues = useRef(new Map());
  const timers = useRef(new Map());

  useEffect(() => {
    latest.current = ratings;
  }, [ratings]);

  // One request at a time per sample, always sending the newest state.
  const persist = useCallback(
    (sampleId) => {
      const previous = queues.current.get(sampleId) || Promise.resolve();
      setSaving((n) => n + 1);
      const next = previous
        .then(() => saveListeningRating(runId, sampleId, toPayload(latest.current[sampleId])))
        .catch(() => toast.error(`ذخیرهٔ نمرهٔ ${sampleId} انجام نشد. دوباره نمره بدهید.`))
        .finally(() => setSaving((n) => n - 1));
      queues.current.set(sampleId, next);
    },
    [runId]
  );

  const update = useCallback(
    (sampleId, patch) => {
      latest.current = {
        ...latest.current,
        [sampleId]: { ...latest.current[sampleId], ...patch },
      };
      setRatings(latest.current);
      persist(sampleId);
    },
    [persist]
  );

  const changeNote = useCallback(
    (sampleId, note) => {
      latest.current = {
        ...latest.current,
        [sampleId]: { ...latest.current[sampleId], note },
      };
      setRatings(latest.current);
      clearTimeout(timers.current.get(sampleId));
      timers.current.set(
        sampleId,
        setTimeout(() => {
          timers.current.delete(sampleId);
          persist(sampleId);
        }, NOTE_DELAY_MS)
      );
    },
    [persist]
  );

  const flushNote = useCallback(
    (sampleId) => {
      if (!timers.current.has(sampleId)) return;
      clearTimeout(timers.current.get(sampleId));
      timers.current.delete(sampleId);
      persist(sampleId);
    },
    [persist]
  );

  // Leaving the page must not drop a note that is still waiting to be saved.
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer, sampleId) => {
        clearTimeout(timer);
        saveListeningRating(runId, sampleId, toPayload(latest.current[sampleId])).catch(() => {});
      });
      pending.clear();
    };
  }, [runId]);

  const done = countDone(samples, ratings);
  const visible = useMemo(
    () => (onlyIds ? samples.filter((sample) => onlyIds.has(sample.sample_id)) : samples),
    [samples, onlyIds]
  );

  const goNext = () => {
    const id = firstUnrated(samples, ratings);
    if (!id) return;
    setOnlyIds(null);
    setTimeout(
      () =>
        document
          .getElementById(`sample-${id}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      0
    );
  };

  const download = async () => {
    try {
      const text = await exportListening(runId);
      const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `listening-${runId}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('دریافت نتیجه انجام نشد. دوباره تلاش کنید.');
    }
  };

  return (
    <Stack spacing={2}>
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderRadius: 2,
          position: 'sticky',
          top: { xs: 72, md: 80 },
          zIndex: 5,
        }}
      >
        <Stack spacing={1.25}>
          <Stack direction="row" alignItems="center" gap={2}>
            <LinearProgress
              variant="determinate"
              value={samples.length ? (100 * done) / samples.length : 0}
              sx={{ flex: 1, height: 6, borderRadius: 3 }}
            />
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
              {fmtNumber(done, 0)} از {fmtNumber(samples.length, 0)} کامل
              {saving > 0 ? ' · در حال ذخیره…' : ''}
            </Typography>
          </Stack>
          <Stack direction="row" gap={1} flexWrap="wrap">
            <Button
              size="small"
              variant="outlined"
              onClick={goNext}
              disabled={done === samples.length}
            >
              برو به بعدی بی‌نمره
            </Button>
            <Button
              size="small"
              variant={onlyIds ? 'contained' : 'outlined'}
              onClick={() => setOnlyIds(onlyIds ? null : unratedIds(samples, ratings))}
            >
              فقط بی‌نمره‌ها
            </Button>
            <Button size="small" variant="contained" onClick={download}>
              دانلود نتیجه
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {visible.map((sample) => (
          <SampleCard
            key={sample.sample_id}
            runId={runId}
            sample={sample}
            rating={ratings[sample.sample_id]}
            onChange={update}
            onNoteChange={changeNote}
            onNoteFlush={flushNote}
          />
        ))}
      </Box>
    </Stack>
  );
}
