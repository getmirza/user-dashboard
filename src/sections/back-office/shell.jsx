'use client';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useRouter, usePathname } from 'src/routes/hooks';

import { DashboardContent } from 'src/layouts/dashboard';

import { CustomTabs } from 'src/components/custom-tabs';

import { activeSection, BACK_OFFICE_SECTIONS } from './sections';

// ----------------------------------------------------------------------

/** Page frame for every back-office view: heading, section tabs, content. */
export function BackOfficeShell({ title, subtitle, actions, children, maxWidth = 'lg' }) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <DashboardContent maxWidth={maxWidth}>
      <Stack spacing={2.5} sx={{ minWidth: 0, width: 1 }}>
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={1.5}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h5">{title}</Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          {actions}
        </Stack>

        <CustomTabs
          value={activeSection(pathname)}
          onChange={(_, value) => router.push(value)}
          variant="scrollable"
          scrollButtons={false}
        >
          {BACK_OFFICE_SECTIONS.map((s) => (
            <Tab key={s.path} value={s.path} label={s.label} />
          ))}
        </CustomTabs>

        {children}
      </Stack>
    </DashboardContent>
  );
}
