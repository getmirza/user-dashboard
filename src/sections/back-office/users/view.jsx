'use client';

import { useState } from 'react';

import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import Select from '@mui/material/Select';
import Tooltip from '@mui/material/Tooltip';
import TableRow from '@mui/material/TableRow';
import MenuItem from '@mui/material/MenuItem';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import ToggleButton from '@mui/material/ToggleButton';
import TableContainer from '@mui/material/TableContainer';
import LinearProgress from '@mui/material/LinearProgress';
import TablePagination from '@mui/material/TablePagination';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { listUsers, getContacts } from 'src/lib/toolkit/backoffice';

import { BackOfficeShell } from '../shell';
import { financeErrorMessage } from '../errors';
import { useLoad, useDebounced } from '../hooks';
import { fmtNumber, fmtDateTime } from '../format';
import { ChannelChips, ApiErrorAlert, UserContactCell } from '../components';
import { SORT_OPTIONS, PERIOD_OPTIONS, CHANNEL_OPTIONS } from '../labels';

// ----------------------------------------------------------------------

const hideOnMobile = { display: { xs: 'none', md: 'table-cell' } };

function FinanceChip({ message }) {
  return (
    <Tooltip title={message}>
      <Chip size="small" color="warning" variant="outlined" label="مالی: خطا" sx={{ mr: 1 }} />
    </Tooltip>
  );
}

export function UsersView() {
  const router = useRouter();
  const [sort, setSort] = useState('coins_used');
  const [channel, setChannel] = useState('');
  const [periodDays, setPeriodDays] = useState(30);
  const [search, setSearch] = useState('');
  const query = useDebounced(search.trim(), 400);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);

  // Any filter change starts again from the first page.
  const changeFilter = (setter) => (value) => {
    setter(value);
    setPage(0);
  };

  const params = {
    sort,
    order: 'desc',
    channel: channel || undefined,
    q: query || undefined,
    period_days: periodDays,
    limit: rowsPerPage,
    offset: page * rowsPerPage,
  };

  const { data, error, loading, reload } = useLoad(JSON.stringify(params), () => listUsers(params));

  const rows = data?.items || [];

  // Contacts are a separate, audited call (same as the task list). If it fails,
  // the table still shows, with «—» instead of the contact.
  const contactsKey = [...new Set(rows.map((row) => row.user_id).filter(Boolean))]
    .sort()
    .join(',');
  const contactsLoad = useLoad(`contacts:${contactsKey}`, () =>
    contactsKey ? getContacts(contactsKey.split(',')) : Promise.resolve({})
  );
  const contacts = contactsLoad.data || {};

  return (
    <BackOfficeShell
      title="کاربران"
      subtitle="کاربران دارای تسک، مصرف سکه و وضعیت مالی. برای دیدن جزئیات، روی ردیف بزنید."
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        gap={1.5}
        alignItems={{ md: 'center' }}
        flexWrap="wrap"
      >
        <TextField
          size="small"
          label="جستجو با شناسهٔ کاربر"
          value={search}
          onChange={(event) => changeFilter(setSearch)(event.target.value)}
          slotProps={{ htmlInput: { dir: 'ltr' } }}
          sx={{ minWidth: { md: 260 } }}
        />
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>کانال</InputLabel>
          <Select
            label="کانال"
            value={channel}
            onChange={(e) => changeFilter(setChannel)(e.target.value)}
          >
            <MenuItem value="">همه</MenuItem>
            {CHANNEL_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>مرتب‌سازی</InputLabel>
          <Select
            label="مرتب‌سازی"
            value={sort}
            onChange={(e) => changeFilter(setSort)(e.target.value)}
          >
            {SORT_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={periodDays}
          onChange={(_, value) => value && changeFilter(setPeriodDays)(value)}
          aria-label="بازهٔ زمانی مصرف"
        >
          {PERIOD_OPTIONS.map((option) => (
            <ToggleButton key={option.value} value={option.value}>
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      <ApiErrorAlert error={error} onRetry={reload} />
      {loading && <LinearProgress />}

      <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>کاربر</TableCell>
                <TableCell sx={hideOnMobile}>کانال‌ها</TableCell>
                <TableCell sx={hideOnMobile}>موجودی</TableCell>
                <TableCell align="right">سکهٔ مصرفی</TableCell>
                <TableCell sx={hideOnMobile}>خرید</TableCell>
                <TableCell align="right">تسک‌ها</TableCell>
                <TableCell sx={hideOnMobile} align="right">
                  خطاها
                </TableCell>
                <TableCell>آخرین فعالیت</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow
                  key={row.user_id}
                  hover
                  onClick={() => router.push(paths.backOffice.user(row.user_id))}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell>
                    <UserContactCell userId={row.user_id} contact={contacts[row.user_id]} />
                  </TableCell>
                  <TableCell sx={hideOnMobile}>
                    <ChannelChips channels={row.channels} />
                  </TableCell>
                  <TableCell sx={hideOnMobile}>{fmtNumber(row.finance?.balance)}</TableCell>
                  <TableCell align="right">
                    {row.finance_error && (
                      <FinanceChip message={financeErrorMessage(row.finance_error)} />
                    )}
                    {fmtNumber(row.coins_used)}
                  </TableCell>
                  <TableCell sx={hideOnMobile}>
                    {row.finance?.purchased
                      ? `${fmtNumber(row.finance.purchased.count)} خرید · ${fmtNumber(row.finance.purchased.total_price)}`
                      : '—'}
                  </TableCell>
                  <TableCell align="right">{fmtNumber(row.task_count)}</TableCell>
                  <TableCell
                    align="right"
                    sx={{ ...hideOnMobile, color: row.failed_count ? 'error.main' : undefined }}
                  >
                    {fmtNumber(row.failed_count)}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {fmtDateTime(row.last_active)}
                  </TableCell>
                </TableRow>
              ))}
              {!loading && data && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                      کاربری با این فیلترها پیدا نشد.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={data?.total ?? 0}
          page={page}
          onPageChange={(_, next) => setPage(next)}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[25, 50, 100]}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(Number(event.target.value));
            setPage(0);
          }}
          labelRowsPerPage="تعداد در هر صفحه"
          labelDisplayedRows={({ from, to, count }) =>
            `${fmtNumber(from)}–${fmtNumber(to)} از ${fmtNumber(count)}`
          }
        />
      </Paper>
    </BackOfficeShell>
  );
}
