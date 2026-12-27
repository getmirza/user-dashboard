import remarkGfm from 'remark-gfm';
import { useRef, useState, useEffect } from 'react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { useTranslate } from 'src/locales';

import { isWorking, parseFileLink } from './library-model';

// ----------------------------------------------------------------------

/** Keep `file:` links for our own handler; every other address is cleaned. */
const urlTransform = (url) => (parseFileLink(url) ? url : defaultUrlTransform(url));

function Answer({ text, onOpen }) {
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
}

function Question({ message, scopeLabel, onRetry }) {
  const { t } = useTranslate();
  return (
    <Box sx={{ alignSelf: 'flex-start', maxWidth: 0.9 }}>
      <Box sx={{ px: 1.75, py: 1, borderRadius: 1.5, bgcolor: 'background.neutral' }}>
        <Typography dir="auto" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {message.text}
        </Typography>
      </Box>
      {scopeLabel && (
        <Typography variant="caption" color="text.secondary">
          {scopeLabel}
        </Typography>
      )}
      {(message.state === 'local' || isWorking(message)) && (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }} role="status">
          <CircularProgress size={14} />
          <Typography variant="body2" color="text.secondary">
            {t('libraryPage.thinking')}
          </Typography>
        </Stack>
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
          {t(message.reason === 'no_credit' ? 'libraryPage.noCredit' : 'libraryPage.failed')}
        </Alert>
      )}
    </Box>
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
      <Typography dir="auto">{message.text}</Typography>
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

export function ChatPane({ agent, askLabel, scopeLabelOf, onAsk, onOpen }) {
  const { t } = useTranslate();
  const [text, setText] = useState('');
  const list = useRef(null);
  const count = agent.messages.length;

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [count]);

  if (agent.status === 'none') {
    return <Alert severity="info">{t('libraryPage.noAgent')}</Alert>;
  }

  const send = () => {
    const question = text.trim();
    if (!question) return;
    setText('');
    onAsk(question);
  };

  return (
    <Stack spacing={1.5} sx={{ height: 1, minHeight: 0 }}>
      <Stack
        ref={list}
        role="log"
        spacing={2}
        sx={{ flexGrow: 1, overflowY: 'auto', minHeight: 160 }}
      >
        {agent.status === 'loading' && <CircularProgress size={22} sx={{ m: 'auto' }} />}
        {agent.status === 'ready' && !count && (
          <Typography color="text.secondary">{t('libraryPage.start')}</Typography>
        )}
        {agent.messages.map((m) => {
          if (m.role === 'user') {
            return (
              <Question
                key={m.ref}
                message={m}
                scopeLabel={scopeLabelOf(m.scope)}
                onRetry={agent.retry}
              />
            );
          }
          if (m.kind === 'confirm') {
            return <Confirm key={m.ref} message={m} onAnswer={agent.answer} />;
          }
          // Made files are listed in their own pane.
          return m.kind === 'file' ? null : <Answer key={m.ref} text={m.text} onOpen={onOpen} />;
        })}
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
      <Stack direction="row" spacing={1} alignItems="flex-end">
        <TextField
          fullWidth
          multiline
          maxRows={5}
          size="small"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send();
            }
          }}
          placeholder={askLabel}
          slotProps={{
            htmlInput: { 'aria-label': askLabel, maxLength: 20_000, dir: 'auto' },
          }}
        />
        <Button variant="contained" onClick={send} disabled={!text.trim()}>
          {t('libraryPage.ask')}
        </Button>
      </Stack>
    </Stack>
  );
}
