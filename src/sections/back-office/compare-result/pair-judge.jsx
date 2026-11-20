'use client';

import { toast } from 'sonner';
import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Rating from '@mui/material/Rating';
import Divider from '@mui/material/Divider';
import Accordion from '@mui/material/Accordion';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { saveJudgment } from 'src/lib/toolkit/gist-judge';

import { Iconify } from 'src/components/iconify';
import { MarkdownRenderer } from 'src/components/markdown';

import { TextDiff } from './text-diff';
import { PageImages } from './page-images';
import { LayoutCompare } from './layout-compare';
import {
  kindOf,
  VERDICTS,
  faNumber,
  verdictHint,
  scoreAxesFor,
  dimensionsFor,
  reasonLabelFor,
  verdictQuestion,
} from './labels';

// ----------------------------------------------------------------------

const EMPTY_SCORES = { A: {}, B: {} };

function fromJudgment(j) {
  return {
    verdict: j?.verdict || null,
    dimension: j?.dimension || null,
    reason: j?.reason || '',
    scores: j?.scores ? { A: { ...j.scores.A }, B: { ...j.scores.B } } : EMPTY_SCORES,
  };
}

const OCR_TEXT_MAX_HEIGHT = 520;

// OCR candidate: the extracted text, for checking words and numbers. The rebuilt
// page picture is above, next to the original (LayoutCompare); it falls back
// here only when the original page has no picture.
// Raw HTML in the text is not rendered: it is untrusted engine output.
function OcrCandidateBody({ text, images, showImages }) {
  const hasText = Boolean(text?.trim());
  return (
    <Stack spacing={1.5}>
      {showImages && <PageImages images={images} label="نسخهٔ بازسازی‌شده" />}
      <Typography variant="subtitle2" color="text.secondary">
        متن استخراج‌شده (برای سنجش دقت کلمه‌ها و عددها)
      </Typography>
      {hasText ? (
        <Box
          dir="auto"
          sx={{
            p: 1.5,
            bgcolor: 'background.neutral',
            borderRadius: 1.5,
            maxHeight: OCR_TEXT_MAX_HEIGHT,
            overflowY: 'auto',
          }}
        >
          <MarkdownRenderer content={text} allowHtml={false} sx={{ fontSize: 14 }} />
        </Box>
      ) : (
        <Typography variant="body2" color="text.disabled">
          این نسخه متنی ندارد.
        </Typography>
      )}
    </Stack>
  );
}

function CandidateBox({ side, text, images, kind, showImages }) {
  const isOcr = kind === 'ocr';
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, flex: 1, minWidth: 0 }}>
      <Typography variant="h5" sx={{ mb: 1 }} dir="ltr" align="left">
        {side}
      </Typography>
      {isOcr ? (
        <OcrCandidateBody text={text} images={images} showImages={showImages} />
      ) : (
        <>
          <Box
            dir="auto"
            sx={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              lineHeight: 1.9,
              fontSize: 15,
              textAlign: 'start',
            }}
          >
            {text}
          </Box>
          <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 1.5 }}>
            {faNumber(text.trim().split(/\s+/).filter(Boolean).length)} کلمه
          </Typography>
        </>
      )}
    </Paper>
  );
}

function ScoreRow({ label, value, onChange }) {
  return (
    <Stack direction="row" alignItems="center" spacing={2}>
      <Typography variant="body2" sx={{ width: 120 }}>
        {label}
      </Typography>
      <Rating value={value || 0} onChange={(_, v) => onChange(v)} max={5} dir="ltr" />
    </Stack>
  );
}

/**
 * One blinded pair: A and B side by side, then the verdict form.
 * `pair` is the API payload ({pair, sid, A, B, judgment}).
 */
