import { toast } from 'sonner';
import remarkGfm from 'remark-gfm';
import { memo, useRef, useMemo, useState, useEffect } from 'react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { track } from 'src/lib/track';
import { useTranslate } from 'src/locales';
import { CONFIG } from 'src/global-config';
import { downloadAgentFile } from 'src/lib/agent/agent';

import { Iconify } from 'src/components/iconify';

import { isWorking, splitFiles, failureText, parseFileLink } from './library-model';

// ----------------------------------------------------------------------

/** Keep `file:` links for our own handler; every other address is cleaned. */
const urlTransform = (url) => (parseFileLink(url) ? url : defaultUrlTransform(url));

// Memoised, like the questions: typing must not draw a long talk again.
const Answer = memo(({ text, onOpen }) => {
  const components = {
    a: ({ href, children }) => {
      const file = parseFileLink(href);
      return file ? (
        <Link
          component="button"
          type="button"
          onClick={() => onOpen(file.id, file.second)}
          sx={{ font: 'inherit', verticalAlign: 'baseline', textAlign: 'start' }}
        >
          {children}
        </Link>
      ) : (
        <Link href={href} target="_blank" rel="noreferrer">
          {children}
        </Link>
      );
    },
  };
  return (
    <Box
      dir="auto"
      sx={{ lineHeight: 1.9, overflowWrap: 'anywhere', '& p': { my: 1 }, '& table': { width: 1 } }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={urlTransform}
        components={components}
        // A picture address could carry the user's words out without a tap.
        disallowedElements={['img']}
      >
        {text}
      </ReactMarkdown>
    </Box>
  );
});

/** "Read", "Searched the files", "Ordered: minutes" and what it was about. */
function Step({ step, onOpen }) {
  const { t } = useTranslate();
  const [, kind] = /^make_(.+)$/.exec(step.tool) ?? [];
  const what = kind && t([`libraryPage.made.${kind}`, 'libraryPage.made.other']);
  return (
    <Typography component="li" variant="body2" color="text.secondary">
      {/* A tool this page does not know yet: said, never its code name. */}
      {t([`libraryPage.did.${kind ? 'make' : step.tool}`, 'libraryPage.did.other'], { what })}
      {step.about && ': '}
      {step.file ? (
        <Link component="button" type="button" variant="body2" onClick={() => onOpen(step.file)}>
          <bdi>{step.about}</bdi>
        </Link>
      ) : (
        <bdi>{step.about}</bdi>
      )}
      {step.state === 'failed' && ` (${t('libraryPage.did.failed')})`}
    </Typography>
  );
}

/** What the user asked, or a standing order started, and how Mirza works on it. */
const Work = memo(({ message, live, number, onOpen, onRetry }) => {
  const { t } = useTranslate();
  const [open, setOpen] = useState(false);
  const working = message.state === 'local' || isWorking(message);
  const steps = (working ? live?.steps : message.steps) ?? [];
  const failure = failureText(message.reason);

  return (
    <Box sx={{ alignSelf: 'flex-start', maxWidth: 0.9, minWidth: 0 }}>
      {message.order && (
        <Typography variant="caption" color="text.secondary">
          {t('libraryPage.standing')}
        </Typography>
      )}
      <Typography
        dir="auto"
        sx={{
          py: 1,
          px: 1.75,
          borderRadius: 1.5,
          bgcolor: 'background.neutral',
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
        }}
      >
        {splitFiles(message.text).map((piece, index) =>
          piece.id ? (
            <Link
              key={index}
              component="button"
              type="button"
              onClick={() => onOpen(piece.id, piece.second)}
              sx={{ font: 'inherit', verticalAlign: 'baseline', textAlign: 'start' }}
            >
              <bdi>{piece.name}</bdi>
            </Link>
          ) : (
            piece
          )
        )}
      </Typography>
      {working && (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }} role="status">
          <CircularProgress size={14} />
          <Typography variant="body2" color="text.secondary">
            {t('libraryPage.working')}
          </Typography>
        </Stack>
      )}
      {!working && steps.length > 0 && (
        <Button
          size="small"
          color="inherit"
          aria-expanded={open}
          onClick={() => {
            if (!open) track('agent_steps_opened', { steps: steps.length });
            setOpen(!open);
          }}
          sx={{ color: 'text.secondary', fontWeight: 'normal' }}
        >
          {t('libraryPage.steps', { n: number.format(steps.length) })}
        </Button>
      )}
      {(working || open) && steps.length > 0 && (
        <Box component="ol" sx={{ m: 0, ps: 3 }}>
          {steps.map((step, index) => (
            <Step key={index} step={step} onOpen={onOpen} />
          ))}
        </Box>
      )}
      {['not_meant', 'switched_off'].includes(message.reason) && (
        <Typography variant="body2" color="text.secondary">
          {t(message.reason === 'not_meant' ? 'libraryPage.notMeant' : 'libraryPage.switchedOff')}
        </Typography>
      )}
      {message.state === 'failed' && (
        <Alert
          severity="error"
          sx={{ mt: 1 }}
          action={
            <Button color="inherit" size="small" onClick={() => onRetry(message)}>
              {t('libraryPage.again')}
            </Button>
          }
        >
          {t(`libraryPage.${failure}`)}{' '}
          {failure === 'noCredit' && (
            <Link component={RouterLink} href={paths.dashboard.billing} color="inherit">
              {t('libraryPage.buy')}
            </Link>
          )}
        </Alert>
      )}
    </Box>
  );
});

