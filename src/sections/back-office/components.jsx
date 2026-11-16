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

import { toast } from 'src/components/snackbar';

import { backOfficeErrorMessage } from './errors';
import { labelOf, CHANNEL_OPTIONS } from './labels';
import { fmtJson, compactId, contactWays } from './format';

// ----------------------------------------------------------------------
// Small pieces shared by the back-office pages.

// `isolate` keeps a value like +98912… in order inside right-to-left text.
export const monoLtr = {
  fontFamily: 'monospace',
  direction: 'ltr',
  unicodeBidi: 'isolate',
  textAlign: 'left',
};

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

/** Show a value compactly; a click copies the full value and does not open the row. */
export function CopyValue({ value, display, label = 'شناسه' }) {
  if (!value) return '—';
  const copy = async (event) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(String(value));
      toast.success(`${label} کپی شد`);
    } catch {
      toast.error('کپی انجام نشد');
    }
  };
  return (
    <Box
      component="button"
      type="button"
      onClick={copy}
      title={`${value} — برای کپی بزنید`}
      sx={{
        ...monoLtr,
        border: 0,
        p: 0,
        background: 'none',
        cursor: 'copy',
        color: 'text.primary',
        fontSize: 'inherit',
        whiteSpace: 'nowrap',
        '&:hover': { textDecoration: 'underline' },
      }}
    >
      {display ?? compactId(value)}
    </Box>
  );
}

const CONTACT_LABELS = { phone: 'شماره', telegram: 'تلگرام', bale: 'بله' };

/** Best way to reach a user (phone, then Telegram, then Bale), copyable. */
export function ContactValue({ contact }) {
  const best = contact?.best;
  if (!best) return '—';
  return (
    <Stack direction="row" gap={0.5} alignItems="center" sx={{ whiteSpace: 'nowrap' }}>
      <Typography variant="caption" color="text.secondary">
        {CONTACT_LABELS[best.kind] ?? best.kind}
      </Typography>
      <CopyValue value={best.value} display={best.value} label={CONTACT_LABELS[best.kind]} />
    </Stack>
  );
}

/** A short id as a chip; a click copies the full id and does not open the row. */
export function CopyIdChip({ value, label = 'شناسهٔ کاربر' }) {
  if (!value) return null;
  const copy = async (event) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(String(value));
      toast.success(`${label} کپی شد`);
    } catch {
      toast.error('کپی انجام نشد');
    }
  };
  return (
    <Chip
      size="small"
      variant="outlined"
      label={compactId(value)}
      onClick={copy}
      title={`${value} — برای کپی بزنید`}
      sx={{ ...monoLtr, cursor: 'copy', alignSelf: 'flex-start' }}
    />
  );
}

/**
 * User cell of the users list: phone and messenger ids (each copyable),
 * then the user id as a small copy chip. Without loaded contacts it shows «—».
 */
export function UserContactCell({ userId, contact }) {
  const ways = contactWays(contact);
  return (
    <Stack gap={0.5} sx={{ minWidth: 0 }}>
      {ways.length ? (
        ways.map((way) => (
          <Stack
            key={way.kind}
            direction="row"
            gap={0.5}
            alignItems="center"
            sx={{ whiteSpace: 'nowrap' }}
          >
            <Typography variant="caption" color="text.secondary">
              {CONTACT_LABELS[way.kind]}
            </Typography>
            <CopyValue value={way.value} display={way.value} label={CONTACT_LABELS[way.kind]} />
          </Stack>
        ))
      ) : (
        <Typography variant="body2" color="text.secondary">
          —
        </Typography>
      )}
      <CopyIdChip value={userId} />
    </Stack>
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
