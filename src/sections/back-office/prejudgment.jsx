'use client';

import { useState, useEffect } from 'react';

import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { toolkitClient } from 'src/lib/http/clients';

import { withCandidateNames } from './candidate-names';

const VERDICT = {
  acceptable: 'قابل قبول',
  reject: 'مردود',
  uncertain: 'نامطمئن',
};

// The server explains in Persian why a proposal is unavailable (no page image, busy, …).
function reason(err, fallback) {
  const detail = err?.response?.data?.detail;
  return typeof detail === 'string' ? detail : fallback;
}

export function Prejudgment({ path, labels, autoGenerate = false, onProposal }) {
  const [draft, setDraft] = useState(null);
  const [note, setNote] = useState('');
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const config = { signal: controller.signal };
    if (autoGenerate) setBusy(true);
    toolkitClient
      .get(path, config)
      .then(async ({ data }) => {
        if (data || !autoGenerate || controller.signal.aborted) return data;
        const generated = await toolkitClient.post(path, null, config);
        return generated.data;
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        setDraft(data);
        setNote(data?.review?.note || '');
        onProposal?.(data?.proposal);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(reason(err, 'پیشنهاد دستیار آماده نشد.'));
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [path, autoGenerate, onProposal]);

  async function generate() {
    setBusy(true);
    setError('');
    try {
      const { data } = await toolkitClient.post(path);
      setDraft(data);
      setNote(data?.review?.note || '');
      onProposal?.(data?.proposal);
    } catch (err) {
      setError(reason(err, 'پیشنهاد دستیار آماده نشد.'));
    } finally {
      setBusy(false);
    }
  }

  async function review(decision) {
    setBusy(true);
    setError('');
    try {
      const { data } = await toolkitClient.put(`${path}/${encodeURIComponent(draft.version)}`, {
        decision,
        note: decision === 'revised' ? note : '',
      });
      setDraft((current) => ({ ...current, review: data }));
      setNote(data.note);
      setEditing(false);
    } catch (err) {
      setError(reason(err, 'بازبینی ذخیره نشد.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Typography variant="subtitle1">پیش‌داوری دستیار</Typography>
        {error && <Alert severity="error">{error}</Alert>}
        {draft ? (
          <>
            <Typography variant="body2">
              {withCandidateNames(draft.proposal.summary, labels)}
            </Typography>
            {draft.proposal.findings.map((finding) => (
              <Stack key={finding.id} spacing={0.25}>
                <Typography variant="subtitle2">
                  {labels?.get(finding.id) || 'نمونه'} · {VERDICT[finding.verdict]}
                </Typography>
                <Typography variant="body2">
                  {withCandidateNames(finding.evidence, labels)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {withCandidateNames(finding.improvement, labels)}
                </Typography>
              </Stack>
            ))}
            {draft.review && (
              <Alert severity="success">
                {draft.review.decision === 'confirmed'
                  ? 'پیشنهاد را تأیید کردید.'
                  : 'اصلاح شما ثبت شد.'}
                {draft.review.note && <Typography variant="body2">{draft.review.note}</Typography>}
              </Alert>
            )}
            <Stack direction="row" gap={1} flexWrap="wrap">
              <Button size="small" disabled={busy || editing} onClick={() => review('confirmed')}>
                تأیید پیش‌داوری
              </Button>
              <Button size="small" disabled={busy} onClick={() => setEditing(!editing)}>
                {editing ? 'انصراف از اصلاح' : 'اصلاح یا تکمیل'}
              </Button>
            </Stack>
            {editing && (
              <>
                <TextField
                  label="اصلاح یا شاهد تکمیلی"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  multiline
                  minRows={2}
                  slotProps={{ htmlInput: { maxLength: 4000 } }}
                />
                <Button
                  size="small"
                  variant="contained"
                  disabled={busy || !note.trim()}
                  onClick={() => review('revised')}
                >
                  ذخیرهٔ اصلاح
                </Button>
              </>
            )}
          </>
        ) : (
          <Button size="small" onClick={generate} disabled={busy}>
            {busy ? 'در حال آماده‌کردن پیش‌داوری…' : 'دریافت پیش‌داوری دستیار'}
          </Button>
        )}
      </Stack>
    </Paper>
  );
}
