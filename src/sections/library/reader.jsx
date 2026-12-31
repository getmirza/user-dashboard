import { memo, useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import useMediaQuery from '@mui/material/useMediaQuery';
import LinearProgress from '@mui/material/LinearProgress';

import { track } from 'src/lib/track';
import { useTranslate } from 'src/locales';
import { CONFIG } from 'src/global-config';
import { readSourceText } from 'src/lib/toolkit/library';

import { MarkdownRenderer } from 'src/components/markdown/markdown-renderer';

import { mediaUidOfRef } from '../files/file-rows';
import { clock, sentenceAt } from './library-model';

// ----------------------------------------------------------------------

/** Read every page of the text; `onPage` gets what is there so far. */
async function readAll(id, onPage, isCurrent) {
  let offset = 0;
  let segments = [];
  let text = '';
  while (offset !== null && isCurrent()) {
    const page = await readSourceText(id, offset);
    segments = segments.concat(page.segments ?? []);
    text += page.text ?? '';
    // Never ask for the same page twice.
    offset = page.next_offset > offset ? page.next_offset : null;
    if (isCurrent()) onPage({ state: page.text_state, segments, text, whole: offset === null });
  }
}

// Memoised: a long recording has thousands of sentences.
const Sentence = memo(({ segment, on, onPlay }) => (
  <ButtonBase
    onClick={() => onPlay(segment.start)}
    aria-current={on || undefined}
    sx={{
      gap: 1.5,
      px: 1,
      py: 0.75,
      width: 1,
      borderRadius: 1,
      textAlign: 'start',
      alignItems: 'baseline',
      justifyContent: 'flex-start',
      bgcolor: on ? 'action.selected' : 'transparent',
    }}
  >
    <Typography variant="caption" color="primary" dir="ltr" sx={{ flexShrink: 0 }}>
      {clock(segment.start)}
    </Typography>
    <Typography component="span" dir="auto" sx={{ overflowWrap: 'anywhere' }}>
      {segment.text}
    </Typography>
  </ButtonBase>
));

/** One library item: its text, its sound, and the moment an answer pointed at. */
export function Reader({ source, second, onClose, onGive }) {
  const { t } = useTranslate();
  const fullScreen = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const [content, setContent] = useState(null);
  const [failed, setFailed] = useState(false);
  const [noSound, setNoSound] = useState(false);
  const [now, setNow] = useState(second ?? -1);
  const [round, setRound] = useState(0);
  const player = useRef(null);
  const list = useRef(null);
  const arrived = useRef(false);

  useEffect(() => {
    let current = true;
    setFailed(false);
    readAll(source.id, setContent, () => current).catch((error) => {
      if (!current) return;
      setFailed(true);
      track('library_text_failed', { status: error?.response?.status ?? 0, retry: round > 0 });
    });
    return () => {
      current = false;
    };
  }, [source.id, round]);

  const uid = source.kind === 'recording' ? mediaUidOfRef(source.media_ref) : null;
  const segments = content?.segments ?? [];
  const at = sentenceAt(segments, now);
  // The moment may be on a page that is still on its way.
  const reached = second !== null && (content?.whole || segments.at(-1)?.start >= second);

  useEffect(() => {
    if (!reached || arrived.current) return;
    arrived.current = true;
    list.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
  }, [reached]);

  const play = useCallback((seconds) => {
    setNow(seconds);
    if (!player.current) return;
    player.current.currentTime = seconds;
    player.current.play().catch(() => {}); // the browser may want a tap first
  }, []);

  const name = source.title || source.url || t('libraryPage.untitled');
  const empty = content?.whole && !segments.length && !content.text;

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="md"
      fullScreen={fullScreen}
      aria-labelledby="library-reader"
    >
      <DialogTitle id="library-reader" sx={{ overflowWrap: 'anywhere' }}>
        <bdi>{name}</bdi>
      </DialogTitle>
      {uid && !noSound && (
        <Box sx={{ px: 3, pb: 1 }} dir="ltr">
          <Box
            component="audio"
            ref={player}
            controls
            preload="metadata"
            src={`${CONFIG.mediaUrl}/f/${uid}`}
            aria-label={t('libraryPage.sound')}
            onLoadedMetadata={(event) => {
              if (second === null) return;
              event.currentTarget.currentTime = second;
              event.currentTarget.play().catch(() => {}); // the browser may want a tap first
            }}
            onTimeUpdate={(event) => setNow(event.currentTarget.currentTime)}
            onError={() => {
              setNoSound(true);
              track('library_sound_failed', {});
            }}
            sx={{ width: 1 }}
          />
        </Box>
      )}
      <DialogContent dividers>
        {source.url && (
          <Link href={source.url} target="_blank" rel="noreferrer" dir="ltr">
            {t('libraryPage.openLink')}
          </Link>
        )}
        {(noSound || (source.kind === 'recording' && !uid)) && (
          <Alert severity="info" sx={{ mb: 2 }}>
            {t('libraryPage.noSound')}
          </Alert>
        )}
        {!content?.whole && !failed && <LinearProgress aria-label={t('libraryPage.reading')} />}
        {failed && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => setRound(round + 1)}>
                {t('libraryPage.again')}
              </Button>
            }
          >
            {t('libraryPage.textFailed')}
          </Alert>
        )}
        {empty && (
          <Typography color="text.secondary">
            {t(`libraryPage.texts.${content.state === 'pending' ? 'pending' : 'none'}`)}
          </Typography>
        )}
        <div ref={list}>
          {segments.map((segment, index) => (
            <Sentence
              key={`${segment.start}-${index}`}
              segment={segment}
              on={index === at}
              onPlay={play}
            />
          ))}
        </div>
        {content?.text && (
          <MarkdownRenderer content={content.text} allowHtml={false} allowImages={false} />
        )}
      </DialogContent>
      <DialogActions>
        {onGive && source.state === 'text_ready' && (
          <Button variant="contained" onClick={() => onGive({ id: source.id, name })}>
            {t('libraryPage.giveShort')}
          </Button>
        )}
        <Button onClick={onClose}>{t('libraryPage.close')}</Button>
      </DialogActions>
    </Dialog>
  );
}
