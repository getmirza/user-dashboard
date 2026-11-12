'use client';

import NextLink from 'next/link';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';

import { fmtJson } from './format';
import { backOfficeErrorMessage } from './errors';
import { labelOf, CHANNEL_OPTIONS } from './labels';

// ----------------------------------------------------------------------
// Small pieces shared by the back-office pages.

export const monoLtr = { fontFamily: 'monospace', direction: 'ltr', textAlign: 'left' };

export function ApiErrorAlert({ error, onRetry, writing = false, sx }) {
  if (!error) return null;
  return (
    <Alert
      severity="error"
      sx={sx}
      action={
        onRetry && (
          <Button color="inherit" size="small" onClick={onRetry}>
            تلاش دوباره
          </Button>
        )
      }
    >
      {backOfficeErrorMessage(error, { writing })}
    </Alert>
  );
}

export function StatCard({ label, value, hint }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, minWidth: 0 }}>
      <Typography variant="body2" color="text.secondary" noWrap>
        {label}
      </Typography>
      <Typography variant="h5" sx={{ mt: 0.5 }}>
        {value}
      </Typography>
      {hint && (
        <Typography variant="caption" color="text.secondary">
          {hint}
        </Typography>
      )}
    </Paper>
  );
}

export function SectionCard({ title, action, children, sx }) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 2, minWidth: 0, ...sx }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} mb={1.5}>
        <Typography variant="subtitle1">{title}</Typography>
        {action}
      </Stack>
      {children}
    </Paper>
  );
}

export function InfoItem({ label, children }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
        {children ?? '—'}
      </Typography>
    </Box>
  );
}

export function JsonBlock({ value }) {
  return (
    <Box
      component="pre"
      sx={{
        ...monoLtr,
        m: 0,
        p: 1.5,
        borderRadius: 1,
        bgcolor: 'background.neutral',
        fontSize: 12,
        overflowX: 'auto',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}
    >
      {fmtJson(value)}
    </Box>
  );
}

export function UserLink({ userId }) {
  if (!userId) return '—';
  return (
    <Link
      component={NextLink}
      href={paths.backOffice.user(userId)}
      underline="hover"
      onClick={(event) => event.stopPropagation()}
      title={userId}
      sx={{
        ...monoLtr,
        display: 'inline-block',
        maxWidth: 160,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        verticalAlign: 'middle',
      }}
    >
      {userId}
    </Link>
  );
}

export function ChannelChips({ channels }) {
  if (!channels?.length) return '—';
  return (
    <Stack direction="row" gap={0.5} flexWrap="wrap">
      {channels.map((channel) => (
        <Chip
          key={channel}
          size="small"
          variant="outlined"
          label={labelOf(CHANNEL_OPTIONS, channel)}
        />
      ))}
    </Stack>
  );
}
