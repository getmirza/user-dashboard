'use client';

import { toast } from 'sonner';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import TableContainer from '@mui/material/TableContainer';
import ListItemButton from '@mui/material/ListItemButton';

import { getShowcase, saveFeedback, getTextShowcase } from 'src/lib/toolkit/gist-judge';

import { Iconify } from 'src/components/iconify';

import { faNumber, familyLabel } from './labels';
import { RunStatusChip } from '../benchmarks/run-status-chip';

// ----------------------------------------------------------------------
// Named results of a summary batch, text by text. A text opens once the viewer
// has ranked it blind (or the whole batch is revealed), so seeing names never
// precedes the viewer's own judgment. Machine scores stay marked as drafts.

const mono = { fontFamily: 'monospace', direction: 'ltr', unicodeBidi: 'isolate' };

function score(value) {
  return value == null ? '—' : faNumber(value);
}

function Board({ board, onPick, onRank }) {
  const open = board.texts.filter((t) => t.open);
  return (
    <Stack spacing={2}>
      {board.systems.length > 0 ? (
        <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ p: 2, pb: 1 }}>
            <Typography variant="subtitle1" sx={{ flex: 1 }}>
              جدول مقایسه ({faNumber(open.length)} از {faNumber(board.texts.length)} متن)
            </Typography>
            <RunStatusChip status="draft" />
          </Stack>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>مدل</TableCell>
                  <TableCell align="center">رتبهٔ شما (میانگین)</TableCell>
                  <TableCell align="center">بهترینِ متن</TableCell>
                  <TableCell align="center">نمرهٔ ماشین از ۱۰</TableCell>
                  <TableCell align="center">پوشش</TableCell>
                  <TableCell align="center">وفاداری</TableCell>
                  <TableCell>رتبه‌بندی عمومی</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {board.systems.map((row) => (
                  <TableRow key={row.system}>
                    <TableCell>
                      <Typography variant="subtitle2">{row.label}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={mono}>
                        {row.model}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">{score(row.avg_rank)}</TableCell>
                    <TableCell align="center">{faNumber(row.wins)}</TableCell>
                    <TableCell align="center">{score(row.machine_overall)}</TableCell>
                    <TableCell align="center">{score(row.machine_coverage)}</TableCell>
                    <TableCell align="center">{score(row.machine_faithfulness)}</TableCell>
                    <TableCell>
                      <Typography variant="caption">{row.public || '—'}</Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography variant="caption" color="text.secondary" component="p" sx={{ p: 2, pt: 1 }}>
            رتبهٔ کمتر بهتر است. نمرهٔ ماشین را {board.machine_judge || 'یک مدل داور'} بدون دیدن نام
            مدل‌ها داده و پیش‌نویس است تا رتبه‌بندی شما آن را تأیید یا رد کند.
          </Typography>
        </Paper>
      ) : (
        <Alert severity="info">
          هنوز متنی رتبه‌بندی نکرده‌اید. هر متن را که بدون دیدن نام مدل‌ها رتبه‌بندی کنید، نام
          مدل‌ها، نمرهٔ ماشین و امکان ویرایش آن متن اینجا باز می‌شود.
        </Alert>
      )}

      <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
        {board.texts.map((t) => (
          <ListItemButton
            key={t.sid}
            divider
            onClick={() => (t.open ? onPick(t.sid) : onRank(t.sid))}
            sx={{ py: 1.25, gap: 2 }}
          >
            <Iconify
              icon={t.open ? 'solar:eye-bold' : 'solar:lock-keyhole-linear'}
              width={22}
              sx={{ color: t.open ? 'success.main' : 'text.disabled', flexShrink: 0 }}
            />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle2" dir="ltr" sx={{ textAlign: 'start' }}>
                {t.sid}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {familyLabel(t.family)} · {faNumber(t.words)} کلمه
              </Typography>
            </Box>
            <Chip
              size="small"
              variant={t.open ? 'filled' : 'outlined'}
              color={t.open ? 'success' : 'default'}
              label={t.open ? 'نمایش نتیجه' : 'اول رتبه‌بندی کنید'}
            />
          </ListItemButton>
        ))}
      </Paper>
    </Stack>
  );
}

function OutputCard({ batch, sid, row, onSaved }) {
  const [editing, setEditing] = useState(false);
  const [showEdited, setShowEdited] = useState(Boolean(row.feedback?.edited_text));
  const [edited, setEdited] = useState(row.feedback?.edited_text || row.text);
  const [note, setNote] = useState(row.feedback?.note || '');
  const [saving, setSaving] = useState(false);
  const machine = row.machine;
  const hasEdit = Boolean(row.feedback?.edited_text);

  const save = async () => {
    setSaving(true);
    try {
      const body = { edited_text: edited.trim() === row.text.trim() ? '' : edited, note };
      await saveFeedback(batch, sid, row.system, body);
      toast.success('ذخیره شد');
      setEditing(false);
      setShowEdited(Boolean(body.edited_text));
      onSaved();
    } catch (err) {
      toast.error(err.friendlyMessage || 'ذخیره نشد');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
        {row.my_rank != null && (
          <Chip
            size="small"
            color={row.my_rank === 1 ? 'success' : 'default'}
            label={`رتبهٔ شما: ${faNumber(row.my_rank)}`}
          />
        )}
        <Typography variant="subtitle1">{row.label}</Typography>
        <Typography variant="caption" color="text.secondary" sx={mono}>
          {row.model}
        </Typography>
        <Box sx={{ flex: 1 }} />
        {machine?.overall != null && (
          <Chip
            size="small"
            color="warning"
            variant="outlined"
            label={`ماشین: ${faNumber(machine.overall)}/۱۰ (پیش‌نویس)`}
          />
        )}
      </Stack>
      {(machine || row.public) && (
        <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 0.5 }}>
          {machine &&
            `پوشش ${score(machine.coverage)} · وفاداری ${score(machine.faithfulness)} · خوانایی ${score(machine.clarity)}`}
          {machine?.note ? ` — ${machine.note}` : ''}
          {row.public ? `${machine ? ' · ' : ''}${row.public}` : ''}
        </Typography>
      )}

      {hasEdit && !editing && (
        <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
          <Chip
            size="small"
            label="ویرایش‌شده"
            color={showEdited ? 'primary' : 'default'}
            onClick={() => setShowEdited(true)}
          />
          <Chip
            size="small"
            label="خلاصهٔ اولیه"
            color={showEdited ? 'default' : 'primary'}
            onClick={() => setShowEdited(false)}
          />
        </Stack>
      )}

      {editing ? (
        <Stack spacing={1.5} sx={{ mt: 1.5 }}>
          <TextField
            label="خلاصهٔ ویرایش‌شده"
            multiline
            minRows={6}
            value={edited}
            onChange={(e) => setEdited(e.target.value)}
          />
          <TextField
            label="یادداشت (مثلاً چه چیزی جا افتاده یا غلط است)"
            multiline
            minRows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button color="inherit" disabled={saving} onClick={() => setEditing(false)}>
              انصراف
            </Button>
            <Button variant="contained" disabled={saving} onClick={save}>
              ذخیره
            </Button>
          </Stack>
        </Stack>
      ) : (
        <>
          <Typography variant="body2" sx={{ mt: 1.5, whiteSpace: 'pre-wrap', lineHeight: 1.9 }}>
            {showEdited && hasEdit ? row.feedback.edited_text : row.text}
          </Typography>
          {row.feedback?.note && (
            <Alert severity="info" icon={false} sx={{ mt: 1.5 }}>
              یادداشت شما: {row.feedback.note}
            </Alert>
          )}
          <Stack direction="row" justifyContent="flex-end" sx={{ mt: 1 }}>
            <Button
              size="small"
              startIcon={<Iconify icon="solar:pen-bold" />}
              onClick={() => setEditing(true)}
            >
              ویرایش یا یادداشت
            </Button>
          </Stack>
        </>
      )}
    </Paper>
  );
}

