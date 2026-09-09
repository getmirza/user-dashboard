'use client';

import Typography from '@mui/material/Typography';

import { DashboardContent } from 'src/layouts/dashboard';

export function UploadView() {
  return (
    <DashboardContent maxWidth="md">
      <Typography variant="h4">Upload</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        Upload image, PDF, audio or video — coming in Phase 2.
      </Typography>
    </DashboardContent>
  );
}
