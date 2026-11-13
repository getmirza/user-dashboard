'use client';

import { useState } from 'react';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import Typography from '@mui/material/Typography';
import FormControl from '@mui/material/FormControl';
import LinearProgress from '@mui/material/LinearProgress';

import { listTasks, getContacts } from 'src/lib/toolkit/backoffice';

import { fmtNumber } from '../format';
import { TaskTable } from './task-table';
import { BackOfficeShell } from '../shell';
import { ApiErrorAlert } from '../components';
import { useLoad, useDebounced } from '../hooks';
import { STATUS_OPTIONS, CHANNEL_OPTIONS, TASK_TYPE_OPTIONS } from '../labels';
import { rowsWithRefund, readRefundFilter, REFUND_FILTER_OPTIONS } from '../refunds';

// ----------------------------------------------------------------------
// Newest first. Paging uses the cursor the API returns (`next_before`); the
// stack keeps the cursors so "previous" works without asking the server.

const EMPTY_FILTERS = {
  type: '',
  status: '',
  channel: '',
  userId: '',
  refund: '',
  since: '',
  until: '',
};

function FilterSelect({ label, value, onChange, options }) {
  return (
    <FormControl size="small" sx={{ minWidth: 170 }}>
      <InputLabel>{label}</InputLabel>
      <Select label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        <MenuItem value="">همه</MenuItem>
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

export function TasksView({ initialRefund } = {}) {
  const [filters, setFilters] = useState(() => ({
    ...EMPTY_FILTERS,
    refund: readRefundFilter(initialRefund),
  }));
  const debouncedUser = useDebounced(filters.userId.trim(), 400);
  const [cursors, setCursors] = useState([]);

  const setFilter = (name) => (value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setCursors([]);
  };

  const query = {
    type: filters.type || undefined,
    status: filters.status || undefined,
    channel: filters.channel || undefined,
    userId: debouncedUser || undefined,
    refundState: filters.refund || undefined,
    since: filters.since || undefined,
    until: filters.until || undefined,
    before: cursors[cursors.length - 1],
  };

  const { data, error, loading, reload } = useLoad(JSON.stringify(query), () => listTasks(query));

  // Contacts are a separate, audited call. If it fails (e.g. no permission),
  // the table still shows, with «—» in the contact column.
  const userIds = (data?.items || []).map((row) => row.user_id).filter(Boolean);
  const contactsKey = [...new Set(userIds)].sort().join(',');
  const contactsLoad = useLoad(`contacts:${contactsKey}`, () =>
    contactsKey ? getContacts(contactsKey.split(',')) : Promise.resolve({})
  );
  const contacts = contactsLoad.data || {};

  // The refund filter is also applied here, so a server that does not know
  // it yet can never show a task in the wrong refund state.
  const rows = rowsWithRefund(data?.items, filters.refund);

  return (
    <BackOfficeShell
      title="تسک‌ها"
      subtitle="همهٔ تسک‌ها از جدید به قدیم. برای دیدن ورودی، نتیجه و هزینه، روی ردیف بزنید."
    >
      <Stack direction="row" gap={1.5} flexWrap="wrap" alignItems="center">
        <FilterSelect
          label="نوع"
          value={filters.type}
          onChange={setFilter('type')}
          options={TASK_TYPE_OPTIONS}
        />
        <FilterSelect
          label="وضعیت"
          value={filters.status}
          onChange={setFilter('status')}
          options={STATUS_OPTIONS}
        />
        <FilterSelect
          label="کانال"
          value={filters.channel}
          onChange={setFilter('channel')}
          options={CHANNEL_OPTIONS}
        />
        <FilterSelect
          label="بازپرداخت"
          value={filters.refund}
          onChange={setFilter('refund')}
          options={REFUND_FILTER_OPTIONS}
        />
        <TextField
          size="small"
          label="شناسهٔ کاربر"
          value={filters.userId}
          onChange={(event) => setFilter('userId')(event.target.value)}
          slotProps={{ htmlInput: { dir: 'ltr' } }}
          sx={{ minWidth: 220 }}
        />
        <TextField
          size="small"
          type="date"
          label="از تاریخ"
          value={filters.since}
          onChange={(event) => setFilter('since')(event.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <TextField
          size="small"
          type="date"
          label="تا تاریخ"
          value={filters.until}
          onChange={(event) => setFilter('until')(event.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Stack>

      <ApiErrorAlert error={error} onRetry={reload} />
      {loading && <LinearProgress />}

      {data && (
        <TaskTable
          rows={rows}
          showUser
          contacts={contacts}
          emptyText={
            filters.refund && data.next_before
              ? 'در این صفحه تسکی با این وضعیت بازپرداخت نیست. صفحهٔ بعد را ببینید.'
              : undefined
          }
        />
      )}

      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
        <Button
          variant="outlined"
          size="small"
          disabled={loading || cursors.length === 0}
          onClick={() => setCursors((prev) => prev.slice(0, -1))}
        >
          صفحهٔ قبل
        </Button>
        <Typography variant="body2" color="text.secondary">
          صفحهٔ {fmtNumber(cursors.length + 1)}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          disabled={loading || !data?.next_before}
          onClick={() => setCursors((prev) => [...prev, data.next_before])}
        >
          صفحهٔ بعد
        </Button>
      </Stack>
    </BackOfficeShell>
  );
}
