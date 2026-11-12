'use client';

import NextLink from 'next/link';
import { useState } from 'react';

import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';

import { getTask } from 'src/lib/toolkit/backoffice';

import { useLoad } from '../hooks';
import { BackOfficeShell } from '../shell';
import { NoteForm, AdminNotes } from './notes';
import { labelOf, TASK_TYPE_OPTIONS } from '../labels';
import { monoLtr, SectionCard, ApiErrorAlert } from '../components';
import {
  CostSection,
  InputSection,
  TraceSection,
  ResultSection,
  FeedbackSection,
  OverviewSection,
  TimelineSection,
} from './sections';

// ----------------------------------------------------------------------

export function TaskDetailView({ type, uid }) {
  const { data, error, loading, reload } = useLoad(`${type}:${uid}`, () => getTask(type, uid));
  // A saved note is added here, not by reloading: a reload would write another view entry to the audit log.
  const [savedNotes, setSavedNotes] = useState([]);

  return (
    <BackOfficeShell
      title={`تسک: ${labelOf(TASK_TYPE_OPTIONS, type)}`}
      subtitle={
        <Typography component="span" sx={monoLtr}>
          {uid}
        </Typography>
      }
      actions={
        <Button component={NextLink} href={paths.backOffice.tasks} variant="outlined" size="small">
          بازگشت به فهرست
        </Button>
      }
    >
      <Alert severity="info">
        هر بار این صفحه باز می‌شود، همراه با نام شما و زمان آن در گزارش دسترسی ثبت می‌شود.
      </Alert>

      <ApiErrorAlert error={error} onRetry={reload} />
      {loading && !data && <LinearProgress />}

      {data && (
        <Stack spacing={2.5}>
          <OverviewSection row={data.row} />
          <InputSection input={data.input} />
          <ResultSection result={data.result} />
          <TimelineSection timeline={data.timeline} />
          <TraceSection events={data.trace_events} />
          <CostSection cost={data.cost} />
          <FeedbackSection feedback={data.feedback} />
          <SectionCard title="یادداشت‌های ادمین">
            <Stack spacing={2.5}>
              <AdminNotes notes={[...savedNotes, ...data.admin_notes]} />
              <NoteForm
                taskType={type}
                uid={uid}
                onSaved={(saved) => setSavedNotes((prev) => [saved, ...prev])}
              />
            </Stack>
          </SectionCard>
        </Stack>
      )}
    </BackOfficeShell>
  );
}
