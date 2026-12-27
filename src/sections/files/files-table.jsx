import { Fragment } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Tooltip from '@mui/material/Tooltip';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import useMediaQuery from '@mui/material/useMediaQuery';
import TableContainer from '@mui/material/TableContainer';
import TableSortLabel from '@mui/material/TableSortLabel';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';
import { filePublicUrl, isMarkdownFile } from 'src/lib/media';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const ICONS = {
  folder: 'solar:folder-bold-duotone',
  image: 'solar:gallery-bold-duotone',
  audio: 'solar:microphone-bold',
  video: 'solar:play-circle-bold',
  text: 'solar:document-text-bold-duotone',
  word: 'solar:document-text-bold-duotone',
  link: 'eva:external-link-fill',
};

const COLUMNS = [
  { id: 'name' },
  { id: 'type', width: 104 },
  { id: 'size', width: 128 },
  { id: 'date', width: 128 },
];
/** Newest and largest first; names and types from the start. */
export const firstSortDir = (column) => (column === 'date' || column === 'size' ? 'desc' : 'asc');

const ACTIONS_WIDTH = 136; // four buttons

const UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte'];

function sizeText(size, locale) {
  if (size === null || size === undefined) return '—';
  const power = Math.min(Math.floor(Math.log(Math.max(size, 1)) / Math.log(1024)), 3);
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: UNITS[power],
    // Persian has no short form: it would print the Latin unit.
    unitDisplay: locale === 'fa-IR' ? 'long' : 'short',
    maximumFractionDigits: 1,
  }).format(size / 1024 ** power);
}

function dateText(date, locale, options = { dateStyle: 'medium' }) {
  return date ? new Intl.DateTimeFormat(locale, options).format(new Date(date)) : '—';
}

// ----------------------------------------------------------------------

function Action({ title, icon, ...other }) {
  return (
    <Tooltip title={title}>
      <IconButton size="small" aria-label={title} {...other}>
        <Iconify icon={icon} width={18} />
      </IconButton>
    </Tooltip>
  );
}

function FileRow({ row, libraryName, locale, isPhone, onOpenFolder, onCopy, onDelete }) {
  const { t } = useTranslate();
  const { file, type } = row;
  const isFolder = type === 'folder';
  const url = file && filePublicUrl(file);
  const typeLabel = t(`filesPage.types.${type}`);
  const size = sizeText(row.size, locale);
  const openFolder = isFolder ? () => onOpenFolder(row) : undefined;

  return (
    <TableRow hover>
      <TableCell onClick={openFolder} sx={isFolder ? { cursor: 'pointer' } : undefined}>
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Iconify
            icon={ICONS[type] ?? 'solar:file-bold-duotone'}
            width={22}
            sx={{ flexShrink: 0, color: 'primary.main' }}
          />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle2" noWrap title={row.name}>
              <bdi>{row.name || t('filesPage.untitled')}</bdi>
            </Typography>
            {libraryName && (
              <Typography variant="caption" color="text.secondary" noWrap component="div">
                {libraryName}
              </Typography>
            )}
            {isPhone && (
              <Typography variant="caption" color="text.secondary" noWrap component="div">
                {[typeLabel, row.size !== null && size, dateText(row.date, locale)]
                  .filter(Boolean)
                  // A middle dot next to Persian digits reads as a zero.
                  .join(locale === 'fa-IR' ? '، ' : ' · ')}
              </Typography>
            )}
          </Box>
        </Stack>
      </TableCell>
      {!isPhone && (
        <>
          <TableCell>
            <Chip size="small" variant="soft" label={typeLabel} title={file?.content_type} />
          </TableCell>
          <TableCell>
            <Typography variant="body2" noWrap>
              {size}
            </Typography>
          </TableCell>
          <TableCell>
            <Typography
              variant="body2"
              color="text.secondary"
              noWrap
              title={dateText(row.date, locale, { dateStyle: 'medium', timeStyle: 'short' })}
            >
              {dateText(row.date, locale)}
            </Typography>
          </TableCell>
        </>
      )}
      <TableCell align="right" sx={{ px: 1 }}>
        <Stack direction="row" justifyContent="flex-end">
          {isFolder && (
            <Action
              title={t('filesPage.openFolder')}
              icon="solar:folder-open-bold-duotone"
              onClick={openFolder}
            />
          )}
          {file && !isFolder && (
            <Action
              title={t('filesPage.open')}
              icon="solar:eye-bold-duotone"
              component={RouterLink}
              href={`${paths.dashboard.files.viewer}?uid=${encodeURIComponent(file.uid)}`}
            />
          )}
          {row.url && (
            <Action
              title={t('filesPage.openLink')}
              icon="eva:external-link-fill"
              component="a"
              href={row.url}
              target="_blank"
              rel="noreferrer"
            />
          )}
          {file && isMarkdownFile(file) && url && (
            <Action
              title={t('filesPage.mdViewer')}
              icon="solar:document-text-bold-duotone"
              component="a"
              href={paths.viewer.public(url)}
              target="_blank"
              rel="noreferrer"
            />
          )}
          {file && !isFolder && (
            <Action
              title={t('filesPage.copyLink')}
              icon="solar:copy-bold-duotone"
              onClick={() => onCopy(row)}
            />
          )}
          {file && (
            <Action
              title={t('filesPage.delete')}
              icon="solar:trash-bin-trash-bold-duotone"
              color="error"
              onClick={() => onDelete(row)}
            />
          )}
          {!file && !row.url && (
            <Tooltip title={t('filesPage.noFile')}>
              <Box
                component="span"
                role="img"
                tabIndex={0}
                aria-label={t('filesPage.noFile')}
                sx={{ p: 0.625, display: 'inline-flex', color: 'text.disabled' }}
              >
                <Iconify icon="solar:info-circle-bold" width={18} />
              </Box>
            </Tooltip>
          )}
        </Stack>
      </TableCell>
    </TableRow>
  );
}