/** A finished file, where the talk is: that is where it was asked for. */
function Made({ message }) {
  const { t } = useTranslate();
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    const kind = message.file?.kind ?? '';
    try {
      const url = URL.createObjectURL(await downloadAgentFile(message.ref));
      const link = document.createElement('a');
      link.href = url;
      link.download = message.title || 'file';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      track('library_output_opened', { kind, ok: true });
    } catch {
      track('library_output_opened', { kind, ok: false });
      toast.error(t('libraryPage.downloadFailed'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button
      variant="outlined"
      color="inherit"
      onClick={download}
      disabled={busy}
      startIcon={busy ? <CircularProgress size={16} /> : <Iconify icon="solar:download-bold" />}
      sx={{ alignSelf: 'flex-start', textAlign: 'start', overflowWrap: 'anywhere' }}
    >
      <bdi>{message.title || t('libraryPage.untitled')}</bdi>
    </Button>
  );
}

function Confirm({ message, onAnswer }) {
  const { t } = useTranslate();
  const [state, setState] = useState('idle');
  const tap = async (yes) => {
    setState('sending');
    try {
      await onAnswer(message.ref, yes);
    } catch {
      setState('failed');
    }
  };
  return (
    <Alert severity="info" icon={false}>
      <Typography dir="auto" sx={{ whiteSpace: 'pre-wrap' }}>
        {message.text}
      </Typography>
      {message.state === 'open' && (
        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          <Button
            variant="contained"
            size="small"
            disabled={state === 'sending'}
            onClick={() => tap(true)}
          >
            {t('libraryPage.yes')}
          </Button>
          <Button size="small" disabled={state === 'sending'} onClick={() => tap(false)}>
            {t('libraryPage.no')}
          </Button>
        </Stack>
      )}
      {state === 'failed' && (
        <Typography variant="caption" color="error">
          {t('libraryPage.notSent')}
        </Typography>
      )}
    </Alert>
  );
}

// ----------------------------------------------------------------------

const JOBS = ['meeting', 'tasks', 'compare'];

/**
 * The talk with Mirza: work is given here, seen going on, and handed back.
 * `draft` is the message being written: { text, files: [{ id, name }] }.
 */
export function ChatPane({ agent, draft, onDraft, onSend, onOpen, locale }) {
  const { t } = useTranslate();
  const list = useRef(null);
  const number = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const count = agent.messages.length;

  // Follow the end of the talk, new steps too, unless the user has gone up to read.
  const follow = useRef(true);
  useEffect(() => {
    if (follow.current) list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [count, agent.now, agent.jobs.length]);

  if (agent.status === 'none') {
    return (
      <Alert severity="info">
        {t('libraryPage.noAgent')}
        <Box component="ul" sx={{ my: 1, ps: 2.5 }}>
          {['telegram', 'bale', 'neither'].map((who) => (
            <li key={who}>{t(`libraryPage.connect.${who}`)}</li>
          ))}
        </Box>
        <Link
          href={CONFIG.telegramBotUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => track('agent_bot_link', {})}
        >
          {t('libraryPage.openBot')}
        </Link>
      </Alert>
    );
  }

  const ready = !!draft.text.trim();
  const send = () => {
    if (!ready) return;
    follow.current = true;
    onSend();
  };

  return (
    <Stack spacing={1.5} sx={{ height: 1, minHeight: 0 }}>
      <Stack
        ref={list}
        role="log"
        onScroll={({ currentTarget: el }) => {
          follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        spacing={2}
        sx={{ flexGrow: 1, overflowY: 'auto', minHeight: 160 }}
      >
        {agent.status === 'loading' && <CircularProgress size={22} sx={{ m: 'auto' }} />}
        {agent.status === 'ready' && !count && (
          <Stack spacing={1} alignItems="flex-start">
            <Typography color="text.secondary">{t('libraryPage.start')}</Typography>
            {JOBS.map((id) => (
              <Button
                key={id}
                variant="outlined"
                color="inherit"
                onClick={() => onDraft({ ...draft, text: t(`libraryPage.jobs.${id}`) })}
                sx={{ textAlign: 'start' }}
              >
                {t(`libraryPage.jobs.${id}`)}
              </Button>
            ))}
          </Stack>
        )}
        {agent.messages.map((m) => {
          if (m.role === 'user') {
            return (
              <Work
                key={m.ref}
                message={m}
                live={agent.now?.ref === m.ref ? agent.now : null}
                number={number}
                onOpen={onOpen}
                onRetry={agent.retry}
              />
            );
          }
          if (m.kind === 'confirm') {
            return <Confirm key={m.ref} message={m} onAnswer={agent.answer} />;
          }
          return m.kind === 'file' ? (
            <Made key={m.ref} message={m} />
          ) : (
            <Answer key={m.ref} text={m.text} onOpen={onOpen} />
          );
        })}
        {agent.jobs.map((job) => (
          <Typography key={job.id} variant="body2" color="text.secondary" role="status">
            {t('libraryPage.making', { what: job.label, title: job.title })}
          </Typography>
        ))}
      </Stack>
      {agent.status === 'down' && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={agent.sync}>
              {t('libraryPage.again')}
            </Button>
          }
        >
          {t('libraryPage.down')}
        </Alert>
      )}
      {draft.files.length > 0 && (
        <Stack direction="row" flexWrap="wrap" gap={1}>
          {draft.files.map((file) => (
            <Button
              key={file.id}
              size="small"
              variant="soft"
              color="inherit"
              aria-label={t('libraryPage.ungive', { name: file.name })}
              endIcon={<Iconify width={14} icon="mingcute:close-line" />}
              onClick={() =>
                onDraft({ ...draft, files: draft.files.filter((f) => f.id !== file.id) })
              }
              sx={{ maxWidth: 1 }}
            >
              <Box component="bdi" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {file.name}
              </Box>
            </Button>
          ))}
        </Stack>
      )}
      <Stack direction="row" spacing={1} alignItems="flex-end">
        <TextField
          fullWidth
          multiline
          maxRows={5}
          size="small"
          value={draft.text}
          onChange={(event) => onDraft({ ...draft, text: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send();
            }
          }}
          placeholder={t('libraryPage.say')}
          slotProps={{
            htmlInput: { 'aria-label': t('libraryPage.say'), maxLength: 18_000, dir: 'auto' },
          }}
        />
        <Button variant="contained" onClick={send} disabled={!ready}>
          {t('libraryPage.send')}
        </Button>
      </Stack>
      <Typography variant="caption" color="text.secondary">
        {t('libraryPage.costs')}
      </Typography>
    </Stack>
  );
}
