'use client';

import { toast } from 'sonner';
import { useState } from 'react';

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
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';

import { exportJudgments } from 'src/lib/toolkit/gist-judge';

import { Iconify } from 'src/components/iconify';

import { faNumber, familyLabel, verdictLabel, downloadJson, dimensionLabel } from './labels';

// ----------------------------------------------------------------------

function Section({ title, children }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
      <Typography variant="subtitle1" sx={{ mb: 1.5 }}>
        {title}
      </Typography>
      {children}
    </Paper>
  );
}

const sysCell = { fontFamily: 'monospace', direction: 'ltr', textAlign: 'left' };

export function ResultsView({ results, onBack }) {
  const [exporting, setExporting] = useState(false);
  const {
    systems,
    record,
    h2h,
    families,
    by_family: byFamily,
    dimensions,
    rows,
    unscored,
  } = results;
  const labelOf = (s) => results.system_labels?.[s] || s;
  const verdictsBySample = new Map();
  rows.forEach((row) =>
    verdictsBySample.set(row.sid, [...(verdictsBySample.get(row.sid) || []), row.verdict])
  );
  const noneAcceptable = [...verdictsBySample.values()].filter((verdicts) =>
    verdicts.every((verdict) => verdict === 'both_bad')
  ).length;

  const handleExport = async () => {
    setExporting(true);
    try {
      const data = await exportJudgments(results.batch);
      downloadJson(`judgments-${results.batch}.json`, data);
    } catch (err) {
      toast.error(err.friendlyMessage || err.message || 'خروجی گرفته نشد');
    } finally {
      setExporting(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
        <Button
          size="small"
          color="inherit"
          onClick={onBack}
          startIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
        >
          برگشت
        </Button>
        <Typography variant="h6" sx={{ flex: 1 }}>
          نتایج داوری منوال: {results.batch}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          disabled={exporting}
          onClick={handleExport}
          startIcon={<Iconify icon="solar:download-bold" />}
        >
          خروجی JSON داوری‌ها
        </Button>
      </Stack>

      <Alert severity="warning" variant="outlined">
        نام سیستم‌ها باز شده است. جفت‌های داوری‌شده: {faNumber(results.n_scored)} از{' '}
        {faNumber(results.n_pairs)}
        {unscored.length > 0 && ` · داوری‌نشده: ${unscored.join('، ')}`}. این نتایج یک داور و چند
        متن است؛ تفاوت‌های کوچک معنادار نیستند.
      </Alert>

      {noneAcceptable > 0 && (
        <Alert severity="error" variant="outlined">
          در {faNumber(noneAcceptable)} نمونه از {faNumber(verdictsBySample.size)} نمونه هیچ نسخه‌ای
          قابل قبول نبود. این نمونه‌ها برای همهٔ سیستم‌ها در ستون «هر دو بد» شمرده شده‌اند.
        </Alert>
      )}

      <Section title="کارنامهٔ هر سیستم">
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>سیستم</TableCell>
                <TableCell align="center">برد</TableCell>
                <TableCell align="center">باخت</TableCell>
                <TableCell align="center">هم‌ارز</TableCell>
                <TableCell align="center">هر دو بد</TableCell>
                <TableCell align="center">ناکافی</TableCell>
                <TableCell align="center">نرخ برد (برد/(برد+باخت))</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {systems.map((s) => (
                <TableRow key={s}>
                  <TableCell sx={sysCell}>
                    {s}{' '}
                    <Typography component="span" variant="caption" color="text.secondary">
                      ({labelOf(s)})
                    </Typography>
                  </TableCell>
                  <TableCell align="center">{faNumber(record[s].win)}</TableCell>
                  <TableCell align="center">{faNumber(record[s].loss)}</TableCell>
                  <TableCell align="center">{faNumber(record[s].tie)}</TableCell>
                  <TableCell align="center">{faNumber(record[s].both_bad)}</TableCell>
                  <TableCell align="center">{faNumber(record[s].insufficient)}</TableCell>
                  <TableCell align="center">
                    {record[s].win_rate === null ? '—' : record[s].win_rate.toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Section>

      <Section title="رودررو (سطر بر ستون برنده شده)">
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell />
                {systems.map((t) => (
                  <TableCell key={t} align="center" sx={sysCell}>
                    {t}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {systems.map((s) => (
                <TableRow key={s}>
                  <TableCell sx={sysCell}>{s}</TableCell>
                  {systems.map((t) => (
                    <TableCell key={t} align="center">
                      {s === t ? '—' : faNumber(h2h[s]?.[t] ?? 0)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Section>

      <Section title="به تفکیک خانوادهٔ متن (برد/باخت)">
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>سیستم</TableCell>
                {families.map((f) => (
                  <TableCell key={f} align="center">
                    {familyLabel(f)}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {systems.map((s) => (
                <TableRow key={s}>
                  <TableCell sx={sysCell}>{s}</TableCell>
                  {families.map((f) => (
                    <TableCell key={f} align="center">
                      {faNumber(byFamily[s][f].win)}/{faNumber(byFamily[s][f].loss)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Section>

      <Section title="بُعدی که برد به آن نسبت داده شده">
        <Stack spacing={1}>
          {systems.map((s) => (
            <Stack key={s} direction="row" spacing={1} alignItems="center" flexWrap="wrap">
              <Typography variant="body2" sx={{ ...sysCell, minWidth: 64 }}>
                {s}
              </Typography>
              {Object.keys(dimensions[s] || {}).length === 0 && (
                <Typography variant="body2" color="text.disabled">
                  —
                </Typography>
              )}
              {Object.entries(dimensions[s] || {}).map(([d, n]) => (
                <Chip key={d} size="small" label={`${dimensionLabel(d)} ${faNumber(n)}`} />
              ))}
            </Stack>
          ))}
        </Stack>
      </Section>

      <Section title="جفت‌ها">
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>جفت</TableCell>
                <TableCell>متن</TableCell>
                <TableCell>A</TableCell>
                <TableCell>B</TableCell>
                <TableCell>رأی</TableCell>
                <TableCell>بُعد</TableCell>
                <TableCell>دلیل</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.pair}>
                  <TableCell sx={sysCell}>{r.pair}</TableCell>
                  <TableCell sx={sysCell}>{r.sid}</TableCell>
                  <TableCell sx={sysCell}>{r.A}</TableCell>
                  <TableCell sx={sysCell}>{r.B}</TableCell>
                  <TableCell>{verdictLabel(r.verdict)}</TableCell>
                  <TableCell>{r.dimension ? dimensionLabel(r.dimension) : '—'}</TableCell>
                  <TableCell sx={{ maxWidth: 360, whiteSpace: 'pre-wrap' }}>
                    {r.reason || '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Section>
    </Stack>
  );
}
