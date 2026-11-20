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
import { monoLtr } from '../components';
import { Prejudgment } from '../prejudgment';
import { isDone, NOTE_MAX, nextScore } from './logic';

// ----------------------------------------------------------------------

const SCALES = [
  { field: 'naturalness', label: 'طبیعی بودن', low: 'کاملاً رباتی', high: 'مثل گوینده واقعی' },
  { field: 'intelligibility', label: 'واضح بودن', low: 'نامفهوم', high: 'کاملاً واضح' },
];

/** Fetch the mp3 once the card is near the screen; keep it as an object URL. */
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

export function SampleCard({ runId, sample, rating, onChange, onNoteChange, onNoteFlush }) {
  const rootRef = useRef(null);
  const { url, status, retry } = useLazyAudio(runId, sample.sample_id, rootRef);
  const done = isDone(rating);
  const [showPrejudgment, setShowPrejudgment] = useState(false);

  return (
    <Paper
      ref={rootRef}
      id={`sample-${sample.sample_id}`}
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
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
          <Typography variant="subtitle2" sx={monoLtr}>
            {sample.sample_id}
          </Typography>
          {done && <Chip size="small" color="success" variant="soft" label="هر دو نمره ثبت شد" />}
        </Stack>

        <Box sx={{ minHeight: 54 }}>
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
            <audio controls preload="metadata" src={url} style={{ width: '100%' }} />
          ) : (
            <Typography variant="body2" color="text.secondary">
              در حال بارگذاری صدا…
            </Typography>
          )}
        </Box>

        <Typography variant="body1">{sample.text}</Typography>
        {showPrejudgment ? (
          <Prejudgment
            path={`/backoffice/listening/${encodeURIComponent(runId)}/prejudgment/${encodeURIComponent(sample.sample_id)}`}
            autoGenerate
          />
        ) : (
          <Button size="small" onClick={() => setShowPrejudgment(true)}>
            دریافت پیش‌داوری دستیار
          </Button>
        )}

        {SCALES.map(({ field, label, low, high }) => (
          <Stack key={field} spacing={0.5}>
            <Typography variant="caption" color="text.secondary">
              {label}
            </Typography>
            <ToggleButtonGroup
              exclusive
              fullWidth
              size="small"
              color="primary"
              aria-label={label}
              value={rating[field]}
              onChange={(_, picked) =>
                onChange(sample.sample_id, { [field]: nextScore(rating[field], picked) })
              }
            >
              {[1, 2, 3, 4, 5].map((score) => (
                <ToggleButton
                  key={score}
                  value={score}
                  id={`b-${sample.sample_id}-${field}-${score}`}
                  aria-label={`${label} ${score}`}
                >
                  {fmtNumber(score, 0)}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="caption" color="text.secondary">
                ۱ {low}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                ۵ {high}
              </Typography>
            </Stack>
          </Stack>
        ))}

        <TextField
          size="small"
          fullWidth
          value={rating.note}
          onChange={(event) => onNoteChange(sample.sample_id, event.target.value)}
          onBlur={() => onNoteFlush(sample.sample_id)}
          placeholder="یادداشت (اختیاری): تلفظ عدد، تاریخ، نام یا واژهٔ انگلیسی غلط"
          slotProps={{ htmlInput: { maxLength: NOTE_MAX, 'aria-label': 'یادداشت' } }}
        />
      </Stack>
    </Paper>
  );
}
