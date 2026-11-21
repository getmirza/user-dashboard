'use client';

import { toast } from 'sonner';
import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { getRanking, saveRanking } from 'src/lib/toolkit/gist-judge';

import { MarkdownRenderer } from 'src/components/markdown';

import { TextDiff } from './text-diff';
import { PageImages } from './page-images';
import { Prejudgment } from '../prejudgment';
import { shuffle, faNumber, verdictHint } from './labels';

export function RankingJudge({ batch, sid, kind, onSaved, onLegacy }) {
  const [data, setData] = useState(null);
  const [ranks, setRanks] = useState({});
  const [right, setRight] = useState('');
  const [left, setLeft] = useState('');
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(false);
  const [proposal, setProposal] = useState(null);
  const [showRejected, setShowRejected] = useState(false);

  useEffect(() => {
    let active = true;
    getRanking(batch, sid)
      .then((result) => {
        if (!active) return;
        const candidates = shuffle(result.candidates).map((c, i) => ({
          ...c,
          label: `نسخهٔ ${faNumber(i + 1)}`,
        }));
        setData({ ...result, candidates });
        setRanks(result.ranks);
        setRight(candidates[0]?.id || '');
        setLeft(candidates[1]?.id || '');
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [batch, sid, attempt]);

  if (error) {
    return (
      <Alert
        severity="error"
        action={
          <Button
            onClick={() => {
              setError(false);
              setAttempt((value) => value + 1);
            }}
          >
            تلاش دوباره
          </Button>
        }
      >
        نسخه‌های این نمونه خوانده نشدند.
      </Alert>
    );
  }

  if (!data) return <LinearProgress />;

  const { candidates } = data;
  const rejected = new Set(
    proposal?.findings
      .filter((finding) => finding.verdict === 'reject')
      .map((finding) => finding.id)
  );
  const visible = showRejected
    ? candidates
    : candidates.filter((candidate) => !rejected.has(candidate.id));
  const complete = candidates.every((c) => ranks[c.id]);
  const leftCandidate = visible.find((c) => c.id === left);
  const rightCandidate = visible.find((c) => c.id === right);

  async function save(noneAcceptable = false) {
    // With «همه مردودند» the ranks are optional: send them only when complete.
    const sent = noneAcceptable && !complete ? {} : ranks;
    setSaving(true);
    try {
      await saveRanking(batch, sid, {
        candidate_set: data.candidate_set,
        ranks: sent,
        none_acceptable: noneAcceptable,
      });
      setData((current) => ({ ...current, ranks: sent, none_acceptable: noneAcceptable }));
      onSaved();
      toast.success(
        noneAcceptable ? 'ثبت شد: هیچ نسخه‌ای قابل قبول نیست' : 'رتبه‌بندی نمونه ذخیره شد'
      );
    } catch (err) {
      toast.error(err.friendlyMessage || 'ذخیرهٔ رتبه‌بندی انجام نشد');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Stack spacing={2}>
      <Prejudgment
        path={`/backoffice/compare/batches/${encodeURIComponent(batch)}/sources/${encodeURIComponent(sid)}/prejudgment`}
        labels={new Map(candidates.map((candidate) => [candidate.id, candidate.label]))}
        autoGenerate
        onProposal={setProposal}
      />
      {data.none_acceptable && (
        <Alert severity="error">
          این نمونه را «همه مردودند» ثبت کرده‌اید. برای تغییرش، رتبه‌ها را بدهید و «ذخیرهٔ رتبه‌بندی
          نمونه» را بزنید.
        </Alert>
      )}
      {rejected.size > 0 && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={() => setShowRejected(!showRejected)}>
              {showRejected ? 'بستن موارد مردود' : 'باز کردن برای عیب‌یابی'}
            </Button>
          }
        >
          {rejected.size === candidates.length
            ? 'پیشنهاد دستیار: هیچ خروجی قابل قبول نیست.'
            : 'خروجی‌های مردود پیشنهادی از نمای اصلی کنار گذاشته شده‌اند.'}
        </Alert>
      )}
      {visible.length > 0 && (
        <>
          <Typography variant="body2">{verdictHint(kind)}</Typography>
          <Typography variant="body2">
            رتبهٔ ۱ بهترین است. به نسخه‌های هم‌ارز رتبهٔ یکسان بدهید.
          </Typography>
          <Box sx={{ overflowX: 'auto' }}>
            <Stack direction="row" spacing={2}>
              {visible.map((c) => (
                <Paper key={c.id} variant="outlined" sx={{ p: 2, flex: 1, minWidth: 245 }}>
                  <Stack spacing={1.5}>
                    <Typography variant="subtitle1">{c.label}</Typography>
                    <TextField
                      select
                      size="small"
                      label={`رتبهٔ ${c.label}`}
                      value={ranks[c.id] || ''}
                      disabled={saving}
                      onChange={(e) =>
                        setRanks((current) => ({ ...current, [c.id]: e.target.value }))
                      }
                    >
                      {candidates.map((_, i) => (
                        <MenuItem key={i} value={i + 1}>
                          {faNumber(i + 1)}
                        </MenuItem>
                      ))}
                    </TextField>
                    <PageImages images={c.images} label={c.label} maxHeight={300} />
                    <Box
                      dir="auto"
                      sx={{
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere',
                        maxHeight: 440,
                        overflowY: 'auto',
                      }}
                    >
                      {kind === 'ocr' && c.text ? (
                        <MarkdownRenderer
                          content={c.text}
                          allowHtml={false}
                          sx={{ fontSize: 14 }}
                        />
                      ) : (
                        c.text || 'این نسخه متنی ندارد.'
                      )}
                    </Box>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </Box>
          {kind === 'ocr' && visible.length > 1 && (
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    select
                    label="نسخهٔ اول"
                    size="small"
                    value={right}
                    onChange={(e) => setRight(e.target.value)}
                  >
                    {visible.map((c) => (
                      <MenuItem key={c.id} value={c.id}>
                        {c.label}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label="نسخهٔ دوم"
                    size="small"
                    value={left}
                    onChange={(e) => setLeft(e.target.value)}
                  >
                    {visible.map((c) => (
                      <MenuItem key={c.id} value={c.id}>
                        {c.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Stack>
                {leftCandidate && rightCandidate && left !== right ? (
                  <TextDiff left={rightCandidate} right={leftCandidate} />
                ) : (
                  <Typography variant="body2">دو نسخهٔ متفاوت انتخاب کنید.</Typography>
                )}
              </Stack>
            </Paper>
          )}
        </>
      )}
      {visible.length !== candidates.length && (
        <Typography variant="body2" color="text.secondary">
          برای ذخیرهٔ رتبه‌بندی، موارد مردود را هم باز کنید و به همه رتبه بدهید. اگر هیچ نسخه‌ای
          قابل قبول نیست، «همه مردودند» را بزنید.
        </Typography>
      )}
      <Stack direction="row" spacing={1} justifyContent="flex-end" flexWrap="wrap">
        {onLegacy && !Object.keys(data.ranks).length && !data.none_acceptable && (
          <Button disabled={saving} onClick={onLegacy}>
            مرور داوری جفتی
          </Button>
        )}
        <Button
          variant={data.none_acceptable ? 'contained' : 'outlined'}
          color="error"
          disabled={saving}
          onClick={() => save(true)}
        >
          همه مردودند
        </Button>
        <Button
          variant="contained"
          disabled={!complete || saving || visible.length !== candidates.length}
          onClick={() => save()}
        >
          ذخیرهٔ رتبه‌بندی نمونه
        </Button>
      </Stack>
    </Stack>
  );
}