export function PairJudge({
  batch,
  pair,
  index,
  total,
  onSaved,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  sourceImages,
}) {
  const [form, setForm] = useState(() => fromJudgment(pair.judgment));
  const [saving, setSaving] = useState(false);
  const kind = kindOf(pair.kind);

  useEffect(() => {
    setForm(fromJudgment(pair.judgment));
  }, [pair]);

  const needsDimension = form.verdict === 'A' || form.verdict === 'B';
  const canSave = Boolean(form.verdict) && (!needsDimension || Boolean(form.dimension));

  const setScore = (side, key, value) =>
    setForm((f) => ({
      ...f,
      scores: { ...f.scores, [side]: { ...f.scores[side], [key]: value || null } },
    }));

  const save = async (thenNext) => {
    if (!canSave) {
      toast.error(needsDimension ? 'بُعد اصلی تفاوت را انتخاب کنید' : 'یک رأی انتخاب کنید');
      return;
    }
    setSaving(true);
    try {
      const saved = await saveJudgment(batch, pair.pair, {
        verdict: form.verdict,
        dimension: form.dimension || null,
        reason: form.reason,
        scores: form.scores,
      });
      toast.success('داوری ذخیره شد');
      onSaved?.(saved);
      if (thenNext && hasNext) onNext();
    } catch (err) {
      toast.error(err.friendlyMessage || err.message || 'ذخیره انجام نشد');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Typography variant="subtitle1" sx={{ flex: 1 }}>
          جفت {faNumber(index + 1)} از {faNumber(total)}
          {pair.judgment && (
            <Typography component="span" variant="body2" color="success.main" sx={{ mx: 1 }}>
              · داوری‌شده
            </Typography>
          )}
        </Typography>
        <Button size="small" color="inherit" disabled={!hasPrev} onClick={onPrev}>
          قبلی
        </Button>
        <Button size="small" color="inherit" disabled={!hasNext} onClick={onNext}>
          بعدی
        </Button>
      </Stack>

      {kind === 'ocr' && (
        <LayoutCompare
          sourceImages={sourceImages}
          aImages={pair.A_images}
          bImages={pair.B_images}
        />
      )}

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <CandidateBox
          side="A"
          text={pair.A}
          images={pair.A_images}
          kind={kind}
          showImages={!sourceImages?.length}
        />
        <CandidateBox
          side="B"
          text={pair.B}
          images={pair.B_images}
          kind={kind}
          showImages={!sourceImages?.length}
        />
      </Stack>

      {kind === 'ocr' && (
        <TextDiff left={{ label: 'A', text: pair.A }} right={{ label: 'B', text: pair.B }} />
      )}

      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              {verdictQuestion(kind)}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
              {verdictHint(kind)}
            </Typography>
            <ToggleButtonGroup
              exclusive
              color="primary"
              value={form.verdict}
              onChange={(_, v) => v && setForm((f) => ({ ...f, verdict: v }))}
              sx={{ flexWrap: 'wrap' }}
            >
              {VERDICTS.map((v) => (
                <ToggleButton key={v.value} value={v.value} sx={{ px: 2 }}>
                  {v.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
              بُعد اصلی تفاوت {needsDimension ? '' : '(اختیاری)'}
            </Typography>
            <ToggleButtonGroup
              exclusive
              color="primary"
              value={form.dimension}
              onChange={(_, v) => setForm((f) => ({ ...f, dimension: v }))}
              sx={{ flexWrap: 'wrap' }}
            >
              {dimensionsFor(kind).map((d) => (
                <ToggleButton key={d.value} value={d.value} sx={{ px: 2 }}>
                  {d.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          <TextField
            label={reasonLabelFor(kind)}
            multiline
            minRows={2}
            value={form.reason}
            onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
          />

          <Accordion variant="outlined" disableGutters sx={{ borderRadius: 1.5 }}>
            <AccordionSummary expandIcon={<Iconify icon="eva:arrow-ios-downward-fill" />}>
              <Typography variant="subtitle2">نمره‌های اختیاری (۱ تا ۵)</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={3}
                divider={<Divider flexItem />}
              >
                {['A', 'B'].map((side) => (
                  <Stack key={side} spacing={1} sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" dir="ltr" align="left">
                      {side}
                    </Typography>
                    {scoreAxesFor(kind).map((ax) => (
                      <ScoreRow
                        key={ax.key}
                        label={ax.label}
                        value={form.scores[side]?.[ax.key]}
                        onChange={(v) => setScore(side, ax.key, v)}
                      />
                    ))}
                  </Stack>
                ))}
              </Stack>
            </AccordionDetails>
          </Accordion>

          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button variant="outlined" disabled={saving} onClick={() => save(false)}>
              ذخیره
            </Button>
            <Button variant="contained" disabled={saving} onClick={() => save(true)}>
              {hasNext ? 'ذخیره و بعدی' : 'ذخیره و پایان این متن'}
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Stack>
  );
}
