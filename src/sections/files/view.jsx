'use client';

import { toast } from 'sonner';
import { useRef, useMemo, useState, useEffect, useCallback, useDeferredValue } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import LinearProgress from '@mui/material/LinearProgress';
import TablePagination from '@mui/material/TablePagination';

import { track } from 'src/lib/track';
import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';
import { listSources, listLibraries } from 'src/lib/toolkit/library';
import { deleteFile, listAllFiles, filePublicUrl } from 'src/lib/media';

import { Iconify } from 'src/components/iconify';

import { FilesToolbar } from './files-toolbar';
import { FilesUploadDialog } from './upload-dialog';
import { FilesTable, firstSortDir } from './files-table';
import {
  TYPES,
  buildRows,
  groupRows,
  SORT_VALUE,
  NO_LIBRARY,
  ALL_LIBRARIES,
  filterAndSort,
} from './file-rows';

// ----------------------------------------------------------------------

const NO_FILTERS = { search: '', type: '', size: '', date: '' };
const DEFAULT_VIEW = {
  ...NO_FILTERS,
  library: ALL_LIBRARIES,
  groupBy: '',
  sortBy: 'date',
  sortDir: 'desc',
};
const GROUPS = ['library', 'type', 'date', 'size', 'name'];

// Kept for the tab, so coming back from a file shows the same list. The search
// text is not kept.
const VIEW_KEY = 'files-view';

function readSavedView() {
  try {
    const saved = { ...DEFAULT_VIEW, ...JSON.parse(sessionStorage.getItem(VIEW_KEY)) };
    // Saved by another version of the page: start over.
    if (!SORT_VALUE[saved.sortBy] || !['', ...GROUPS].includes(saved.groupBy)) return DEFAULT_VIEW;
    return saved;
  } catch {
    return DEFAULT_VIEW;
  }
}

function saveView({ search, ...view }) {
  try {
    sessionStorage.setItem(VIEW_KEY, JSON.stringify(view));
  } catch {
    // Private mode: the choice lives until the page closes.
  }
}

async function loadLibraries() {
  const [libraries, sources] = await Promise.all([listLibraries(), listSources()]);
  return { libraries, sources };
}

const NO_LIBRARIES = { libraries: [], sources: [] };

// Files are shown without their libraries when those take longer than this.
const LIBRARIES_WAIT_MS = 3000;

// ----------------------------------------------------------------------

