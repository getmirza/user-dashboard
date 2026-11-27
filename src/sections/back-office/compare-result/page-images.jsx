'use client';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Dialog from '@mui/material/Dialog';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

import { getPicture, isPictureAddress } from 'src/lib/toolkit/gist-judge';

import { faNumber } from './labels';

// ----------------------------------------------------------------------

/**
 * The address to put in <img src>. An API picture address is fetched with the
 * judge's session (an <img> alone cannot renew it) and shown as an object URL;
 * an inline data: picture is used as it is.
 */
function usePictureSrc(src) {
  const address = isPictureAddress(src);
  const [state, setState] = useState({ for: null, url: null, failed: false });

  useEffect(() => {
    if (!address) return undefined;
    let url = null;
    let active = true;
    getPicture(src)
      .then((blob) => {
        if (!active) return;
        url = URL.createObjectURL(blob);
        setState({ for: src, url, failed: false });
      })
      .catch(() => {
        if (active) setState({ for: src, url: null, failed: true });
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [address, src]);

  if (!address) return { url: src, failed: false };
  return state.for === src ? state : { url: null, failed: false };
}

/** One page picture; a grey box while it arrives. */
export function Picture({ src, alt, sx, onClick }) {
  const { url, failed } = usePictureSrc(src);

  if (failed) {
    return (
      <Box sx={{ p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
        <Typography variant="caption" color="text.secondary">
          این تصویر خوانده نشد. صفحه را دوباره باز کنید.
        </Typography>
      </Box>
    );
  }
  if (!url) {
    return <Skeleton variant="rectangular" sx={{ width: '100%', height: 240, borderRadius: 1 }} />;
  }
  return <Box component="img" src={url} alt={alt} onClick={onClick} sx={sx} />;
}

/**
 * Page pictures of a source or a candidate.
 * Click a page to open it large; the large view scrolls.
 */
export function PageImages({ images, label, maxHeight }) {
  const [open, setOpen] = useState(null);

  if (!images?.length) return null;

  return (
    <>
      <Stack spacing={1.5}>
        {images.map((src, i) => (
          <Box key={src.length > 300 ? i : src}>
            {images.length > 1 && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mb: 0.5 }}
              >
                صفحهٔ {faNumber(i + 1)} از {faNumber(images.length)}
              </Typography>
            )}
            <Picture
              src={src}
              alt={`${label || 'صفحه'} ${i + 1}`}
              onClick={() => setOpen(src)}
              sx={{
                display: 'block',
                width: '100%',
                maxHeight,
                objectFit: 'contain',
                objectPosition: 'top',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                bgcolor: 'common.white',
                cursor: 'zoom-in',
              }}
            />
          </Box>
        ))}
      </Stack>

      <Dialog open={Boolean(open)} onClose={() => setOpen(null)} maxWidth="xl" fullWidth>
        {open && (
          <Picture
            src={open}
            alt={label || 'صفحه'}
            onClick={() => setOpen(null)}
            sx={{ width: '100%', display: 'block', cursor: 'zoom-out', bgcolor: 'common.white' }}
          />
        )}
      </Dialog>
    </>
  );
}
