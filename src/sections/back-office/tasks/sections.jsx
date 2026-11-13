'use client';

import Link from '@mui/material/Link';
import Grid from '@mui/material/Grid';
import Alert from '@mui/material/Alert';
import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';

import { Label } from 'src/components/label';

import { labelOf, statusOption, STATUS_OPTIONS } from '../labels';
import { fmtMs, fmtJson, fmtNumber, fmtSeconds, fmtDateTime } from '../format';
import { monoLtr, InfoItem, UserLink, JsonBlock, RefundLabel, SectionCard } from '../components';

// ----------------------------------------------------------------------
// Blocks of the task detail page. Each one takes the matching part of the
// API response (app/apps/backoffice/tasks.py, task_detail).

/** Only http(s) links are clickable. Stored task URLs are not trusted. */
export function safeHref(value) {
  if (typeof value !== 'string') return null;
  return /^https?:\/\//i.test(value) ? value : null;
}

function LinkOrText({ value }) {
  const href = safeHref(value);
  if (!value) return '—';
  if (!href)
    return (
      <Typography component="span" sx={monoLtr}>
        {value}
      </Typography>
    );
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      sx={{ ...monoLtr, wordBreak: 'break-all' }}
    >
      {value}
    </Link>
  );
}

function StatusLabel({ status }) {
  const option = statusOption(status);
  return (
    <Label variant="soft" color={option?.color ?? 'default'}>
      {labelOf(STATUS_OPTIONS, status)}
    </Label>
  );
}

export function OverviewSection({ row }) {
  return (
    <SectionCard title="خلاصه">
      <Grid container spacing={2}>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="وضعیت">
            <StatusLabel status={row.status} />
          </InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="کاربر">
            <UserLink userId={row.user_id} />
          </InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="ساخته‌شده">{fmtDateTime(row.created_at)}</InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="پایان">{fmtDateTime(row.finished_at)}</InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="مدت">{fmtSeconds(row.duration_s)}</InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="مدل">
            <Typography component="span" sx={monoLtr}>
              {row.model || row.provider || '—'}
            </Typography>
          </InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="پرامپت">{row.prompt_name}</InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="هزینه (سکه)">
            {fmtNumber(row.cost)}
            {row.refunded ? ' (بخشی بازپرداخت شده)' : ''}
          </InfoItem>
        </Grid>
        {row.refund_state && (
          <Grid size={{ xs: 12, md: 6 }}>
            <InfoItem label="وضعیت بازپرداخت">
              <RefundLabel state={row.refund_state} error={row.refund_error} />
            </InfoItem>
          </Grid>
        )}
      </Grid>
      {row.refund_state === 'needs_review' && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          بازپرداخت این تسک انجام نشد و دوباره تلاش نمی‌شود. سکه‌ها هنوز به کاربر برنگشته‌اند؛ یک
          نفر باید آن را بررسی کند.
        </Alert>
      )}
      {row.refund_state === 'pending' && (
        <Alert severity="info" sx={{ mt: 2 }}>
          بازپرداخت این تسک هنوز پذیرفته نشده است. سرور خودش دوباره تلاش می‌کند.
        </Alert>
      )}
      {row.error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {row.error}
        </Alert>
      )}
    </SectionCard>
  );
}

