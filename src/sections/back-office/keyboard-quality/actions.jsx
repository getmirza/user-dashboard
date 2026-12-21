import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';

import { features, networkLabels, displayMetric as show } from './model';

const kinds = {
  delete: 'حذف',
  delete_word: 'حذف واژه',
  rewrite: 'حذف و بازنویسی',
  auto_apply: 'اعمال اصلاح خودکار',
  auto_undo: 'لغو اصلاح خودکار',
  swipe_fix: 'اصلاح سوایپ',
  suggest_pick: 'انتخاب پیشنهاد',
  switch: 'تغییر روش ورود',
};

const modes = { ...features, manual: 'تایپ دستی', paste: 'چسباندن', other: 'سایر' };
const columns = [
  ['اقدام', (row) => kinds[row.kind] ?? 'نامشخص'],
  ['از', (row) => modes[row.source] ?? '—'],
  ['به', (row) => modes[row.target] ?? '—'],
  ['امتیاز از ۳', (row) => show(row.score)],
];
const grouped = [
  ...columns,
  ['تعداد', (row) => show(row.count)],
  ['نشست‌ها', (row) => show(row.sessions)],
  ['مجموع امتیاز', (row) => show(row.points)],
];
const sample = [
  ['بازه', (row) => show(row.window)],
  ['ترتیب', (row) => show(row.ordinal)],
  ['زمان از شروع ورودی', (row) => show(row.at_ms, 'duration')],
  ...columns,
  ['روز', (row) => row.date],
  ['نسخه', (row) => row.app_version],
  ['مدل', (row) => row.model],
  ['نوع دستگاه', (row) => row.device],
  ['سیستم‌عامل', (row) => show(row.os_major)],
  ['شبکه', (row) => networkLabels[row.network_type] ?? 'نامشخص'],
  ['زبان', (row) => row.language],
  ['نوع ورودی', (row) => row.context],
];

function EvidenceTable({ rows, fields, title }) {
  return (
    <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 420 }}>
      <Table stickyHeader size="small" aria-label={title} sx={{ whiteSpace: 'nowrap' }}>
        <TableHead>
          <TableRow>
            {fields.map(([name]) => (
              <TableCell key={name}>{name}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={
                row.window != null
                  ? [row.window, row.ordinal].join('-')
                  : [row.kind, row.source, row.target, row.score].join('-')
              }
            >
              {fields.map(([name, value]) => (
                <TableCell key={name}>
                  <bdi>{value(row) ?? '—'}</bdi>
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export function ActionEvidence({ count, groups = [], recent = [] }) {
  if (!groups.length && !recent.length) {
    if (count === 0) return <Alert severity="info">در این بازه اقدامی برای بررسی ثبت نشد.</Alert>;
    return (
      <Alert severity="info">
        داده‌ی اقدام‌ها در دسترس نیست. از این وضعیت نمی‌توان نبود اصطکاک را نتیجه گرفت.
      </Alert>
    );
  }
  return (
    <>
      <Typography variant="h6">حذف، اصلاح و تغییر روش ورود</Typography>
      <Typography variant="body2">
        هر اقدام از صفر تا سه امتیاز می‌گیرد. امتیاز بالاتر نشانه‌ی اصطکاک احتمالی است و علت را ثابت
        نمی‌کند. مجموع امتیاز با تعداد اقدام‌ها هم تغییر می‌کند.
      </Typography>
      {!!groups.length && <EvidenceTable rows={groups} fields={grouped} title="امتیاز اقدام‌ها" />}
      {!!recent.length && (
        <Paper component="details" variant="outlined" sx={{ p: 2 }}>
          <Typography component="summary" sx={{ cursor: 'pointer' }}>
            نمونه‌ای از آخرین اقدام‌ها
          </Typography>
          <Typography variant="body2" sx={{ my: 1 }}>
            شماره‌ی بازه فقط در همین نمایش معتبر است. ترتیب اقدام‌ها را در هر بازه جداگانه بخوانید.
          </Typography>
          <EvidenceTable rows={recent} fields={sample} title="آخرین اقدام‌ها" />
        </Paper>
      )}
    </>
  );
}
