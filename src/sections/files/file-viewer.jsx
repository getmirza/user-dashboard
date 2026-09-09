'use client';

import { useMemo, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { useSearchParams } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { mediaClient } from 'src/lib/http/clients';
import { DashboardContent } from 'src/layouts/dashboard';
import {
  getFile,
  isPdfFile,
  formatBytes,
  isImageFile,
  filePublicUrl,
  isMarkdownFile,
} from 'src/lib/media';

import { Iconify } from 'src/components/iconify';
import { MarkdownRenderer } from 'src/components/markdown/markdown-renderer';

// ----------------------------------------------------------------------

export function FilesViewerView() {
  const searchParams = useSearchParams();
  const uid = searchParams.get('uid');

  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const url = useMemo(() => (file ? filePublicUrl(file) : null), [file]);

  useEffect(() => {
    if (!uid) {
      setError('Missing file uid');
      setLoading(false);
      return;
    }

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const meta = await getFile(uid, { details: true });
        setFile(meta);

        if (isMarkdownFile(meta) || (meta.content_type || '').startsWith('text/')) {
          const { data } = await mediaClient.get(`/f/${uid}`, {
            responseType: 'text',
            transformResponse: [(d) => d],
            headers: { Accept: 'text/plain, text/markdown, */*' },
          });
          setText(typeof data === 'string' ? data : String(data ?? ''));
        }
      } catch (err) {
        setError(err.friendlyMessage || err.message || 'Failed to load file');
      } finally {
        setLoading(false);
      }
    })();
  }, [uid]);

  return (
    <DashboardContent maxWidth="lg">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ sm: 'center' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4">{file?.filename || 'File viewer'}</Typography>
          {file && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {file.content_type || '—'} · {formatBytes(file.size)}
            </Typography>
          )}
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button
            component={RouterLink}
            href={paths.dashboard.files.root}
            variant="outlined"
            startIcon={<Iconify icon="solar:arrow-left-bold-duotone" />}
          >
            Files
          </Button>
          {url && (
            <Button
              component="a"
              href={url}
              target="_blank"
              rel="noreferrer"
              variant="contained"
              startIcon={<Iconify icon="solar:download-bold-duotone" />}
            >
              Download
            </Button>
          )}
          {file && isMarkdownFile(file) && url && (
            <Button
              component="a"
              href={paths.viewer.public(url)}
              target="_blank"
              rel="noreferrer"
              variant="soft"
              startIcon={<Iconify icon="solar:eye-bold-duotone" />}
            >
              Open in MD Viewer
            </Button>
          )}
        </Stack>
      </Stack>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!loading && !error && file && (
        <Card sx={{ p: 2.5, minHeight: 320 }}>
          {isImageFile(file) && url && (
            <Box
              component="img"
              src={url}
              alt={file.filename}
              sx={{ maxWidth: '100%', borderRadius: 1, display: 'block', mx: 'auto' }}
            />
          )}

          {isPdfFile(file) && url && (
            <Box
              component="iframe"
              src={url}
              title={file.filename}
              sx={{ width: '100%', height: '75vh', border: 0, borderRadius: 1 }}
            />
          )}

          {(isMarkdownFile(file) || (file.content_type || '').startsWith('text/')) && text && (
            <MarkdownRenderer content={text} baseUrl={url || undefined} />
          )}

          {!isImageFile(file) &&
            !isPdfFile(file) &&
            !isMarkdownFile(file) &&
            !(file.content_type || '').startsWith('text/') && (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Iconify
                  icon="solar:file-bold-duotone"
                  width={48}
                  sx={{ color: 'text.disabled', mb: 2 }}
                />
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Preview not available for this type. Download or open the link instead.
                </Typography>
                {url && (
                  <Typography
                    variant="caption"
                    component="a"
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    sx={{ color: 'primary.main', wordBreak: 'break-all' }}
                  >
                    {url}
                  </Typography>
                )}
              </Box>
            )}
        </Card>
      )}
    </DashboardContent>
  );
}
