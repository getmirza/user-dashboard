'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';

import { faNumber } from './labels';

// ----------------------------------------------------------------------

/**
 * Page pictures of a source or a candidate (data URLs from the bundle).
 * Click a page to open it large; the large view scrolls.
 */
export function PageImages({ images, label, maxHeight }) {
  const [open, setOpen] = useState(null);

  if (!images?.length) return null;

  return (
    <>
      <Stack spacing={1.5}>
        {images.map((src, i) => (
          <Box key={i}>
            {images.length > 1 && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mb: 0.5 }}
              >
                صفحهٔ {faNumber(i + 1)} از {faNumber(images.length)}
              </Typography>
            )}
            <Box
              component="img"
              src={src}
              alt={`${label || 'صفحه'} ${i + 1}`}
              loading="lazy"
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
        <Box
          component="img"
          src={open || ''}
          alt={label || 'صفحه'}
          onClick={() => setOpen(null)}
          sx={{ width: '100%', display: 'block', cursor: 'zoom-out', bgcolor: 'common.white' }}
        />
      </Dialog>
    </>
  );
}
