'use client';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { useRouter, usePathname } from 'src/routes/hooks';

import { DashboardContent } from 'src/layouts/dashboard';

import { CustomTabs } from 'src/components/custom-tabs';

// ----------------------------------------------------------------------

const TABS = [
  { value: paths.backOffice.root, label: 'خلاصه' },
  { value: paths.backOffice.users, label: 'کاربران' },
  { value: paths.backOffice.tasks, label: 'تسک‌ها' },
  { value: paths.backOffice.benchmarks, label: 'بنچمارک‌ها' },
  { value: paths.backOffice.compareResult, label: 'داوری منوال' },
  { value: paths.backOffice.listening, label: 'داوری شنیداری' },
];

function activeTab(pathname = '') {
  const clean = pathname.replace(/\/+$/, '');
  const match = TABS.find(
    (tab) => tab.value !== paths.backOffice.root && clean.startsWith(tab.value)
  );
  return match ? match.value : paths.backOffice.root;
}

/** Page frame for every back-office view: heading, section tabs, content. */
export function BackOfficeShell({ title, subtitle, actions, children }) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <DashboardContent maxWidth="lg">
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
          value={activeTab(pathname)}
          onChange={(_, value) => router.push(value)}
          variant="scrollable"
          scrollButtons={false}
        >
          {TABS.map((tab) => (
            <Tab key={tab.value} value={tab.value} label={tab.label} />
          ))}
        </CustomTabs>

        {children}
      </Stack>
    </DashboardContent>
  );
}
