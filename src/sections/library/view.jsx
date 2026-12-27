'use client';

import { toast } from 'sonner';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import CircularProgress from '@mui/material/CircularProgress';

import { track } from 'src/lib/track';
import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';
import { listSources, listLibraries } from 'src/lib/toolkit/library';

import { Reader } from './reader';
import { useAgent } from './use-agent';
import { ChatPane } from './chat-pane';
import { OrdersPane } from './orders-pane';
import { SourcesPane } from './sources-pane';
import { withFiles, MAX_GIVEN } from './library-model';

// ----------------------------------------------------------------------

const EMPTY = { text: '', files: [] };
// The rest of the height: header, title, tabs, and the floating button below.
const HEIGHT = { xs: 'calc(100dvh - 335px)', lg: 'calc(100dvh - 225px)' };

/** Mirza, the agent, on the web: work is given here; the files are its material. */
export function LibraryView() {
  const { t, currentLang } = useTranslate();
  const locale = currentLang?.value === 'fa' ? 'fa-IR' : 'en-US';
  const isWide = useMediaQuery((theme) => theme.breakpoints.up('lg'));

  const [data, setData] = useState(null); // { libraries, sources }
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState(EMPTY);
  const [pane, setPane] = useState('ask');
  const [reading, setReading] = useState(null); // { source, second }
  const agent = useAgent();

  const load = useCallback(async () => {
    const startedAt = Date.now();
    setFailed(false);
    try {
      const [libraries, sources] = await Promise.all([listLibraries(), listSources()]);
      setData({ libraries: libraries.filter((l) => !l.archived), sources });
      track('library_opened', {
        ok: true,
        files: sources.length,
        libraries: libraries.length,
        ms: Date.now() - startedAt,
      });
    } catch {
      setFailed(true);
      track('library_opened', { ok: false, ms: Date.now() - startedAt });
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const send = () => {
    const text = withFiles(draft.text.trim(), draft.files);
    track('library_asked', {
      files: draft.files.length,
      again: agent.messages.findLast((m) => m.role === 'user' && !m.order)?.text === text,
    });
    agent.ask(text);
    setDraft(EMPTY);
  };

  const open = (id, second = null) => {
    const source = data?.sources.find((s) => s.id === id && !s.deleted);
    track('library_file_opened', { found: !!source, timed: second !== null });
    if (source) setReading({ source, second });
    else toast.info(t('libraryPage.fileMissing'));
  };

  const give = (file) => {
    setDraft((old) =>
      old.files.length >= MAX_GIVEN || old.files.some((f) => f.id === file.id)
        ? old
        : { ...old, files: [...old.files, file] }
    );
    setReading(null);
    setPane('ask');
  };
  const canGive = agent.status !== 'none';

  const panes = {
    ask: (
      <ChatPane
        agent={agent}
        draft={draft}
        onDraft={setDraft}
        onSend={send}
        onOpen={open}
        locale={locale}
      />
    ),
    // An older agent has no standing orders: then nothing is promised.
    ...(agent.orders && {
      orders: (
        <OrdersPane
          agent={agent}
          onExample={(text) => {
            setDraft((old) => ({ ...old, text }));
            setPane('ask');
          }}
        />
      ),
    }),
    sources: (
      <>
        {failed && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={load}>
                {t('libraryPage.again')}
              </Button>
            }
          >
            {t('libraryPage.loadFailed')}
          </Alert>
        )}
        {!data && !failed && (
          <Stack alignItems="center" sx={{ py: 4 }}>
            <CircularProgress size={24} aria-label={t('libraryPage.reading')} />
          </Stack>
        )}
        {data && (
          <SourcesPane
            data={data}
            libraryName={(l) => (l.is_default ? t('libraryPage.mainLibrary') : l.name)}
            onOpen={open}
            onGive={canGive ? give : undefined}
            locale={locale}
          />
        )}
      </>
    ),
  };

  const card = (id, sx) => (
    <Card
      key={id}
      component="section"
      aria-label={t(`libraryPage.panes.${id}`)}
      sx={{ p: 2, minHeight: 0, display: 'flex', flexDirection: 'column', ...sx }}
    >
      {isWide && id !== 'ask' && (
        <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
          {t(`libraryPage.panes.${id}`)}
        </Typography>
      )}
      <Box sx={{ flexGrow: 1, minHeight: 0, ...(id === 'orders' && { overflowY: 'auto' }) }}>
        {panes[id]}
      </Box>
    </Card>
  );

  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>
        {t('libraryPage.title')}
      </Typography>

      {isWide ? (
        <Box
          sx={{
            gap: 2,
            height: HEIGHT,
            minHeight: 480,
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 340px',
            gridTemplateRows: 'minmax(0, 1fr)',
          }}
        >
          {card('ask')}
          <Stack spacing={2} sx={{ minHeight: 0 }}>
            {panes.orders && card('orders', { flexShrink: 0, maxHeight: '45%' })}
            {card('sources', { flexGrow: 1 })}
          </Stack>
        </Box>
      ) : (
        <>
          <Tabs
            value={panes[pane] ? pane : 'ask'}
            onChange={(_, value) => setPane(value)}
            variant="fullWidth"
            aria-label={t('libraryPage.title')}
            sx={{ mb: 2 }}
          >
            {Object.keys(panes).map((id) => (
              <Tab key={id} value={id} label={t(`libraryPage.panes.${id}`)} />
            ))}
          </Tabs>
          {card(panes[pane] ? pane : 'ask', { height: HEIGHT, minHeight: 380 })}
        </>
      )}

      {reading && (
        <Reader
          key={`${reading.source.id}@${reading.second}`}
          source={reading.source}
          second={reading.second}
          onClose={() => setReading(null)}
          onGive={canGive ? give : undefined}
        />
      )}
    </DashboardContent>
  );
}
