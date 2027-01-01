'use client';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';

import { fmtNumber } from '../format';
import { KINDS, isFew, COUNTED, shareOf } from './words-model';

// ----------------------------------------------------------------------
// How often the keyboard fell short, out of how many tries. Released versions of
// signed-in people only; the sums carry no text and no phone id.

const SATURDAY = { day: 'numeric', month: 'long', timeZone: 'Asia/Tehran' };
const fmtWeek = (start) => new Date(start).toLocaleDateString('fa-IR', SATURDAY);

function Share({ row }) {
  const share = shareOf(row);
  if (!share) return '—';
  return (
    <Stack direction="row" alignItems="center" gap={1}>
      <Box component="span" sx={{ minWidth: 40 }}>
        {share}
      </Box>
      <Box
        aria-hidden
        sx={{
          width: 72,
          height: 8,
          borderRadius: 1,
          overflow: 'hidden',
          bgcolor: 'action.hover',
          display: { xs: 'none', sm: 'block' },
        }}
      >
        <Box
          sx={{
            height: 1,
            bgcolor: 'warning.main',
            width: `${Math.min((row.missed / row.of) * 100, 100)}%`,
          }}
        />
      </Box>
      {isFew(row) && (
        <Typography variant="caption" color="text.secondary" noWrap>
          نمونه کم
        </Typography>
      )}
    </Stack>
  );
}

const Numbers = ({ row }) => (
  <>
    <TableCell>{fmtNumber(row.missed)}</TableCell>
    <TableCell>{fmtNumber(row.of)}</TableCell>
    <TableCell>
      <Share row={row} />
    </TableCell>
    <TableCell>{fmtNumber(row.sessions)}</TableCell>
    <TableCell>{fmtNumber(row.models)}</TableCell>
  </>
);

const Head = ({ first }) => (
  <TableHead>
    <TableRow>
      {[first, 'چند بار', 'از چند تا', 'سهم', 'نشست', 'مدل گوشی'].map((label) => (
        <TableCell key={label} sx={{ whiteSpace: 'nowrap' }}>
          {label}
        </TableCell>
      ))}
    </TableRow>
  </TableHead>
);

const Frame = ({ children, label }) => (
  <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
    <Table size="small" aria-label={label}>
      {children}
    </Table>
  </TableContainer>
);

/** The five kinds side by side; a kind nobody counts says so. */
export function Overview({ kinds, days, began, selected, onSelect }) {
  const short = began && Date.now() - new Date(began) < days * 86_400_000;
  return (
    <Stack spacing={1}>
      <Frame label="کم‌آوردن‌های کیبورد در این بازه">
        <Head first="کجا کم آورد" />
        <TableBody>
          {KINDS.map(({ value, label }) => (
            <TableRow key={value} selected={value === selected}>
              <TableCell component="th" scope="row" sx={{ whiteSpace: 'nowrap' }}>
                <Link component="button" type="button" onClick={() => onSelect(value)}>
                  {label}
                </Link>
              </TableCell>
              {COUNTED[value] ? (
                <Numbers row={kinds[value].total} />
              ) : (
                <TableCell colSpan={5} sx={{ color: 'text.secondary' }}>
                  هنوز اندازه نمی‌گیریم
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Frame>
      <Typography variant="caption" color="text.secondary">
        {short && `شمارش از ${fmtWeek(began)} شروع شده است، پس این بازه کامل نیست. `}
        فقط نسخه‌های منتشرشده و کاربران واردشده. تعداد دقیق گوشی معلوم نیست، چون شمارش‌ها شناسه‌ی
        گوشی ندارند؛ «مدل گوشی» کمترین تعداد ممکن است. «نشست» یعنی یک بار بازشدن کیبورد در یک کادر.
      </Typography>
    </Stack>
  );
}

const NOTES = {
  swipe: ({ swipe_retry: again, swipe_manual: keys, swipe_corrected: picked }) =>
    `${fmtNumber(again)} بار دوباره سوایپ کرد، ${fmtNumber(keys)} بار با دکمه نوشت و ${fmtNumber(picked)} بار پیشنهاد دیگری برداشت. دو مورد اول فقط تا ۵ ثانیه بعد از سوایپِ ناموفق یا پاک‌شده شمرده می‌شوند.`,
  voice: () =>
    'اگر کاربر دیکته‌ی موفق را بعداً با دکمه اصلاح کند یا ادامه‌اش را تایپ کند، اینجا شمرده نمی‌شود. عدد واقعی احتمالاً بیشتر است.',
};

/** One kind over the weeks and over the released versions. */
export function KindCounts({ kind, counts }) {
  const { missed, of } = COUNTED[kind];
  return (
    <Stack spacing={1.5}>
      <Typography variant="body2">
        «چند بار»: {missed}. «از چند تا»: همه‌ی موردهای «{of}».
      </Typography>
      {NOTES[kind] && <Typography variant="body2">{NOTES[kind](counts.total.parts)}</Typography>}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', xl: '1fr 1fr' } }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
            هفته به هفته
          </Typography>
          <Frame label="هفته به هفته">
            <Head first="هفته از شنبه" />
            <TableBody>
              {counts.weeks.map((week) => (
                <TableRow key={week.start}>
                  <TableCell component="th" scope="row" sx={{ whiteSpace: 'nowrap' }}>
                    {fmtWeek(week.start)}
                    {week.partial && (
                      <Typography variant="caption" color="text.secondary" component="div">
                        هفته‌ی ناقص
                      </Typography>
                    )}
                  </TableCell>
                  <Numbers row={week} />
                </TableRow>
              ))}
            </TableBody>
          </Frame>
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" component="h3" sx={{ mb: 1 }}>
            به تفکیک نسخه، در بازه‌ی انتخاب‌شده
          </Typography>
          <Frame label="به تفکیک نسخه">
            <Head first="نسخه" />
            <TableBody>
              {counts.versions.map((row) => (
                <TableRow key={row.version}>
                  <TableCell component="th" scope="row">
                    <bdi>{row.version}</bdi>
                  </TableCell>
                  <Numbers row={row} />
                </TableRow>
              ))}
            </TableBody>
          </Frame>
        </Box>
      </Box>
    </Stack>
  );
}
