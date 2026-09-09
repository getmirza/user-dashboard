'use client';

import Typography from '@mui/material/Typography';

import { DashboardContent } from 'src/layouts/dashboard';

export function DriveView() {
  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4">Drive</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        File management — coming in Phase 2.
      </Typography>
    </DashboardContent>
  );
}
