'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useAvatarUrl } from 'src/lib/usso/use-avatar';

import { Iconify } from 'src/components/iconify';

import { useMockedUser } from 'src/auth/hooks';

// ----------------------------------------------------------------------
// Compact profile block shown at the bottom of the sidebar
// ----------------------------------------------------------------------

export function NavProfile({ sx }) {
  const { user } = useMockedUser();
  const avatarUrl = useAvatarUrl(user);

  return (
    <Box
      sx={[
        {
          px: 2,
          py: 1.5,
          borderTop: '1px solid',
          borderColor: 'var(--layout-nav-border-color, rgba(145,158,171,0.12))',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Stack direction="row" alignItems="center" spacing={1.25}>
        <Avatar
          src={avatarUrl}
          alt={user?.displayName}
          sx={{ width: 36, height: 36, flexShrink: 0 }}
        >
          {user?.displayName?.charAt(0).toUpperCase()}
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="subtitle2"
            noWrap
            sx={{ color: 'var(--layout-nav-text-primary-color)', lineHeight: 1.3 }}
          >
            {user?.displayName ?? 'User'}
          </Typography>
          <Typography
            variant="caption"
            noWrap
            sx={{ color: 'var(--layout-nav-text-disabled-color)', display: 'block' }}
          >
            {user?.email ?? ''}
          </Typography>
        </Box>

        <Stack direction="row" spacing={0.25} sx={{ flexShrink: 0 }}>
          <Tooltip title="Billing">
            <IconButton
              component={RouterLink}
              href={paths.dashboard.billing}
              size="small"
              sx={{ color: 'var(--layout-nav-text-secondary-color)', width: 28, height: 28 }}
            >
              <Iconify icon="solar:wallet-bold-duotone" width={16} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Settings">
            <IconButton
              component={RouterLink}
              href={paths.dashboard.settings}
              size="small"
              sx={{ color: 'var(--layout-nav-text-secondary-color)', width: 28, height: 28 }}
            >
              <Iconify icon="solar:settings-bold-duotone" width={16} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
    </Box>
  );
}
