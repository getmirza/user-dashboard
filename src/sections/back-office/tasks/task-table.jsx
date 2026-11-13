'use client';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import Stack from '@mui/material/Stack';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { Label } from 'src/components/label';

import { fmtNumber, fmtSeconds, fmtDateTime } from '../format';
import { monoLtr, CopyValue, RefundLabel, ContactValue } from '../components';
import {
  labelOf,
  statusOption,
  STATUS_OPTIONS,
  CHANNEL_OPTIONS,
  TASK_TYPE_OPTIONS,
} from '../labels';

// ----------------------------------------------------------------------
// One row per task. Clicking a row opens the task detail. Columns that are
// not needed on a phone are hidden below the md breakpoint.

const hideOnMobile = { display: { xs: 'none', md: 'table-cell' } };

function StatusLabel({ status }) {
  const option = statusOption(status);
  return (
    <Label variant="soft" color={option?.color ?? 'default'}>
      {labelOf(STATUS_OPTIONS, status)}
    </Label>
  );
}

export function TaskTable({
  rows = [],
  showUser = true,
  contacts = null,
  emptyText = 'تسکی با این فیلترها پیدا نشد.',
}) {
  const router = useRouter();
  const showContact = showUser && contacts !== null;
  const columnCount = 8 + (showUser ? 1 : 0) + (showContact ? 1 : 0);

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>زمان</TableCell>
              <TableCell>نوع</TableCell>
              {showUser && <TableCell>کاربر</TableCell>}
              {showContact && <TableCell>راه ارتباط</TableCell>}
              <TableCell sx={hideOnMobile}>کانال</TableCell>
              <TableCell>وضعیت</TableCell>
              <TableCell sx={hideOnMobile}>مدت</TableCell>
              <TableCell align="right">هزینه</TableCell>
              <TableCell sx={hideOnMobile}>مدل</TableCell>
              <TableCell sx={hideOnMobile}>خطا</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow
                key={`${row.type}:${row.uid}`}
                hover
                onClick={() => router.push(paths.backOffice.task(row.type, row.uid))}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{fmtDateTime(row.created_at)}</TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                  {labelOf(TASK_TYPE_OPTIONS, row.type)}
                </TableCell>
                {showUser && (
                  <TableCell>
                    <CopyValue value={row.user_id} label="شناسهٔ کاربر" />
                  </TableCell>
                )}
                {showContact && (
                  <TableCell>
                    <ContactValue contact={contacts[row.user_id]} />
                  </TableCell>
                )}
                <TableCell sx={hideOnMobile}>{labelOf(CHANNEL_OPTIONS, row.channel)}</TableCell>
                <TableCell>
                  <StatusLabel status={row.status} />
                </TableCell>
                <TableCell sx={hideOnMobile}>{fmtSeconds(row.duration_s)}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  {fmtNumber(row.cost)}
                  {row.refund_state ? (
                    <Box component="span" sx={{ ml: 0.5 }}>
                      <RefundLabel state={row.refund_state} error={row.refund_error} />
                    </Box>
                  ) : (
                    // Older server without refund_state: keep the old marker.
                    row.refunded && (
                      <Box component="span" sx={{ ml: 0.5 }}>
                        <RefundLabel state="refunded" />
                      </Box>
                    )
                  )}
                </TableCell>
                <TableCell sx={{ ...hideOnMobile, maxWidth: 180 }}>
                  <Typography
                    variant="caption"
                    noWrap
                    title={row.model || row.provider || ''}
                    sx={monoLtr}
                  >
                    {row.model || row.provider || '—'}
                  </Typography>
                </TableCell>
                <TableCell sx={{ ...hideOnMobile, maxWidth: 240 }}>
                  <Typography
                    variant="caption"
                    color="error.main"
                    noWrap
                    title={row.error || ''}
                    component="div"
                  >
                    {row.error || '—'}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={columnCount} align="center">
                  <Stack py={3}>
                    <Typography variant="body2" color="text.secondary">
                      {emptyText}
                    </Typography>
                  </Stack>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