export function InputSection({ input }) {
  const variables = Object.entries(input.variables || {});
  return (
    <SectionCard title="ورودی">
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <InfoItem label="فایل">
            <LinkOrText value={input.file_url} />
          </InfoItem>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <InfoItem label="نشانی">
            <LinkOrText value={input.url} />
          </InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="شناسهٔ ویدیو">
            <Typography component="span" sx={monoLtr}>
              {input.video_id}
            </Typography>
          </InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="پرامپت">{input.options?.prompt_name}</InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="مسیر پردازش">{input.options?.lane}</InfoItem>
        </Grid>
      </Grid>
      {variables.length > 0 && (
        <TableContainer sx={{ mt: 2 }}>
          <Table size="small">
            <TableBody>
              {variables.map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell sx={{ width: 180, verticalAlign: 'top' }}>
                    <Typography variant="caption" sx={monoLtr}>
                      {key}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    {typeof value === 'string' ? value : fmtJson(value)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </SectionCard>
  );
}

export function ResultSection({ result }) {
  return (
    <SectionCard title="نتیجه">
      {result.truncated && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          متن کامل نمایش داده نشده است. طول کل متن {fmtNumber(result.length)} نویسه است و فقط بخش
          اول آن آمده است.
        </Alert>
      )}
      {result.text ? (
        <Typography
          component="pre"
          variant="body2"
          sx={{ m: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'inherit' }}
        >
          {result.text}
        </Typography>
      ) : (
        <Typography variant="body2" color="text.secondary">
          نتیجه‌ای برای این تسک ثبت نشده است.
        </Typography>
      )}
    </SectionCard>
  );
}

export function TimelineSection({ timeline }) {
  const times = timeline.times || {};
  return (
    <SectionCard title="زمان‌بندی و گزارش‌ها">
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="ساخته‌شده">{fmtDateTime(times.created_utc)}</InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="شروع">{fmtDateTime(times.started_utc)}</InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="پایان">{fmtDateTime(times.terminal_utc)}</InfoItem>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <InfoItem label="تلاش">{fmtNumber(times.attempt)}</InfoItem>
        </Grid>
      </Grid>
      {timeline.logs.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          گزارشی ثبت نشده است.
        </Typography>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>زمان</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell>پیام</TableCell>
                <TableCell align="right">مدت</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {timeline.logs.map((log, index) => (
                <TableRow key={`${log.reported_at}-${index}`}>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {fmtDateTime(log.reported_at)}
                  </TableCell>
                  <TableCell>{log.status}</TableCell>
                  <TableCell sx={{ wordBreak: 'break-word' }}>{log.message || '—'}</TableCell>
                  <TableCell align="right">{fmtSeconds(log.duration)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </SectionCard>
  );
}

export function TraceSection({ events }) {
  return (
    <SectionCard title="رویدادهای ردیابی">
      {events.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          رویدادی برای این درخواست ثبت نشده است.
        </Typography>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>زمان</TableCell>
                <TableCell>سرویس</TableCell>
                <TableCell>مرحله</TableCell>
                <TableCell>وضعیت</TableCell>
                <TableCell align="right">مدت</TableCell>
                <TableCell>مدل</TableCell>
                <TableCell align="right">هزینه</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {events.map((event, index) => (
                <TableRow key={`${event.ts}-${index}`} sx={{ verticalAlign: 'top' }}>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{fmtDateTime(event.ts)}</TableCell>
                  <TableCell>{event.service}</TableCell>
                  <TableCell>{event.step}</TableCell>
                  <TableCell>{event.status}</TableCell>
                  <TableCell align="right">{fmtMs(event.duration_ms)}</TableCell>
                  <TableCell sx={monoLtr}>{event.model || '—'}</TableCell>
                  <TableCell align="right">
                    {event.cost == null ? '—' : fmtNumber(event.cost)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </SectionCard>
  );
}

export function CostSection({ cost }) {
  return (
    <SectionCard title="هزینه">
      <InfoItem label="جمع هزینه (سکه، بعد از بازپرداخت)">{fmtNumber(cost.total)}</InfoItem>
      {cost.charges.length > 0 && (
        <TableContainer sx={{ mt: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>سرویس</TableCell>
                <TableCell align="right">مقدار</TableCell>
                <TableCell>بازپرداخت</TableCell>
                <TableCell>زمان</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {cost.charges.map((charge, index) => (
                <TableRow key={`${charge.created_at}-${index}`}>
                  <TableCell>{charge.service}</TableCell>
                  <TableCell align="right">{fmtNumber(charge.amount)}</TableCell>
                  <TableCell>
                    {charge.refund_state && charge.refund_state !== 'refunded' ? (
                      <RefundLabel state={charge.refund_state} error={charge.refund_error} />
                    ) : charge.refunded ? (
                      'بله'
                    ) : (
                      'خیر'
                    )}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {fmtDateTime(charge.created_at)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </SectionCard>
  );
}

export function FeedbackSection({ feedback }) {
  return (
    <SectionCard title="بازخورد کاربر">
      {feedback ? (
        <JsonBlock value={feedback} />
      ) : (
        <Typography variant="body2" color="text.secondary">
          کاربر بازخوردی نداده است.
        </Typography>
      )}
    </SectionCard>
  );
}
