'use client';

import { toast } from 'sonner';
import { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import TableContainer from '@mui/material/TableContainer';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  listFiles,
  deleteFile,
  formatBytes,
  isImageFile,
  filePublicUrl,
  isMarkdownFile,
} from 'src/lib/media';

import { Iconify } from 'src/components/iconify';

import { FilesUploadDialog } from './upload-dialog';

// ----------------------------------------------------------------------

function fileKind(file) {
  if (file?.is_directory) return 'folder';
  if (isImageFile(file)) return 'image';
  if (isMarkdownFile(file)) return 'markdown';
  if ((file?.content_type || '').includes('pdf')) return 'pdf';
  return 'file';
}

function kindIcon(kind) {
  switch (kind) {
    case 'folder':
      return 'solar:folder-bold-duotone';
    case 'image':
      return 'solar:gallery-bold-duotone';
    case 'markdown':
      return 'solar:document-text-bold-duotone';
    case 'pdf':
      return 'solar:file-bold-duotone';
    default:
      return 'solar:file-bold-duotone';
  }
}

// ----------------------------------------------------------------------

export function FilesView() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  /** Breadcrumb trail: [{ uid, name }] — empty means root */
  const [folderStack, setFolderStack] = useState([]);

  const currentFolderId = folderStack.length ? folderStack[folderStack.length - 1].uid : null;
  const folderLabel = useMemo(() => {
    if (!folderStack.length) return 'My Files';
    return folderStack.map((f) => f.name).join(' / ');
  }, [folderStack]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { items: rows, total: count } = await listFiles({
        limit: 100,
        ...(currentFolderId ? { parent_id: currentFolderId } : {}),
      });
      setItems(rows);
      setTotal(count);
    } catch (err) {
      setError(err.friendlyMessage || err.message || 'Failed to load files');
    } finally {
      setLoading(false);
    }
  }, [currentFolderId]);

  useEffect(() => {
    load();
  }, [load]);

  const openFolder = (file) => {
    if (!file?.is_directory || !file?.uid) return;
    setFolderStack((prev) => [...prev, { uid: file.uid, name: file.filename || file.uid }]);
  };

  const goToCrumb = (index) => {
    // index -1 => root
    if (index < 0) {
      setFolderStack([]);
      return;
    }
    setFolderStack((prev) => prev.slice(0, index + 1));
  };

  const onDelete = async (file) => {
    if (!window.confirm(`Delete “${file.filename}”?`)) return;
    try {
      await deleteFile(file.uid);
      toast.success('Deleted');
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || err.message);
    }
  };

  const onCopy = async (file) => {
    const url = filePublicUrl(file);
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied');
    } catch {
      toast.error('Copy failed');
    }
  };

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
          <Typography variant="h4">My Files</Typography>
          <Breadcrumbs sx={{ mt: 1 }} separator="›">
            <Link
              component="button"
              type="button"
              underline="hover"
              color={folderStack.length ? 'inherit' : 'text.primary'}
              onClick={() => goToCrumb(-1)}
              sx={{ typography: 'body2', cursor: 'pointer', border: 0, background: 'none', p: 0 }}
            >
              Root
            </Link>
            {folderStack.map((folder, index) => (
              <Link
                key={folder.uid}
                component="button"
                type="button"
                underline="hover"
                color={index === folderStack.length - 1 ? 'text.primary' : 'inherit'}
                onClick={() => goToCrumb(index)}
                sx={{ typography: 'body2', cursor: 'pointer', border: 0, background: 'none', p: 0 }}
              >
                {folder.name}
              </Link>
            ))}
          </Breadcrumbs>
        </Box>
        <Stack direction="row" spacing={1}>
          {folderStack.length > 0 && (
            <Button
              variant="outlined"
              startIcon={<Iconify icon="solar:arrow-left-bold-duotone" />}
              onClick={() => goToCrumb(folderStack.length - 2)}
            >
              Up
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<Iconify icon="solar:refresh-bold-duotone" />}
            onClick={load}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<Iconify icon="solar:upload-bold-duotone" />}
            onClick={() => setUploadOpen(true)}
          >
            Upload
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="right">Size</TableCell>
                <TableCell>Updated</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={28} />
                  </TableCell>
                </TableRow>
              )}

              {!loading && items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      No files here — upload something to get started.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}

              {!loading &&
                items.map((file) => {
                  const kind = fileKind(file);
                  const url = filePublicUrl(file);
                  const isFolder = kind === 'folder';
                  return (
                    <TableRow
                      key={file.uid}
                      hover
                      onDoubleClick={() => {
                        if (isFolder) openFolder(file);
                      }}
                      sx={isFolder ? { cursor: 'pointer' } : undefined}
                    >
                      <TableCell>
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1.25}
                          onClick={() => {
                            if (isFolder) openFolder(file);
                          }}
                          sx={isFolder ? { cursor: 'pointer' } : undefined}
                        >
                          <Iconify
                            icon={kindIcon(kind)}
                            width={22}
                            sx={{ color: 'primary.main' }}
                          />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="subtitle2" noWrap>
                              {file.filename || file.uid}
                            </Typography>
                            <Typography variant="caption" color="text.disabled" noWrap>
                              {file.uid}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip size="small" variant="soft" label={file.content_type || kind} />
                      </TableCell>
                      <TableCell align="right">{isFolder ? '—' : formatBytes(file.size)}</TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary">
                          {file.updated_at
                            ? new Date(file.updated_at).toLocaleString()
                            : file.created_at
                              ? new Date(file.created_at).toLocaleString()
                              : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.25} justifyContent="flex-end">
                          {isFolder ? (
                            <Tooltip title="Open folder">
                              <IconButton size="small" onClick={() => openFolder(file)}>
                                <Iconify icon="solar:folder-open-bold-duotone" width={18} />
                              </IconButton>
                            </Tooltip>
                          ) : (
                            <Tooltip title="Open">
                              <IconButton
                                component={RouterLink}
                                href={`${paths.dashboard.files.viewer}?uid=${encodeURIComponent(file.uid)}`}
                                size="small"
                              >
                                <Iconify icon="solar:eye-bold-duotone" width={18} />
                              </IconButton>
                            </Tooltip>
                          )}
                          {isMarkdownFile(file) && url && (
                            <Tooltip title="MD Viewer">
                              <IconButton
                                component="a"
                                href={paths.viewer.public(url)}
                                target="_blank"
                                rel="noreferrer"
                                size="small"
                              >
                                <Iconify icon="solar:document-text-bold-duotone" width={18} />
                              </IconButton>
                            </Tooltip>
                          )}
                          {!isFolder && (
                            <Tooltip title="Copy link">
                              <IconButton size="small" onClick={() => onCopy(file)}>
                                <Iconify icon="solar:copy-bold-duotone" width={18} />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Delete">
                            <IconButton size="small" color="error" onClick={() => onDelete(file)}>
                              <Iconify icon="solar:trash-bin-trash-bold-duotone" width={18} />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </TableContainer>

        {!loading && total > 0 && (
          <Box sx={{ px: 2, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" color="text.secondary">
              {items.length} / {total} items
            </Typography>
          </Box>
        )}
      </Card>

      <FilesUploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        parentId={currentFolderId}
        folderLabel={folderLabel}
        onUploaded={() => load()}
      />
    </DashboardContent>
  );
}
