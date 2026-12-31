'use client';

import NextLink from 'next/link';
import { useState } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';

import { getContacts, getProblemSteps } from 'src/lib/toolkit/backoffice';

import { useLoad } from '../hooks';
import { fmtNumber } from '../format';
import { dayKey } from '../journey/model';
import { APPS, describeStep } from './catalog';
import { stepTime, relativeTime } from './model';
import { monoLtr, UserLink, ContactValue, ApiErrorAlert } from '../components';

// ----------------------------------------------------------------------

const FIRST_PEOPLE = 5;
const FIRST_OCCURRENCES = 5;

// Latin names inside a Persian line keep their own order.
const ltr = (text) => `\u2066${text}\u2069`;

const phoneOf = (item) =>
  [
    APPS[item.app],
    item.version && `نسخه‌ی ${ltr(item.version)}`,
    item.device && ltr(item.device),
    item.os && `اندروید ${ltr(item.os)}`,
  ]
    .filter(Boolean)
    .join(' · ');

export function People({ people, total }) {
  const [all, setAll] = useState(false);
  const ids = people.map((person) => person.user_id);
  // Contacts are a separate, audited call; without them the ids still show.
  const contacts = useLoad(`contacts:${ids.join(',')}`, () => getContacts(ids)).data || {};
  const shown = all ? people : people.slice(0, FIRST_PEOPLE);

  if (!people.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        این گزارش‌ها شناسه‌ی کاربر ندارند.
      </Typography>
    );
  }
  return (
    <Stack spacing={1.5}>
      {shown.map((person) => (
        <Stack key={person.user_id} direction="row" gap={2} justifyContent="space-between">
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" columnGap={1.5} flexWrap="wrap" alignItems="center">
              {contacts[person.user_id]?.best && (
                <ContactValue contact={contacts[person.user_id]} />
              )}
              <UserLink userId={person.user_id} />
            </Stack>
            <Typography variant="caption" color="text.secondary" component="div">
              {phoneOf(person)}
            </Typography>
            <Link
              component={NextLink}
              href={paths.backOffice.journey(person.user_id, dayKey(person.last_at))}
              variant="body2"
            >
              آن روز چه کرد؟
            </Link>
          </Box>
          <Box sx={{ textAlign: 'end', whiteSpace: 'nowrap' }}>
            <Typography variant="body2">{fmtNumber(person.count)} بار</Typography>
            <Typography variant="caption" color="text.secondary">
              {relativeTime(person.last_at)}
            </Typography>
          </Box>
        </Stack>
      ))}
      {people.length > FIRST_PEOPLE && (
        <Button size="small" onClick={() => setAll(!all)} sx={{ alignSelf: 'flex-start' }}>
          {all ? 'کمتر' : `هر ${fmtNumber(total)} نفر`}
        </Button>
      )}
    </Stack>
  );
}

function Steps({ eventId, eventAt, server }) {
  // A server error has no steps of a person, only technical lines.
  const [technical, setTechnical] = useState(server);
  const { data, error, loading, reload } = useLoad(eventId, () => getProblemSteps(eventId));

  if (loading) return <LinearProgress sx={{ my: 1 }} />;
  if (error) return <ApiErrorAlert error={error} onRetry={reload} />;
  if (!data.available) {
    return (
      <Typography variant="body2" color="text.secondary">
        قدم‌های این مورد دیگر نگه داشته نشده است.
      </Typography>
    );
  }
  const rows = data.steps
    .map((step) => ({ ...step, plain: describeStep(step) }))
    .filter((step) => technical || step.plain);

  return (
    <Stack spacing={0.5} sx={{ py: 1 }}>
      {!rows.length && (
        <Typography variant="body2" color="text.secondary">
          پیش از این خطا چیزی ثبت نشده است.
        </Typography>
      )}
      {rows.map((step, index) => (
        <Stack key={index} direction="row" gap={1.5} sx={{ typography: 'body2' }}>
          <Box component="span" sx={{ width: 96, flexShrink: 0, color: 'text.secondary' }}>
            {stepTime(step.at, eventAt)}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            {step.plain && !technical ? (
              step.plain.text
            ) : (
              <Box component="span" sx={{ ...monoLtr, fontSize: 12, wordBreak: 'break-word' }}>
                {step.text}
              </Box>
            )}
          </Box>
        </Stack>
      ))}
      {data.steps.length > 0 && !server && (
        <Button
          size="small"
          color="inherit"
          onClick={() => setTechnical(!technical)}
          sx={{ alignSelf: 'flex-start' }}
        >
          {technical ? 'فقط کارهای کاربر' : 'همه‌ی جزئیات فنی'}
        </Button>
      )}
    </Stack>
  );
}

function Occurrence({ item }) {
  const server = item.source === 'server';
  const [open, setOpen] = useState(false);
  return (
    <Box
      sx={{ py: 1.25, borderBottom: 1, borderColor: 'divider', '&:last-of-type': { border: 0 } }}
    >
      <Stack direction="row" gap={1} justifyContent="space-between" alignItems="flex-start">
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" dir="auto" sx={{ wordBreak: 'break-word' }}>
            {item.detail || 'بدون توضیح'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {[relativeTime(item.at), phoneOf(item)].filter(Boolean).join(' · ')}
          </Typography>
        </Box>
        {item.source === 'task' ? (
          <Link
            component={NextLink}
            href={paths.backOffice.task(item.task_type, item.task_uid)}
            variant="body2"
            sx={{ whiteSpace: 'nowrap' }}
          >
            دیدن تسک
          </Link>
        ) : (
          <Button
            size="small"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            sx={{ flexShrink: 0 }}
          >
            {open ? 'بستن' : server ? 'جزئیات فنی' : 'قبلش چه شد؟'}
          </Button>
        )}
      </Stack>
      <Collapse in={open} unmountOnExit>
        <Steps eventId={item.event_id} eventAt={item.at} server={server} />
      </Collapse>
    </Box>
  );
}

export function Occurrences({ items }) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, FIRST_OCCURRENCES);
  return (
    <Box>
      {shown.map((item) => (
        <Occurrence key={item.event_id ?? item.task_uid} item={item} />
      ))}
      {items.length > FIRST_OCCURRENCES && (
        <Button size="small" onClick={() => setAll(!all)}>
          {all ? 'کمتر' : `${fmtNumber(items.length)} مورد آخر`}
        </Button>
      )}
    </Box>
  );
}
