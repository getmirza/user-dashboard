'use client';

import { toast } from 'sonner';
import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import LinearProgress from '@mui/material/LinearProgress';

import { uploadFile, formatBytes, uploadFileTus } from 'src/lib/media';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

/**
 * Upload dialog — uploads into the currently opened folder (`parentId`).
 */
export function FilesUploadDialog({
  open,
  onClose,
  parentId = null,
  folderLabel = 'My Files',
  onUploaded,
}) {
  const inputRef = useRef(null);
  const tusUploadRef = useRef(null);

  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [useTus, setUseTus] = useState(true);

  useEffect(() => {
    if (!open) return;
    setFile(null);
    setStatus('idle');
    setError(null);
    setProgress(0);
    tusUploadRef.current = null;
  }, [open, parentId]);

  const handleClose = () => {
    if (status === 'uploading') return;
    onClose?.();
  };

  const onPick = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setError(null);
    setStatus('idle');
    setProgress(0);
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

    const opts = {
      makePublic: true,
      ...(parentId ? { parent_id: parentId } : {}),
    };

    try {
      const result = useTus
        ? await uploadFileTus(file, {
            ...opts,
            onTusUploadReady: (upload) => {
              tusUploadRef.current = upload;
            },
            onProgress: ({ percent }) => setProgress(percent),
          })
        : await uploadFile(file, opts);

      tusUploadRef.current = null;
      setProgress(100);
      setStatus('done');
      toast.success('Uploaded');
      onUploaded?.(result);
      onClose?.();
    } catch (err) {
      tusUploadRef.current = null;
      const msg = err.friendlyMessage || err.message || 'Upload failed';
      setError(msg);
      setStatus('error');
      toast.error(msg);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pr: 1.5 }}>
        <Box sx={{ flexGrow: 1 }}>
          Upload
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 400 }}>
            to {folderLabel}
          </Typography>
        </Box>
        <IconButton onClick={handleClose} disabled={status === 'uploading'} size="small">
          <Iconify icon="mingcute:close-line" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <input ref={inputRef} type="file" hidden onChange={onPick} />

        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center">
            <Button
              variant="outlined"
              startIcon={<Iconify icon="solar:folder-with-files-bold-duotone" />}
              onClick={() => inputRef.current?.click()}
              disabled={status === 'uploading'}
            >
              Choose file
            </Button>
            <Typography variant="body2" color="text.secondary" sx={{ flex: 1, minWidth: 0 }} noWrap>
              {file ? `${file.name} (${formatBytes(file.size)})` : 'No file selected'}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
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
            <Box>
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

          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} disabled={status === 'uploading'} color="inherit">
          Close
        </Button>
        <Button
          variant="contained"
          disabled={!file || status === 'uploading'}
          onClick={run}
          startIcon={<Iconify icon="solar:upload-bold-duotone" />}
        >
          {useTus ? 'Upload with TUS' : 'Upload'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
