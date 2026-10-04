'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------
// Shared frame for the account sub-pages. Each section is its own route so it
// can be linked to directly (e.g. from an error that needs a secure step-up).
// ----------------------------------------------------------------------

const SECTIONS = [
  { value: paths.dashboard.profile, label: 'account.nav.profile' },
  { value: paths.dashboard.security, label: 'account.nav.security' },
  { value: paths.dashboard.apiKeys, label: 'account.nav.apiKeys' },
];

export function AccountShell({ title, subtitle, children }) {
  const { t } = useTranslate();
  const pathname = usePathname() || '';
  const current = SECTIONS.find((item) => pathname.startsWith(item.value))?.value || false;

  return (
    <DashboardContent maxWidth="md">
      <Typography variant="h4" sx={{ mb: 0.5 }}>
        {title}
      </Typography>
      {subtitle ? (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {subtitle}
        </Typography>
      ) : null}

      <Box component="nav" aria-label={t('account.nav.label')} sx={{ mb: 3 }}>
        <Tabs
          value={current}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{
            borderBottom: (theme) =>
              `1px solid ${theme.vars?.palette.divider || theme.palette.divider}`,
          }}
        >
          {SECTIONS.map((item) => (
            <Tab
              key={item.value}
              value={item.value}
              label={t(item.label)}
              component={RouterLink}
              href={item.value}
            />
          ))}
        </Tabs>
      </Box>

      {children}
    </DashboardContent>
  );
}

AccountShell.propTypes = {
  title: PropTypes.node,
  subtitle: PropTypes.node,
  children: PropTypes.node,
};
