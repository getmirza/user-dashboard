'use client';

import { useMemo } from 'react';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { fmtNumber } from '../format';
import {
  buildAxisScale,
  fmtShortJalali,
  buildCoinSeries,
  buildUserSeries,
  buildPromptPieSlices,
  buildTaskBreakdownSeries,
} from './chart-data';

// ----------------------------------------------------------------------

const SVG_W = 540;
const SVG_H = 212;
const PAD = { top: 12, right: 18, bottom: 26, left: 56 };
const PLOT_W = SVG_W - PAD.left - PAD.right;
const PLOT_H = SVG_H - PAD.top - PAD.bottom;

function xTickIndices(count) {
  if (count <= 1) return count === 1 ? [0] : [];
  const step = Math.max(1, Math.floor(count / 6));
  const indices = [];
  for (let i = 0; i < count; i += step) {
    indices.push(i);
  }
  const last = count - 1;
  if (indices[indices.length - 1] !== last) {
    if (last - indices[indices.length - 1] < 3) {
      indices[indices.length - 1] = last;
    } else {
      indices.push(last);
    }
  }
  return indices;
}

function ChartLegend({ items }) {
  if (!items.length) return null;
  return (
    <Stack direction="row" flexWrap="wrap" gap={1.5} sx={{ mt: 0.75, mb: 0.5 }}>
      {items.map((item) => (
        <Stack key={item.key} direction="row" alignItems="center" gap={0.6}>
          <Box
            sx={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              bgcolor: item.color,
              flexShrink: 0,
            }}
          />
          <Typography variant="caption" color="text.secondary">
            {item.label}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}

function ChartCard({ title, summary, legend, children }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        borderRadius: 2,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
      }}
    >
      <Stack
        direction="row"
        alignItems="baseline"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        {summary && (
          <Typography variant="caption" color="text.secondary">
            {summary}
          </Typography>
        )}
      </Stack>
      {legend}
      <Box sx={{ mt: 0.5, flexGrow: 1, display: 'flex', alignItems: 'center' }}>{children}</Box>
    </Paper>
  );
}

function AxisGrid({ dates, maxY, ticks, yMaxDigits = 0 }) {
  const theme = useTheme();
  const xTicks = xTickIndices(dates.length);
  const slotW = dates.length ? PLOT_W / dates.length : PLOT_W;

  return (
    <g>
      {ticks.map((val) => {
        const ratio = maxY > 0 ? val / maxY : 0;
        const y = PAD.top + PLOT_H * (1 - ratio);
        return (
          <g key={val}>
            <line
              x1={PAD.left}
              y1={y}
              x2={PAD.left + PLOT_W}
              y2={y}
              stroke={theme.palette.divider}
              strokeDasharray={val === 0 ? undefined : '3 3'}
              strokeWidth={1}
            />
            <text
              x={PAD.left - 6}
              y={y + 3.5}
              textAnchor="end"
              fill={theme.palette.text.secondary}
              fontSize={10}
              fontFamily={theme.typography.fontFamily}
            >
              {fmtNumber(val, Number.isInteger(val) ? 0 : yMaxDigits)}
            </text>
          </g>
        );
      })}

      {xTicks.map((idx) => {
        const cx = PAD.left + slotW * idx + slotW / 2;
        return (
          <text
            key={idx}
            x={cx}
            y={SVG_H - 7}
            textAnchor="middle"
            fill={theme.palette.text.secondary}
            fontSize={10}
            fontFamily={theme.typography.fontFamily}
          >
            {fmtShortJalali(dates[idx])}
          </text>
        );
      })}
    </g>
  );
}

function StackedBarChart({ dates, series, totals, emptyText, valueDigits = 0, integer = false }) {
  if (!dates.length || !series.length) {
    return (
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ py: 5, width: '100%', textAlign: 'center' }}
      >
        {emptyText}
      </Typography>
    );
  }

  const peak = totals.length ? Math.max(...totals) : 0;
  const { maxY, ticks } = buildAxisScale(peak, { integer });
  const slotW = PLOT_W / dates.length;
  const barW = Math.min(12, Math.max(4, slotW * 0.66));

  return (
    <Box
      component="svg"
      dir="ltr"
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      sx={{ width: '100%', height: 'auto', display: 'block' }}
    >
      <AxisGrid dates={dates} maxY={maxY} ticks={ticks} yMaxDigits={maxY < 10 ? 1 : 0} />
      {dates.map((day, dayIdx) => {
        let acc = 0;
        const x = PAD.left + slotW * dayIdx + (slotW - barW) / 2;
        const jDay = fmtShortJalali(day);
        return (
          <g key={day}>
            {series.map((s) => {
              const val = Number(s.values[dayIdx] || 0);
              if (val <= 0) return null;
              const yBottom = PAD.top + PLOT_H * (1 - acc / maxY);
              acc += val;
              const yTop = PAD.top + PLOT_H * (1 - acc / maxY);
              const h = Math.max(1.5, yBottom - yTop);
              const y = yBottom - h;
              return (
                <rect key={s.key} x={x} y={y} width={barW} height={h} rx={1.2} fill={s.color}>
                  <title>{`${jDay} — ${s.label}: ${fmtNumber(val, valueDigits)}`}</title>
                </rect>
              );
            })}
          </g>
        );
      })}
    </Box>
  );
}

