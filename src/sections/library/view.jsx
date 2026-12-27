'use client';

import { toast } from 'sonner';
import { useMemo, useState, useEffect, useCallback, useDeferredValue } from 'react';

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
import { MadePane } from './made-pane';
import { SourcesPane } from './sources-pane';
import { ALL, scopeOf, MAX_PICKED, visibleSources } from './library-model';

// ----------------------------------------------------------------------

const PANES = ['sources', 'ask', 'made'];

export function LibraryView() {
  const { t, currentLang } = useTranslate();
  const locale = currentLang?.value === 'fa' ? 'fa-IR' : 'en-US';
  const number = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const isWide = useMediaQuery((theme) => theme.breakpoints.up('lg'));

  const [data, setData] = useState(null); // { libraries, sources }
  const [failed, setFailed] = useState(false);
  const [library, setLibrary] = useState(ALL);
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState(new Set());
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

  const deferredSearch = useDeferredValue(search);
  const inLibrary = useMemo(
    () => visibleSources(data?.sources ?? [], { library }),
    [data, library]
  );
  const visible = useMemo(
    () => visibleSources(inLibrary, { search: deferredSearch }),
    [inLibrary, deferredSearch]
  );
  const libraryName = (id) => {
    const found = data?.libraries.find((l) => l.id === id);
    return found?.is_default ? t('libraryPage.mainLibrary') : (found?.name ?? '');
  };

  /** "from 3 files", "from the library X", or "from everything". */
  const scopeLabel = (scope) => {
    if (scope?.source_ids) {
      return t('libraryPage.fromFiles', { n: number.format(scope.source_ids.length) });
    }
    if (scope?.library_id) {
      return t('libraryPage.fromLibrary', { name: libraryName(scope.library_id) });
    }
    return t('libraryPage.fromAll');
  };

  const scope = scopeOf({ picked, library, canScope: agent.canScope });

  const ask = (text, extra = {}) => {
    const kind = Object.keys(scope ?? {})[0];
    track('library_asked', {
      scope: { source_ids: 'files', library_id: 'library' }[kind] ?? 'all',
      files: picked.size,
      again: agent.messages.findLast((m) => m.role === 'user')?.text === text,
      ...extra,
    });
    agent.ask(text, scope ?? undefined);
    setPane('ask');
  };

  const open = (id, second = null) => {
    const source = data?.sources.find((s) => s.id === id && !s.deleted);
    track('library_file_opened', { found: !!source, timed: second !== null });
    if (source) setReading({ source, second });
    else toast.info(t('libraryPage.fileMissing'));
  };

  const togglePick = (id) =>
    setPicked((old) => {
      const next = new Set(old);
      if (!next.delete(id) && next.size < MAX_PICKED) next.add(id);
      return next;
    });

  const panes = {
    sources: (
      <SourcesPane
        sources={visible}
        total={inLibrary.length}
        search={search}
        onSearch={setSearch}
        picked={picked}
        onPick={togglePick}
        onClear={() => setPicked(new Set())}
        canPick={agent.canScope}
        onOpen={open}
        locale={locale}
      />
    ),
    ask: (
      <ChatPane
        agent={agent}
        askLabel={t('libraryPage.askFrom', { from: scopeLabel(scope) })}
        // Only a limited question says what it read: the server's own word.
        scopeLabelOf={(used) => (used ? scopeLabel(used) : '')}
        onAsk={ask}
        onOpen={open}
      />
    ),
    made: (
      <MadePane
        agent={agent}
        canMake={agent.canScope && picked.size > 0 && agent.status === 'ready'}
        onMake={(kind) => ask(t(`libraryPage.orders.${kind}`), { make: kind })}
      />
    ),
  };

  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>
        {t('libraryPage.title')}
      </Typography>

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
        <Stack alignItems="center" sx={{ py: 8 }}>
          <CircularProgress aria-label={t('libraryPage.reading')} />
        </Stack>
      )}

      {data && (
        <>
          {data.libraries.length > 1 && (
            <Tabs
              value={library}
              onChange={(_, value) => {
                // A file picked in another library would be asked without being seen.
                setPicked(new Set());
                setLibrary(value);
              }}
              variant="scrollable"
              allowScrollButtonsMobile
              aria-label={t('libraryPage.libraries')}
              sx={{ mb: 2 }}
            >
              <Tab value={ALL} label={t('libraryPage.all')} />
              {data.libraries.map((l) => (
                <Tab key={l.id} value={l.id} label={libraryName(l.id)} />
              ))}
            </Tabs>
          )}
          {!isWide && (
            <Tabs
              value={pane}
              onChange={(_, value) => setPane(value)}
              variant="fullWidth"
              aria-label={t('libraryPage.title')}
              sx={{ mb: 2 }}
            >
              {PANES.map((id) => (
                <Tab key={id} value={id} label={t(`libraryPage.panes.${id}`)} />
              ))}
            </Tabs>
          )}
          <Box
            sx={{
              gap: 2,
              display: 'grid',
              // The rest: header, title, tabs, and the floating button below.
              height: { xs: 'calc(100dvh - 335px)', lg: 'calc(100dvh - 275px)' },
              minHeight: 380,
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '300px minmax(0, 1fr) 240px' },
              gridTemplateRows: 'minmax(0, 1fr)',
            }}
          >
            {PANES.filter((id) => isWide || id === pane).map((id) => (
              <Card
                key={id}
                component="section"
                aria-label={t(`libraryPage.panes.${id}`)}
                sx={{ p: 2, minHeight: 0, display: 'flex', flexDirection: 'column' }}
              >
                {isWide && (
                  <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>
                    {t(`libraryPage.panes.${id}`)}
                  </Typography>
                )}
                <Box sx={{ flexGrow: 1, minHeight: 0 }}>{panes[id]}</Box>
              </Card>
            ))}
          </Box>
        </>
      )}

      {reading && (
        <Reader
          key={`${reading.source.id}@${reading.second}`}
          source={reading.source}
          second={reading.second}
          onClose={() => setReading(null)}
        />
      )}
    </DashboardContent>
  );
}