// ----------------------------------------------------------------------

/** `groups`: [{ key, label, count, rows }]; a group without a label has no heading. */
export function FilesTable({
  groups,
  loading,
  emptyText,
  sortBy,
  sortDir,
  onSort,
  libraryNameOf,
  locale,
  ...rowActions
}) {
  const { t } = useTranslate();
  // Phones get one column: the rest goes under the name.
  const isPhone = useMediaQuery((theme) => theme.breakpoints.down('sm'), { noSsr: true });
  const colSpan = isPhone ? 2 : COLUMNS.length + 1;
  const isEmpty = !groups.some((group) => group.rows.length);

  return (
    <TableContainer>
      {/* Fixed layout: a long name is cut, it never pushes the other columns out. */}
      <Table size="small" sx={{ tableLayout: 'fixed' }}>
        {/* Widths live here: the first row may be a group heading. */}
        <colgroup>
          {(isPhone ? COLUMNS.slice(0, 1) : COLUMNS).map((column) => (
            <col key={column.id} style={{ width: column.width }} />
          ))}
          <col style={{ width: ACTIONS_WIDTH }} />
        </colgroup>
        {!isPhone && (
          <TableHead>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableCell key={column.id} sortDirection={sortBy === column.id ? sortDir : false}>
                  <TableSortLabel
                    active={sortBy === column.id}
                    direction={sortBy === column.id ? sortDir : firstSortDir(column.id)}
                    onClick={() => onSort(column.id)}
                  >
                    {t(`filesPage.${column.id}`)}
                  </TableSortLabel>
                </TableCell>
              ))}
              <TableCell align="right">{t('filesPage.actions')}</TableCell>
            </TableRow>
          </TableHead>
        )}
        <TableBody>
          {(loading || isEmpty) && (
            <TableRow>
              <TableCell colSpan={colSpan} align="center" sx={{ py: 6 }}>
                {loading ? (
                  <CircularProgress size={28} />
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    {emptyText}
                  </Typography>
                )}
              </TableCell>
            </TableRow>
          )}
          {!loading &&
            groups.map((group) => (
              <Fragment key={group.key}>
                {group.label && (
                  <TableRow>
                    <TableCell
                      colSpan={colSpan}
                      component="th"
                      scope="rowgroup"
                      sx={{ bgcolor: 'background.neutral' }}
                    >
                      <Typography variant="subtitle2" component="span">
                        {group.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                        {new Intl.NumberFormat(locale).format(group.count)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
                {group.rows.map((row) => (
                  <FileRow
                    key={row.key}
                    row={row}
                    locale={locale}
                    isPhone={isPhone}
                    libraryName={libraryNameOf(row)}
                    {...rowActions}
                  />
                ))}
              </Fragment>
            ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