function GroupedBarChart({ dates, series, emptyText }) {
  const hasAny = series.some((s) => s.values.some((v) => v > 0));
  if (!dates.length || !hasAny) {
    return (
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ py: 5, width: '100%', textAlign: 'center' }}
      >
        {emptyText}
      </Typography>
    );
  }

  const peak = Math.max(0, ...series.flatMap((s) => s.values));
  const { maxY, ticks } = buildAxisScale(peak, { integer: true });
  const slotW = PLOT_W / dates.length;
  const gap = 1.5;
  const barW = Math.min(7, Math.max(2.5, (slotW * 0.72 - gap) / series.length));
  const groupW = barW * series.length + gap * (series.length - 1);

  return (
    <Box
      component="svg"
      dir="ltr"
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      sx={{ width: '100%', height: 'auto', display: 'block' }}
    >
      <AxisGrid dates={dates} maxY={maxY} ticks={ticks} yMaxDigits={0} />
      {dates.map((day, dayIdx) => {
        const startX = PAD.left + slotW * dayIdx + (slotW - groupW) / 2;
        const jDay = fmtShortJalali(day);
        return (
          <g key={day}>
            {series.map((s, sIdx) => {
              const val = Number(s.values[dayIdx] || 0);
              if (val <= 0) return null;
              const h = Math.max(1.5, (val / maxY) * PLOT_H);
              const x = startX + sIdx * (barW + gap);
              const y = PAD.top + PLOT_H - h;
              return (
                <rect key={s.key} x={x} y={y} width={barW} height={h} rx={1.2} fill={s.color}>
                  <title>{`${jDay} — ${s.label}: ${fmtNumber(val, 0)}`}</title>
                </rect>
              );
            })}
          </g>
        );
      })}
    </Box>
  );
}

function donutArcPath(cx, cy, outerR, innerR, startAngle, endAngle) {
  const cos0 = Math.cos(startAngle);
  const sin0 = Math.sin(startAngle);
  const cos1 = Math.cos(endAngle);
  const sin1 = Math.sin(endAngle);
  const large = endAngle - startAngle > Math.PI ? 1 : 0;

  return [
    `M ${cx + outerR * cos0} ${cy + outerR * sin0}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${cx + outerR * cos1} ${cy + outerR * sin1}`,
    `L ${cx + innerR * cos1} ${cy + innerR * sin1}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${cx + innerR * cos0} ${cy + innerR * sin0}`,
    'Z',
  ].join(' ');
}

