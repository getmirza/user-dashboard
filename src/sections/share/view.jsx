'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';


// Public share page — no auth required
export function ShareView({ token }) {
  // TODO: fetch document URL from API using token
  return (
    <Box sx={{ maxWidth: 860, mx: 'auto', px: 3, py: 4 }}>
      <Typography variant="caption" color="text.disabled" sx={{ mb: 2, display: 'block' }}>
        Shared document · {token}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Public share view — coming in Phase 4.
      </Typography>
    </Box>
  );
}
