'use client';

import { toast } from 'sonner';
import { useRef, useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { DashboardContent } from 'src/layouts/dashboard';
import { uploadFile, formatBytes, uploadFileTus, filePublicUrl } from 'src/lib/media';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function FilesUploadView() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle');
  const [uploaded, setUploaded] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [useTus, setUseTus] = useState(true);
  const tusUploadRef = useRef(null);

  const onPick = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setUploaded(null);
      setError(null);
      setStatus('idle');
      setProgress(0);
    }
  };

  const cancelTus = () => {
    try {
      tusUploadRef.current?.abort(true);
    } catch {
      // ignore
    }
    tusUploadRef.current = null;
    setStatus('idle');
    setProgress(0);
    toast.message('Upload canceled');
  };

  const run = async () => {
    if (!file) return;

    setStatus('uploading');
    setError(null);
    setProgress(0);
    try {
      const result = useTus
        ? await uploadFileTus(file, {
            makePublic: true,
            onTusUploadReady: (upload) => {
              tusUploadRef.current = upload;
            },
            onProgress: ({ percent }) => {
              setProgress(percent);
            },
          })
        : await uploadFile(file, { makePublic: true });

      tusUploadRef.current = null;
      setProgress(100);
      setUploaded(result);
      setStatus('done');
      toast.success(useTus ? 'Uploaded with TUS' : 'Uploaded');
    } catch (err) {
      tusUploadRef.current = null;
      const msg = err.friendlyMessage || err.message || 'Upload failed';
      setError(msg);
      setStatus('error');
      toast.error(msg);
    }
  };

  const publicUrl = uploaded ? filePublicUrl(uploaded) : null;

  return (
    <DashboardContent maxWidth="md">
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h4">Upload</Typography>
        <Button
          component={RouterLink}
          href={paths.dashboard.files.root}
          variant="outlined"
          startIcon={<Iconify icon="solar:arrow-left-bold-duotone" />}
        >
          Back to files
        </Button>
      </Stack>

      <Card sx={{ p: 3 }}>
        <input ref={inputRef} type="file" hidden onChange={onPick} />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center">
          <Button
            variant="outlined"
            startIcon={<Iconify icon="solar:folder-with-files-bold-duotone" />}
            onClick={() => inputRef.current?.click()}
          >
            Choose file
          </Button>
          <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }} noWrap>
            {file ? `${file.name} (${formatBytes(file.size)})` : 'No file selected'}
          </Typography>
          <Button
            variant="contained"
            disabled={!file || status === 'uploading'}
            onClick={run}
            startIcon={<Iconify icon="solar:upload-bold-duotone" />}
          >
            {useTus ? 'Upload with TUS' : 'Upload to media'}
          </Button>
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }}>
          <Button
            size="small"
            variant={useTus ? 'contained' : 'outlined'}
            onClick={() => setUseTus(true)}
            disabled={status === 'uploading'}
          >
            TUS (resumable)
          </Button>
          <Button
            size="small"
            variant={!useTus ? 'contained' : 'outlined'}
            onClick={() => setUseTus(false)}
            disabled={status === 'uploading'}
          >
            Multipart
          </Button>
          {status === 'uploading' && useTus && (
            <Button size="small" color="error" variant="text" onClick={cancelTus}>
              Cancel
            </Button>
          )}
        </Stack>

        {status === 'uploading' && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Uploading… {progress > 0 ? `${progress}%` : ''}
            </Typography>
            <LinearProgress
              sx={{ mt: 1, borderRadius: 1 }}
              variant={progress > 0 ? 'determinate' : 'indeterminate'}
              value={progress}
            />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        {uploaded && (
          <Alert severity="success" sx={{ mt: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
              Uploaded: {uploaded.filename || uploaded.uid}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
              <Button
                size="small"
                variant="contained"
                component={RouterLink}
                href={`${paths.dashboard.files.viewer}?uid=${encodeURIComponent(uploaded.uid)}`}
              >
                Open
              </Button>
              {publicUrl && (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => navigator.clipboard.writeText(publicUrl)}
                >
                  Copy link
                </Button>
              )}
              <Button
                size="small"
                variant="soft"
                component={RouterLink}
                href={paths.dashboard.files.root}
              >
                All files
              </Button>
            </Stack>
          </Alert>
        )}
      </Card>
    </DashboardContent>
  );
}