function PromptPieChart({ total, slices }) {
  const theme = useTheme();
  if (!total || !slices.length) {
    return (
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ py: 5, width: '100%', textAlign: 'center' }}
      >
        در ۳۰ روز اخیر پرامپتی ثبت نشده است.
      </Typography>
    );
  }

  const cx = 90;
  const cy = 90;
  const outerR = 78;
  const innerR = 45;
  const midR = (outerR + innerR) / 2;

  let angle = -Math.PI / 2;
  const wedges = slices.map((slice) => {
    const sweep = slice.share * Math.PI * 2;
    const start = angle;
    const end = angle + sweep;
    const mid = (start + end) / 2;
    angle = end;
    return { ...slice, start, end, mid };
  });

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      alignItems="center"
      justifyContent="space-between"
      gap={2}
      sx={{ width: '100%' }}
    >
      <Box
        component="svg"
        dir="ltr"
        viewBox="0 0 180 180"
        sx={{ width: 172, height: 172, flexShrink: 0, display: 'block' }}
      >
        {wedges.length === 1 ? (
          <circle
            cx={cx}
            cy={cy}
            r={midR}
            fill="none"
            stroke={wedges[0].color}
            strokeWidth={outerR - innerR}
          >
            <title>{`${wedges[0].label}: ${fmtNumber(wedges[0].count)} (${fmtNumber(wedges[0].percent, 1)}٪)`}</title>
          </circle>
        ) : (
          wedges.map((w) => (
            <path
              key={w.key}
              d={donutArcPath(cx, cy, outerR, innerR, w.start, w.end)}
              fill={w.color}
              stroke={theme.palette.background.paper}
              strokeWidth={1.5}
            >
              <title>{`${w.label}: ${fmtNumber(w.count)} (${fmtNumber(w.percent, 1)}٪)`}</title>
            </path>
          ))
        )}

        {wedges.map((w) => {
          if (w.share < 0.08) return null;
          const lx = cx + midR * Math.cos(w.mid);
          const ly = cy + midR * Math.sin(w.mid) + 3.5;
          return (
            <text
              key={`${w.key}-pct`}
              x={lx}
              y={ly}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={10}
              fontWeight={700}
              fontFamily={theme.typography.fontFamily}
            >
              {`${fmtNumber(Math.round(w.share * 100), 0)}٪`}
            </text>
          );
        })}

        <text
          x={cx}
          y={cy - 2}
          textAnchor="middle"
          fill={theme.palette.text.primary}
          fontSize={18}
          fontWeight={700}
          fontFamily={theme.typography.fontFamily}
        >
          {fmtNumber(total, 0)}
        </text>
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          fill={theme.palette.text.secondary}
          fontSize={11}
          fontFamily={theme.typography.fontFamily}
        >
          پرامپت
        </text>
      </Box>

      <Stack spacing={0.9} sx={{ flexGrow: 1, width: '100%', minWidth: 0 }}>
        {slices.map((slice) => (
          <Stack
            key={slice.key}
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            gap={1}
          >
            <Stack direction="row" alignItems="center" gap={0.85} sx={{ minWidth: 0 }}>
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  bgcolor: slice.color,
                  flexShrink: 0,
                }}
              />
              <Typography variant="body2" noWrap>
                {slice.label}
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
              {`${fmtNumber(slice.count, 0)} (${fmtNumber(slice.percent, 1)}٪)`}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

export function UsageCharts({ daily, registrations }) {
  const coinData = useMemo(() => buildCoinSeries(daily), [daily]);
  const taskData = useMemo(() => buildTaskBreakdownSeries(daily), [daily]);
  const userData = useMemo(() => buildUserSeries(daily, registrations), [daily, registrations]);
  const promptPie = useMemo(() => buildPromptPieSlices(daily), [daily]);

  if (!daily?.dates?.length) return null;

  const userTitle =
    userData.source === 'usso'
      ? 'کاربران ثبت‌نامی و بازگشتی روزانه (۳۰ روز)'
      : 'کاربران تازه‌فعال و بازگشتی روزانه (۳۰ روز)';

  const userSummary =
    `${userData.source === 'usso' ? 'ثبت‌نام' : 'تازه‌فعال'}: ${fmtNumber(userData.totalReported, 0)}` +
    (userData.truncated ? ' (نمایش ۱٬۰۰۰ مورد آخر)' : '') +
    ` · میانگین بازگشتی روزانه: ${fmtNumber(userData.avgReturning, 1)}` +
    (userData.source === 'tasks' ? ' (بر اساس اولین تسک)' : '');

  return (
    <Stack spacing={1.5}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard
            title="مصرف سکه‌ی روزانه (۳۰ روز)"
            summary={`جمع: ${fmtNumber(coinData.sum)} سکه · بیشینه: ${fmtNumber(coinData.max)}${coinData.truncated ? ' (محدودشده)' : ''}`}
            legend={<ChartLegend items={coinData.series} />}
          >
            <StackedBarChart
              dates={coinData.dates}
              series={coinData.series}
              totals={coinData.totals}
              emptyText="در ۳۰ روز اخیر مصرف سکه‌ای ثبت نشده است."
              valueDigits={2}
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard
            title="تسک‌های روزانه به تفکیک نوع (۳۰ روز)"
            summary={`جمع: ${fmtNumber(taskData.total, 0)} تسک${taskData.truncated ? ' (محدودشده)' : ''}`}
            legend={<ChartLegend items={taskData.series} />}
          >
            <StackedBarChart
              dates={taskData.dates}
              series={taskData.series}
              totals={taskData.totals}
              emptyText="در ۳۰ روز اخیر تسکی ثبت نشده است."
              valueDigits={0}
              integer
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard
            title={userTitle}
            summary={userSummary}
            legend={<ChartLegend items={userData.series} />}
          >
            <GroupedBarChart
              dates={userData.dates}
              series={userData.series}
              emptyText="در ۳۰ روز اخیر فعالیتی ثبت نشده است."
            />
          </ChartCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard
            title="سهم پرامپت‌ها (۳۰ روز)"
            summary={`مجموع: ${fmtNumber(promptPie.total, 0)} اجرا`}
          >
            <PromptPieChart total={promptPie.total} slices={promptPie.slices} />
          </ChartCard>
        </Grid>
      </Grid>

      <Typography variant="caption" color="text.secondary">
        بازه‌ی نمودارها ۳۰ روز اخیر به وقت تهران است؛ ستون آخر (امروز) تا ساعت همین گزارش است.
      </Typography>
    </Stack>
  );
}
