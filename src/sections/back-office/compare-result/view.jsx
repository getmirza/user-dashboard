'use client';

import { toast } from 'sonner';
import { useMemo, useState, useEffect, useCallback } from 'react';

import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';
import { useRouter, useSearchParams } from 'src/routes/hooks';

import {
  getMe,
  getPair,
  getBatch,
  getSource,
  getResults,
  listBatches,
  revealBatch,
} from 'src/lib/toolkit/gist-judge';

import { TextList } from './text-list';
import { BatchList } from './batch-list';
import { PairJudge } from './pair-judge';
import { BackOfficeShell } from '../shell';
import { ResultsView } from './results-view';
import { SourcePanel } from './source-panel';
import { kindOf, shuffle, faNumber, headingFor } from './labels';

// ----------------------------------------------------------------------
// /back-office/compare-result/summary and /back-office/compare-result/ocr: one tab
// per judging test. Each tab lists only its own batches; a batch opened under the
// wrong tab (old links) moves to the right one.
// State lives in the URL (?batch=&sid=&view=results) so a reload keeps the place.
// Pair order inside a text is shuffled once per visit; A/B come from the key.

export function CompareResultView({ kind = 'gist' }) {
  const base = kind === 'ocr' ? paths.backOffice.judgeOcr : paths.backOffice.judgeGist;
  const router = useRouter();
  const searchParams = useSearchParams();
  const batch = searchParams.get('batch') || '';
  const sid = searchParams.get('sid') || '';
  const view = searchParams.get('view') || '';

  const [me, setMe] = useState(null);
  const [batches, setBatches] = useState(null);
  const [detail, setDetail] = useState(null);
  const [results, setResults] = useState(null);
  const [resultsError, setResultsError] = useState(null);
  const [source, setSource] = useState(null);
  const [readConfirmed, setReadConfirmed] = useState(false);
  const [pairOrder, setPairOrder] = useState([]);
  const [pairIndex, setPairIndex] = useState(0);
  const [pairCache, setPairCache] = useState({});
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [busy, setBusy] = useState(false);

  const go = useCallback(
    (params) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => v && q.set(k, v));
      const qs = q.toString();
      router.push(qs ? `${base}/?${qs}` : `${base}/`);
    },
    [router, base]
  );

  const loadBatches = useCallback(async () => {
    try {
      setBatches(await listBatches());
    } catch (err) {
      toast.error(err.friendlyMessage || 'فهرست دسته‌ها خوانده نشد');
      setBatches([]);
    }
  }, []);

  const loadDetail = useCallback(async () => {
    if (!batch) {
      setDetail(null);
      return;
    }
    try {
      setDetail(await getBatch(batch));
    } catch (err) {
      toast.error(err.friendlyMessage || 'دسته خوانده نشد');
      go({});
    }
  }, [batch, go]);

  useEffect(() => {
    getMe()
      .then(setMe)
      .catch((err) => toast.error(err.friendlyMessage || 'وضعیت دسترسی خوانده نشد'));
  }, []);

  useEffect(() => {
    if (me?.allowed) loadBatches();
  }, [me, loadBatches]);

  useEffect(() => {
    if (me?.allowed) loadDetail();
  }, [me, loadDetail]);

  // A batch of the other test (old link, or the old shared address) moves to its own tab.
  useEffect(() => {
    if (!detail || kindOf(detail.kind) === kind) return;
    const other =
      kindOf(detail.kind) === 'ocr' ? paths.backOffice.judgeOcr : paths.backOffice.judgeGist;
    router.replace(`${other}/?${searchParams.toString()}`);
  }, [detail, kind, router, searchParams]);

  const ownBatches = useMemo(
    () => batches && batches.filter((b) => kindOf(b.kind) === kind),
    [batches, kind]
  );

  // Results view
  useEffect(() => {
    if (!me?.allowed || view !== 'results' || !batch) {
      setResults(null);
      setResultsError(null);
      return;
    }
    getResults(batch)
      .then((r) => {
        setResults(r);
        setResultsError(null);
      })
      .catch((err) => {
        setResults(null);
        setResultsError(
          err?.response?.status === 409 ? 'still_blind' : err.friendlyMessage || 'نتایج خوانده نشد'
        );
      });
  }, [me, view, batch]);

  // Text view: source, pair order
  const text = useMemo(() => detail?.texts.find((t) => t.sid === sid) || null, [detail, sid]);

  useEffect(() => {
    setReadConfirmed(false);
    setPairIndex(0);
    setPairCache({});
    setSource(null);
    if (!me?.allowed || !batch || !sid) return;
    getSource(batch, sid)
      .then(setSource)
      .catch((err) => toast.error(err.friendlyMessage || 'متن منبع خوانده نشد'));
  }, [me, batch, sid]);

  // Shuffle the text's pairs once per visit; the list itself never changes for a sid.
  useEffect(() => {
    setPairOrder(text ? shuffle(text.pairs) : []);
    setPairIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text?.sid]);

  const currentPairId = pairOrder[pairIndex];
  useEffect(() => {
    if (!readConfirmed || !currentPairId || pairCache[currentPairId]) return;
    getPair(batch, currentPairId)
      .then((p) => setPairCache((c) => ({ ...c, [p.pair]: p })))
      .catch((err) => toast.error(err.friendlyMessage || 'جفت خوانده نشد'));
  }, [readConfirmed, currentPairId, pairCache, batch]);

  const handleSaved = (judgment) => {
    setPairCache((c) => ({ ...c, [judgment.pair]: { ...c[judgment.pair], judgment } }));
    setDetail(
      (d) =>
        d && {
          ...d,
          texts: d.texts.map((t) =>
            t.sid === judgment.sid && !t.judged.includes(judgment.pair)
              ? { ...t, judged: [...t.judged, judgment.pair] }
              : t
          ),
        }
    );
  };

  const nextTextSid = useMemo(() => {
    if (!detail) return null;
    const pending = detail.texts.filter((t) => t.judged.length < t.pairs.length && t.sid !== sid);
    return pending[0]?.sid || null;
  }, [detail, sid]);

  const handleFinish = async () => {
    setBusy(true);
    try {
      await revealBatch(batch);
      setConfirmFinish(false);
      await loadDetail();
      go({ batch, view: 'results' });
    } catch (err) {
      toast.error(err.friendlyMessage || 'انجام نشد');
    } finally {
      setBusy(false);
    }
  };

  // ---------------------------------------------------------------- render

  let content = null;
  if (!me) {
    content = <LinearProgress />;
  } else if (!me.allowed) {
    content = (
      <Alert severity="error">
        شما به بک‌آفیس داوری دسترسی ندارید. برای دادن دسترسی، شناسهٔ کاربری زیر را در
        <code dir="ltr"> GIST_JUDGE_USER_IDS </code>
        سرویس هوش مصنوعی قرار دهید:
        <Typography component="div" dir="ltr" sx={{ fontFamily: 'monospace', mt: 1 }}>
          {me.user_id}
        </Typography>
      </Alert>
    );
  } else if (view === 'results' && batch) {
    if (results) {
      content = <ResultsView results={results} onBack={() => go({ batch })} />;
    } else if (resultsError === 'still_blind') {
      content = (
        <Stack spacing={2}>
          <Alert severity="info">
            نتایج فقط بعد از «پایان داوری و نمایش نتایج» یا کامل شدن همهٔ جفت‌ها نشان داده می‌شود
            {detail &&
              `. داوری‌شده: ${faNumber(detail.texts.reduce((n, t) => n + t.judged.length, 0))} از ${faNumber(detail.texts.reduce((n, t) => n + t.pairs.length, 0))}`}
            .
          </Alert>
          <Stack direction="row" spacing={1}>
            <Button variant="contained" onClick={() => go({ batch })}>
              ادامهٔ داوری
            </Button>
            <Button variant="outlined" color="warning" onClick={() => setConfirmFinish(true)}>
              پایان داوری و نمایش نتایج
            </Button>
          </Stack>
        </Stack>
      );
    } else if (resultsError) {
      content = <Alert severity="error">{resultsError}</Alert>;
    } else {
      content = <LinearProgress />;
    }
  } else if (batch && sid) {
    if (!detail || !source) {
      content = <LinearProgress />;
    } else {
      const pair = currentPairId ? pairCache[currentPairId] : null;
      const allDone = text && text.judged.length >= text.pairs.length;
      content = (
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
            <Button size="small" color="inherit" onClick={() => go({ batch })}>
              فهرست متن‌ها
            </Button>
            <Typography variant="body2" color="text.secondary">
              {detail.batch} · داوری‌شده {faNumber(text?.judged.length || 0)} از{' '}
              {faNumber(text?.pairs.length || 0)} جفت این متن
            </Typography>
          </Stack>

          <SourcePanel
            source={source}
            confirmed={readConfirmed}
            onConfirm={() => setReadConfirmed(true)}
          />

          {readConfirmed && !pair && <LinearProgress />}
          {readConfirmed && pair && (
            <PairJudge
              key={pair.pair}
              batch={batch}
              pair={pair}
              index={pairIndex}
              total={pairOrder.length}
              hasPrev={pairIndex > 0}
              hasNext={pairIndex < pairOrder.length - 1}
              onPrev={() => setPairIndex((i) => Math.max(0, i - 1))}
              onNext={() => setPairIndex((i) => Math.min(pairOrder.length - 1, i + 1))}
              onSaved={handleSaved}
              sourceImages={source.images}
            />
          )}

          {readConfirmed && allDone && (
            <Alert
              severity="success"
              action={
                <Stack direction="row" spacing={1}>
                  {nextTextSid && (
                    <Button
                      color="inherit"
                      size="small"
                      onClick={() => go({ batch, sid: nextTextSid })}
                    >
                      متن بعدی
                    </Button>
                  )}
                  <Button color="inherit" size="small" onClick={() => go({ batch })}>
                    فهرست متن‌ها
                  </Button>
                </Stack>
              }
            >
              همهٔ جفت‌های این متن داوری شده‌اند. می‌توانید با «قبلی/بعدی» هر رأی را تغییر دهید.
            </Alert>
          )}
        </Stack>
      );
    }
  } else if (batch) {
    content = detail ? (
      <TextList
        detail={detail}
        onBack={() => go({})}
        onPick={(s) => go({ batch, sid: s })}
        onFinish={() => setConfirmFinish(true)}
        onResults={() => go({ batch, view: 'results' })}
      />
    ) : (
      <LinearProgress />
    );
  } else {
    content =
      ownBatches === null ? (
        <LinearProgress />
      ) : (
        <BatchList
          batches={ownBatches}
          onOpen={(b) => go({ batch: b })}
          onResults={(b) => go({ batch: b, view: 'results' })}
          onImported={loadBatches}
        />
      );
  }

  const heading = headingFor(detail || { kind });

  return (
    <BackOfficeShell title={heading.title} subtitle={heading.subtitle} maxWidth="xl">
      {content}

      <Dialog open={confirmFinish} onClose={() => !busy && setConfirmFinish(false)}>
        <DialogTitle>پایان داوری و نمایش نتایج</DialogTitle>
        <DialogContent>
          <Typography>
            با تأیید، نام سیستم‌های دستهٔ «{batch}» باز می‌شود و از این به بعد نتایج و خروجی JSON
            نام سیستم‌ها را نشان می‌دهند. این کار برگشت‌پذیر نیست. جفت‌های داوری‌نشده به‌عنوان
            «داوری‌نشده» ثبت می‌شوند.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" disabled={busy} onClick={() => setConfirmFinish(false)}>
            انصراف
          </Button>
          <Button variant="contained" color="warning" disabled={busy} onClick={handleFinish}>
            باز کردن نام سیستم‌ها
          </Button>
        </DialogActions>
      </Dialog>
    </BackOfficeShell>
  );
}
