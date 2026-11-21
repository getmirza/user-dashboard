'use client';

import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { getListeningAudio } from 'src/lib/toolkit/backoffice-listening';

import { fmtNumber } from '../format';
import { Prejudgment } from '../prejudgment';
import { isDone, NOTE_MAX, VERDICTS, groupDone } from './logic';

// ----------------------------------------------------------------------

/** Fetch the mp3 once the row is near the screen; keep it as an object URL. */
function useLazyAudio(runId, sampleId, ref) {
  const [state, setState] = useState({ url: null, status: 'idle' });
  const started = useRef(false);

  const load = useCallback(() => {
    started.current = true;
    setState((prev) => ({ ...prev, status: 'loading' }));
    getListeningAudio(runId, sampleId)
      .then((blob) => setState({ url: URL.createObjectURL(blob), status: 'ready' }))
      .catch(() => setState({ url: null, status: 'error' }));
  }, [runId, sampleId]);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      load();
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !started.current) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [load, ref]);

  useEffect(
    () => () => {
      if (state.url) URL.revokeObjectURL(state.url);
    },
    [state.url]
  );

  return { ...state, retry: load };
}

function VersionRow({
  runId,
  sample,
  label,
  rating,
  onVerdict,
  onBest,
  onNoteChange,
  onNoteFlush,
}) {
  const rootRef = useRef(null);
  const { url, status, retry } = useLazyAudio(runId, sample.sample_id, rootRef);
  const [showNote, setShowNote] = useState(Boolean(rating.note));
  const [showPrejudgment, setShowPrejudgment] = useState(false);
  const oldScores = rating.naturalness || rating.intelligibility;

  return (
    <Paper
      ref={rootRef}
      variant="outlined"
      sx={{
        p: 1.5,
        borderRadius: 1.5,
        borderColor: rating.best ? 'primary.main' : 'divider',
        borderWidth: rating.best ? 2 : 1,
      }}
    >
      <Stack spacing={1}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ xs: 'stretch', md: 'center' }}
          gap={1.5}
        >
          <Typography variant="subtitle2" sx={{ minWidth: 64 }}>
            {label}
          </Typography>
          <Box sx={{ flex: 1, minWidth: 0, minHeight: 40, display: 'flex', alignItems: 'center' }}>
            {status === 'error' ? (
              <Stack direction="row" alignItems="center" gap={1}>
                <Typography variant="body2" color="error">
                  صدا بارگذاری نشد.
                </Typography>
                <Button size="small" onClick={retry}>
                  تلاش دوباره
                </Button>
              </Stack>
            ) : url ? (
              <audio
                controls
                preload="metadata"
                src={url}
                style={{ width: '100%', height: 36 }}
                aria-label={`صدای ${label}`}
              />
            ) : (
              <Typography variant="body2" color="text.secondary">
                در حال بارگذاری صدا…
              </Typography>
            )}
          </Box>
          <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
            <ToggleButtonGroup
              exclusive
              size="small"
              value={rating.verdict}
              aria-label={`داوری ${label}`}
              onChange={(_, picked) => onVerdict(picked ?? rating.verdict)}
            >
              {VERDICTS.map((v) => (
                <ToggleButton
                  key={v.value}
                  value={v.value}
                  color={v.color}
                  aria-label={`${label} ${v.label}`}
                  sx={{ px: 1.5 }}
                >
                  {v.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <ToggleButton
              size="small"
              value="best"
              color="primary"
              selected={rating.best}
              aria-label={`${label} بهترین`}
              onChange={onBest}
              sx={{ px: 1.5 }}
            >
              ★ بهترین
            </ToggleButton>
          </Stack>
        </Stack>

        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
          {!showNote && (
            <Button size="small" color="inherit" onClick={() => setShowNote(true)}>
              یادداشت
            </Button>
          )}
          {!showPrejudgment && (
            <Button size="small" color="inherit" onClick={() => setShowPrejudgment(true)}>
              پیش‌داوری دستیار
            </Button>
          )}
          {oldScores ? (
            <Typography variant="caption" color="text.secondary">
              نمرهٔ قبلی شما: طبیعی بودن {fmtNumber(rating.naturalness, 0)} · واضح بودن{' '}
              {fmtNumber(rating.intelligibility, 0)}
            </Typography>
          ) : null}
        </Stack>

        {showNote && (
          <TextField
            size="small"
            fullWidth
            autoFocus={!rating.note}
            value={rating.note}
            onChange={(event) => onNoteChange(sample.sample_id, event.target.value)}
            onBlur={() => onNoteFlush(sample.sample_id)}
            placeholder="یادداشت (اختیاری): تلفظ عدد، تاریخ، نام یا واژهٔ انگلیسی غلط"
            slotProps={{ htmlInput: { maxLength: NOTE_MAX, 'aria-label': `یادداشت ${label}` } }}
          />
        )}
        {showPrejudgment && (
          <Prejudgment
            path={`/backoffice/listening/${encodeURIComponent(runId)}/prejudgment/${encodeURIComponent(sample.sample_id)}`}
            autoGenerate
          />
        )}
      </Stack>
    </Paper>
  );
}

export function SentenceCard({
  runId,
  index,
  total,
  group,
  ratings,
  onVerdict,
  onBest,
  onRejectAll,
  onNoteChange,
  onNoteFlush,
}) {
  const done = groupDone(group, ratings);
  const rated = group.samples.filter((s) => isDone(ratings[s.sample_id])).length;
  const allRejected = group.samples.every((s) => ratings[s.sample_id]?.verdict === 'reject');

  return (
    <Paper
      id={`sentence-${index}`}
      variant="outlined"
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: 2,
        minWidth: 0,
        scrollMarginTop: 160,
        borderColor: done ? 'success.main' : 'divider',
      }}
    >
      <Stack spacing={1.5}>
        <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
          <Typography variant="caption" color="text.secondary">
            {`جملهٔ ${fmtNumber(index + 1, 0)} از ${fmtNumber(total, 0)}`}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {`${fmtNumber(rated, 0)} از ${fmtNumber(group.samples.length, 0)} نسخه داوری شده`}
          </Typography>
          <Box sx={{ flex: 1 }} />
          {done && <Chip size="small" color="success" variant="soft" label="کامل" />}
        </Stack>
        <Typography variant="h6" component="p" dir="auto">
          {group.text}
        </Typography>

        {group.samples.map((sample, i) => (
          <VersionRow
            key={sample.sample_id}
            runId={runId}
            sample={sample}
            label={`نسخهٔ ${fmtNumber(i + 1, 0)}`}
            rating={ratings[sample.sample_id]}
            onVerdict={(picked) => onVerdict(sample.sample_id, picked)}
            onBest={() => onBest(group, sample.sample_id)}
            onNoteChange={onNoteChange}
            onNoteFlush={onNoteFlush}
          />
        ))}

        <Stack direction="row" justifyContent="flex-end">
          <Button
            color="error"
            variant={allRejected ? 'contained' : 'outlined'}
            onClick={() => onRejectAll(group)}
          >
            همه مردودند
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
