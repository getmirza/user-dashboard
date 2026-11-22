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
  prefetchSample,
  prefetchRanking,
} from 'src/lib/toolkit/gist-judge';

import { TextList } from './text-list';
import { BatchList } from './batch-list';
import { PairJudge } from './pair-judge';
import { BackOfficeShell } from '../shell';
import { ResultsView } from './results-view';
import { SourcePanel } from './source-panel';
import { ShowcaseView } from './showcase-view';
import { RankingJudge } from './ranking-judge';
import { kindOf, shuffle, headingFor } from './labels';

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
  const [legacy, setLegacy] = useState(false);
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
  }, [me, loadDetail, sid]);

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

  useEffect(() => {
    setResults(null);
    setResultsError(null);
    if (
      !me?.allowed ||
      view !== 'results' ||
      !batch ||
      detail?.batch !== batch ||
      !detail.revealed
    ) {
      return undefined;
    }
    let active = true;
    getResults(batch)
      .then((value) => {
        if (active) setResults(value);
      })
      .catch((err) => {
        if (active) setResultsError(err.friendlyMessage || 'نتایج خوانده نشد');
      });
    return () => {
      active = false;
    };
  }, [me, view, batch, detail]);

  // Text view: source, pair order
  const text = useMemo(() => detail?.texts.find((t) => t.sid === sid) || null, [detail, sid]);

  useEffect(() => {
    setLegacy(false);
    setReadConfirmed(false);
    setPairIndex(0);
    setPairCache({});
    setSource(null);
    if (!me?.allowed || !batch || !sid) return undefined;
    let active = true;
    getSource(batch, sid)
      .then((result) => {
        if (active) setSource(result);
      })
      .catch((err) => {
        if (active) toast.error(err.friendlyMessage || 'متن منبع خوانده نشد');
      });
    return () => {
      active = false;
    };
  }, [me, batch, sid]);

  // Shuffle the text's pairs once per visit; the list itself never changes for a sid.
  useEffect(() => {
    setPairOrder(text ? shuffle(text.pairs) : []);
    setPairIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text?.sid]);

  const currentPairId = pairOrder[pairIndex];
  useEffect(() => {
    if (!legacy || !readConfirmed || !currentPairId || pairCache[currentPairId]) return;
    getPair(batch, currentPairId)
      .then((p) => setPairCache((c) => ({ ...c, [p.pair]: p })))
      .catch((err) => toast.error(err.friendlyMessage || 'جفت خوانده نشد'));
  }, [legacy, readConfirmed, currentPairId, pairCache, batch]);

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

  // Fetch this sample's versions while the judge looks at the original page,
  // and the next sample while this one is judged.
  useEffect(() => {
    if (me?.allowed && batch && source?.sid === sid) prefetchRanking(batch, sid);
  }, [me, batch, sid, source]);

  useEffect(() => {
    if (me?.allowed && readConfirmed && batch && nextTextSid) prefetchSample(batch, nextTextSid);
  }, [me, readConfirmed, batch, nextTextSid]);

  const handleFinish = async () => {
    if (!detail?.complete || detail.batch !== batch) return;
    setBusy(true);
    try {
      await revealBatch(batch);
      setConfirmFinish(false);
      await Promise.all([loadDetail(), loadBatches()]);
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
  } else if (view === 'showcase' && batch) {
    content = (
      <ShowcaseView
        batch={batch}
        sid={sid}
        onBack={() => go({ batch })}
        onOpen={(s) => go({ batch, sid: s, view: 'showcase' })}
        onRank={(s) => go({ batch, sid: s })}
      />
    );
  } else if (view === 'results' && batch) {
    if (detail?.batch === batch && !detail.revealed) {
      content = (
        <Alert
          severity="info"
          action={<Button onClick={() => go({ batch })}>بازگشت به پرونده</Button>}
        >
          نتیجه پس از تکمیل همهٔ نمونه‌ها و ارسال پرونده برای ارزیابی نمایش داده می‌شود.
        </Alert>
      );
    } else if (results) {
      content = <ResultsView results={results} onBack={() => go({ batch })} />;
    } else if (resultsError) {
      content = <Alert severity="error">{resultsError}</Alert>;
    } else {
      content = <LinearProgress />;
    }
  } else if (batch && sid) {
    if (!detail || detail.batch !== batch || source?.sid !== sid) {
      content = <LinearProgress />;
    } else {
      const pair = currentPairId ? pairCache[currentPairId] : null;
      const allDone = text && text.judged.length === text.pairs.length;
      content = (
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
            <Button size="small" color="inherit" onClick={() => go({ batch })}>
              فهرست نمونه‌ها
            </Button>
            <Typography variant="body2" color="text.secondary">
              {detail.batch} · {allDone ? 'داوری‌شده' : 'داوری‌نشده'}
            </Typography>
          </Stack>

          <SourcePanel
            source={source}
            confirmed={readConfirmed}
            onConfirm={() => setReadConfirmed(true)}
          />

          {readConfirmed && text && !legacy && (
            <RankingJudge
              key={JSON.stringify([batch, sid])}
              batch={batch}
              sid={sid}
              kind={kind}
              onSaved={() => {
                setDetail((current) =>
                  current?.batch === batch
                    ? {
                        ...current,
                        texts: current.texts.map((sample) =>
                          sample.sid === sid ? { ...sample, judged: sample.pairs } : sample
                        ),
                        complete: current.texts.every(
                          (sample) =>
                            sample.sid === sid || sample.judged.length === sample.pairs.length
                        ),
                      }
                    : current
                );
                loadBatches();
              }}
              onLegacy={text.judged.length ? () => setLegacy(true) : undefined}
            />
          )}
          {readConfirmed && legacy && (
            <Button onClick={() => setLegacy(false)}>بازگشت به رتبه‌بندی</Button>
          )}
          {readConfirmed && legacy && !pair && <LinearProgress />}
          {readConfirmed && legacy && pair && (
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
                  {kind === 'gist' && (
                    <Button
                      color="inherit"
                      size="small"
                      onClick={() => go({ batch, sid, view: 'showcase' })}
                    >
                      دیدن نام مدل‌ها و ویرایش
                    </Button>
                  )}
                  {nextTextSid && (
                    <Button
                      color="inherit"
                      size="small"
                      onClick={() => go({ batch, sid: nextTextSid })}
                    >
                      نمونهٔ بعدی
                    </Button>
                  )}
                  <Button color="inherit" size="small" onClick={() => go({ batch })}>
                    فهرست نمونه‌ها
                  </Button>
                </Stack>
              }
            >
              داوری این نمونه کامل است.
            </Alert>
          )}
        </Stack>
      );
    }
  } else if (batch) {
    content =
      detail?.batch === batch ? (
        <TextList
          detail={detail}
          onBack={() => go({})}
          onPick={(s) => go({ batch, sid: s })}
          onFinish={() => setConfirmFinish(true)}
          onResults={() => go({ batch, view: 'results' })}
          onShowcase={kind === 'gist' ? () => go({ batch, view: 'showcase' }) : undefined}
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
        <DialogTitle>ارسال پرونده برای ارزیابی</DialogTitle>
        <DialogContent>
          <Typography>
            با ارسال پروندهٔ «{batch}»، نتیجهٔ ارزیابی و نام سیستم‌ها نمایش داده می‌شود.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" disabled={busy} onClick={() => setConfirmFinish(false)}>
            انصراف
          </Button>
          <Button variant="contained" color="warning" disabled={busy} onClick={handleFinish}>
            ارسال برای ارزیابی
          </Button>
        </DialogActions>
      </Dialog>
    </BackOfficeShell>
  );
}