export function FilesView() {
  const { t, currentLang } = useTranslate();
  const locale = currentLang?.value === 'fa' ? 'fa-IR' : 'en-US';

  const [files, setFiles] = useState([]);
  const [total, setTotal] = useState(0);
  const [{ libraries, sources }, setLibraryData] = useState(NO_LIBRARIES);
  const [status, setStatus] = useState('loading'); // loading | rest | ready
  const [problem, setProblem] = useState(null); // failed | partial
  const [librariesFailed, setLibrariesFailed] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [view, setView] = useState(DEFAULT_VIEW);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);

  /** Breadcrumb trail: [{ uid, name }] — empty means root */
  const [folderStack, setFolderStack] = useState([]);
  const currentFolderId = folderStack.at(-1)?.uid ?? null;

  const loadId = useRef(0);
  // Files deleted here: a list that was read before the delete still has them.
  const deletedUids = useRef(new Set());

  const load = useCallback(async () => {
    loadId.current += 1;
    const id = loadId.current;
    const isCurrent = () => id === loadId.current;
    const startedAt = Date.now();
    setStatus('loading');
    setProblem(null);

    const librariesRead = loadLibraries().then(
      (value) => ({ ok: true, value }),
      () => ({ ok: false, value: NO_LIBRARIES })
    );
    const librariesShown = librariesRead.then(({ ok, value }) => {
      if (isCurrent()) {
        setLibraryData(value);
        setLibrariesFailed(!ok);
      }
      return ok;
    });
    const waitForLibraries = Promise.race([
      librariesShown,
      new Promise((resolve) => setTimeout(resolve, LIBRARIES_WAIT_MS)),
    ]);
    const notDeleted = (list) => list.filter((file) => !deletedUids.current.has(file.uid));

    let result = 'failed';
    let count = 0;
    try {
      const all = await listAllFiles({
        onFirstPage: async (first) => {
          await waitForLibraries;
          // The full list may already be here.
          if (!isCurrent() || result !== 'failed') return;
          setTotal(first.total);
          setFiles(notDeleted(first.items));
          setStatus('rest');
        },
      });
      result = all.failed ? 'partial' : 'ok';
      count = all.items.length;
      await waitForLibraries;
      if (!isCurrent()) return;
      setFiles(notDeleted(all.items));
      setTotal(all.total);
      setProblem(all.failed ? 'partial' : null);
    } catch {
      if (!isCurrent()) return;
      setProblem('failed');
    }
    setStatus('ready');
    const filesMs = Date.now() - startedAt;
    track('files_loaded', {
      result,
      libraries: (await librariesShown) ? 'ok' : 'failed',
      files: count,
      ms: filesMs,
      libraries_ms: Date.now() - startedAt,
    });
  }, []);

  useEffect(() => {
    setView(readSavedView());
    load();
  }, [load]);

  // ---- What is shown -------------------------------------------------------

  const libraryName = useCallback(
    (library) =>
      // The server's fixed name for the default library, in the page language.
      library.is_default && library.name === 'کتابخانهٔ اصلی'
        ? t('filesPage.mainLibrary')
        : library.name,
    [t]
  );
  const libraryNames = useMemo(
    () => new Map(libraries.map((library) => [library.id, libraryName(library)])),
    [libraries, libraryName]
  );

  const allRows = useMemo(
    () => buildRows({ files, sources, libraries }),
    [files, sources, libraries]
  );
  // Inside a folder only its files count; libraries do not apply there.
  const rows = useMemo(
    () =>
      currentFolderId ? allRows.filter((row) => row.file?.parent_id === currentFolderId) : allRows,
    [allRows, currentFolderId]
  );

  const tabs = useMemo(() => {
    const counts = new Map();
    allRows.forEach((row) => {
      const key = row.libraryId ?? NO_LIBRARY;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    return [
      { value: ALL_LIBRARIES, label: t('filesPage.allLibraries'), count: allRows.length },
      ...libraries
        .filter((library) => !library.archived || counts.has(library.id))
        .map((library) => ({
          value: library.id,
          label: libraryName(library),
          count: counts.get(library.id) ?? 0,
        })),
      ...(counts.has(NO_LIBRARY)
        ? [
            {
              value: NO_LIBRARY,
              label: t('filesPage.noLibrary'),
              count: counts.get(NO_LIBRARY),
            },
          ]
        : []),
    ];
  }, [allRows, libraries, libraryName, t]);

  // A saved library may be gone, or its list did not load.
  const library =
    !currentFolderId && tabs.some((tab) => tab.value === view.library)
      ? view.library
      : ALL_LIBRARIES;

  const search = useDeferredValue(view.search);
  const { type, size, date, groupBy, sortBy, sortDir } = view;
  const shown = useMemo(
    () => filterAndSort(rows, { library, search, type, size, date, sortBy, sortDir }),
    [rows, library, search, type, size, date, sortBy, sortDir]
  );
  const groups = useMemo(() => {
    if (!groupBy) return [{ key: 'all', rows: shown }];
    const label = {
      library: (key) => libraryNames.get(key) ?? t('filesPage.noLibrary'),
      type: (key) => t(`filesPage.types.${key}`),
      size: (key) => t(`filesPage.sizes.${key}`),
      date: (key) => t(`filesPage.dateGroups.${key}`, { defaultValue: key }),
      name: (key) => key,
    }[groupBy];
    return groupRows(shown, groupBy, { locale, libraries, sortBy, sortDir }).map((group) => ({
      ...group,
      label: label(group.key),
    }));
  }, [shown, groupBy, sortBy, sortDir, libraries, libraryNames, locale, t]);

  const lastPage = Math.max(0, Math.ceil(shown.length / rowsPerPage) - 1);
  const safePage = Math.min(page, lastPage);
  const pageGroups = useMemo(() => {
    const from = safePage * rowsPerPage;
    let start = 0;
    return groups
      .map((group) => {
        const rowsHere = group.rows.slice(
          Math.max(0, from - start),
          Math.max(0, from + rowsPerPage - start)
        );
        start += group.rows.length;
        return { ...group, count: group.rows.length, rows: rowsHere };
      })
      .filter((group) => group.rows.length);
  }, [groups, safePage, rowsPerPage]);

  const usedTypes = useMemo(() => {
    const present = new Set(rows.map((row) => row.type));
    return TYPES.filter((key) => present.has(key) || key === type);
  }, [rows, type]);

  const filtered = Boolean(search || type || size || date);
  const loading = status === 'loading';

  // A filter that finds nothing is a friction signal.
  const noMatch = !loading && filtered && shown.length === 0 && rows.length > 0;
  useEffect(() => {
    if (!noMatch) return undefined;
    const timer = setTimeout(
      () =>
        track('files_no_match', {
          search: Boolean(search),
          type: type || 'any',
          size: size || 'any',
          date: date || 'any',
        }),
      1000
    );
    return () => clearTimeout(timer);
  }, [noMatch, search, type, size, date]);

  // ---- Actions -------------------------------------------------------------

  const changeView = (change) => {
    const next = { ...view, ...change };
    setView(next);
    setPage(0);
    saveView(next);
    if (change.search !== undefined) return;
    const [control] = Object.keys(change);
    let value = change[control] || 'any';
    // Library ids are personal: only say which sort of tab it was.
    if (control === 'library' && ![ALL_LIBRARIES, NO_LIBRARY].includes(value)) value = 'library';
    if (control === 'sortBy') value = `${change.sortBy}_${change.sortDir}`;
    track('files_view_changed', { control, value });
  };

  const onSort = (column) => {
    const first = firstSortDir(column);
    const other = first === 'desc' ? 'asc' : 'desc';
    changeView({
      sortBy: column,
      sortDir: sortBy === column && sortDir === first ? other : first,
    });
  };

  const openFolder = (row) => {
    setFolderStack((prev) => [...prev, { uid: row.file.uid, name: row.name || row.file.uid }]);
    setPage(0);
  };

  const goToCrumb = (index) => {
    // index -1 => root
    setFolderStack((prev) => prev.slice(0, index + 1));
    setPage(0);
  };

  const onDelete = async (row) => {
    const question = row.libraryId ? 'confirmDeleteInLibrary' : 'confirmDelete';
    const name = row.name || t('filesPage.untitled');
    if (
      !window.confirm(t(`filesPage.${question}`, { name, interpolation: { escapeValue: false } }))
    )
      return;
    try {
      await deleteFile(row.file.uid);
      deletedUids.current.add(row.file.uid);
      toast.success(t('filesPage.deleted'));
      track('files_deleted', { result: 'ok', type: row.type });
      if (row.type === 'folder') load();
      else {
        setFiles((prev) => prev.filter((file) => file.uid !== row.file.uid));
        setTotal((prev) => prev - 1);
      }
    } catch {
      toast.error(t('filesPage.deleteFailed'));
      track('files_deleted', { result: 'failed', type: row.type });
    }
  };

  const onCopy = async (row) => {
    try {
      await navigator.clipboard.writeText(filePublicUrl(row.file));
      toast.success(t('filesPage.copied'));
    } catch {
      toast.error(t('filesPage.copyFailed'));
    }
  };

  let emptyText = t('filesPage.empty');
  if (problem === 'failed') emptyText = t('filesPage.loadFailed');
  else if (filtered) emptyText = t('filesPage.noMatch');
  else if (library !== ALL_LIBRARIES) emptyText = t('filesPage.emptyLibrary');

  const number = (value) => new Intl.NumberFormat(locale).format(value);
  const progress = { loaded: number(files.length), total: number(total) };

  return (
    <DashboardContent maxWidth="lg">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ sm: 'center' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography variant="h4">{t('filesPage.title')}</Typography>
          {folderStack.length > 0 && (
            <Breadcrumbs sx={{ mt: 1 }} separator="›">
              {[{ uid: 'root', name: t('filesPage.root') }, ...folderStack].map((folder, index) => (
                <Link
                  key={folder.uid}
                  component="button"
                  type="button"
                  underline="hover"
                  color={index === folderStack.length ? 'text.primary' : 'inherit'}
                  onClick={() => goToCrumb(index - 1)}
                  sx={{ typography: 'body2' }}
                >
                  {folder.name}
                </Link>
              ))}
            </Breadcrumbs>
          )}
        </Box>
        <Stack direction="row" spacing={1}>
          {folderStack.length > 0 && (
            <Button
              variant="outlined"
              startIcon={<Iconify icon="solar:arrow-left-bold-duotone" />}
              onClick={() => goToCrumb(folderStack.length - 2)}
            >
              {t('filesPage.up')}
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<Iconify icon="solar:refresh-bold-duotone" />}
            onClick={load}
            disabled={status !== 'ready'}
          >
            {t('filesPage.refresh')}
          </Button>
          <Button
            variant="contained"
            startIcon={<Iconify icon="solar:upload-bold-duotone" />}
            onClick={() => setUploadOpen(true)}
          >
            {t('filesPage.upload')}
          </Button>
        </Stack>
      </Stack>

      {problem && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {problem === 'failed' ? t('filesPage.loadFailed') : t('filesPage.partial', progress)}
        </Alert>
      )}
      {librariesFailed && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {t('filesPage.librariesFailed')}
        </Alert>
      )}

      <Card>
        {!currentFolderId && libraries.length > 0 && (
          <Tabs
            value={library}
            onChange={(_, value) => changeView({ library: value })}
            variant="scrollable"
            allowScrollButtonsMobile
            aria-label={t('filesPage.libraries')}
            sx={{ px: 2, borderBottom: 1, borderColor: 'divider' }}
          >
            {tabs.map((tab) => (
              <Tab
                key={tab.value}
                value={tab.value}
                label={`${tab.label} (${number(tab.count)})`}
              />
            ))}
          </Tabs>
        )}

        <FilesToolbar
          view={view}
          types={usedTypes}
          groups={
            currentFolderId || library !== ALL_LIBRARIES || !libraries.length
              ? GROUPS.filter((key) => key !== 'library' || key === groupBy)
              : GROUPS
          }
          filtered={filtered}
          onChange={changeView}
          onClear={() => changeView(NO_FILTERS)}
        />

        {status === 'rest' && (
          <Box sx={{ px: 2, pb: 1 }} role="status">
            <Typography variant="caption" color="text.secondary">
              {t('filesPage.loadingRest', progress)}
            </Typography>
            <LinearProgress />
          </Box>
        )}

        <FilesTable
          groups={pageGroups}
          loading={loading}
          emptyText={emptyText}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={onSort}
          locale={locale}
          libraryNameOf={(row) =>
            library === ALL_LIBRARIES && groupBy !== 'library' && libraryNames.get(row.libraryId)
          }
          onOpenFolder={openFolder}
          onCopy={onCopy}
          onDelete={onDelete}
        />

        {!loading && shown.length > 0 && (
          <TablePagination
            component="div"
            count={shown.length}
            page={safePage}
            onPageChange={(_, value) => setPage(value)}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[25, 50, 100].map((value) => ({ value, label: number(value) }))}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(Number(event.target.value));
              setPage(0);
            }}
            labelRowsPerPage={t('filesPage.rowsPerPage')}
            labelDisplayedRows={({ from, to, count }) =>
              t('filesPage.pageRange', {
                from: number(from),
                to: number(to),
                count: number(count),
              })
            }
          />
        )}
      </Card>

      <FilesUploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        parentId={currentFolderId}
        folderLabel={folderStack.map((f) => f.name).join(' / ') || t('filesPage.title')}
        onUploaded={load}
      />
    </DashboardContent>
  );
}