function TextShowcase({ batch, sid, onBack }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [showSource, setShowSource] = useState(false);

  const load = useCallback(() => {
    getTextShowcase(batch, sid)
      .then(setData)
      .catch((err) => setError(err.friendlyMessage || 'نتیجهٔ این متن خوانده نشد'));
  }, [batch, sid]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return <LinearProgress />;

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
        <Button
          size="small"
          color="inherit"
          onClick={onBack}
          startIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
        >
          جدول مقایسه
        </Button>
        <Typography variant="h6" dir="ltr" sx={{ flex: 1, textAlign: 'start' }}>
          {sid}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {familyLabel(data.family)} · {faNumber(data.words)} کلمه
        </Typography>
      </Stack>

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
        <Stack direction="row" alignItems="center">
          <Typography variant="subtitle1" sx={{ flex: 1 }}>
            متن اصلی
          </Typography>
          <Button size="small" onClick={() => setShowSource((v) => !v)}>
            {showSource ? 'بستن' : 'نمایش'}
          </Button>
        </Stack>
        {showSource && (
          <Typography
            variant="body2"
            sx={{
              mt: 1,
              whiteSpace: 'pre-wrap',
              lineHeight: 1.9,
              maxHeight: 420,
              overflow: 'auto',
            }}
          >
            {data.text}
          </Typography>
        )}
        {data.reference_summaries?.[0] && (
          <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1 }}>
            خلاصهٔ مرجع منبع: {data.reference_summaries[0]}
          </Typography>
        )}
      </Paper>

      {data.none_acceptable && (
        <Alert severity="warning">در رتبه‌بندی، هیچ‌کدام از خلاصه‌ها را قابل‌قبول ندانستید.</Alert>
      )}

      {data.rows.map((row) => (
        <OutputCard key={row.system} batch={batch} sid={sid} row={row} onSaved={load} />
      ))}
    </Stack>
  );
}

export function ShowcaseView({ batch, sid, onBack, onOpen, onRank }) {
  const [board, setBoard] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (sid) return undefined;
    let active = true;
    getShowcase(batch)
      .then((value) => active && setBoard(value))
      .catch((err) => active && setError(err.friendlyMessage || 'جدول مقایسه خوانده نشد'));
    return () => {
      active = false;
    };
  }, [batch, sid]);

  if (sid) return <TextShowcase batch={batch} sid={sid} onBack={() => onOpen('')} />;

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
        <Button
          size="small"
          color="inherit"
          onClick={onBack}
          startIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
        >
          پرونده
        </Button>
        <Typography variant="h6" sx={{ flex: 1 }}>
          نتایج و مقایسهٔ مدل‌ها · {batch}
        </Typography>
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}
      {!board && !error && <LinearProgress />}
      {board && <Board board={board} onPick={onOpen} onRank={onRank} />}
    </Stack>
  );
}
