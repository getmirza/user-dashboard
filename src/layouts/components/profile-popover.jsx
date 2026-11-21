'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import MenuItem from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';
import { ussoLogout } from 'src/lib/usso/auth';
import { useAvatarUrl } from 'src/lib/usso/use-avatar';

import { Iconify } from 'src/components/iconify';

import { useMockedUser } from 'src/auth/hooks';

// ----------------------------------------------------------------------

function useMenuItems() {
  const { t } = useTranslate();

  return [
    {
      label: t('profilePopover.profile'),
      icon: 'solar:user-bold-duotone',
      href: paths.dashboard.profile,
      description: t('profilePopover.profileDesc'),
    },
    {
      label: t('profilePopover.prompts'),
      icon: 'solar:document-text-bold-duotone',
      href: paths.dashboard.prompts,
      description: t('profilePopover.promptsDesc'),
    },
    {
      label: t('profilePopover.settings'),
      icon: 'solar:settings-bold-duotone',
      href: paths.dashboard.settings,
      description: t('profilePopover.settingsDesc'),
    },
    {
      label: t('profilePopover.billing'),
      icon: 'solar:wallet-bold-duotone',
      href: paths.dashboard.billing,
      description: t('profilePopover.billingDesc'),
    },
    {
      label: t('profilePopover.support'),
      icon: 'solar:chat-square-call-bold-duotone',
      action: 'support',
      description: t('profilePopover.supportDesc'),
    },
  ];
}

// ----------------------------------------------------------------------

export function ProfilePopover({ sx }) {
  const { t } = useTranslate();
  const { user } = useMockedUser();
  const avatarUrl = useAvatarUrl(user);
  const menuItems = useMenuItems();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleOpen = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleItemClick = (item) => {
    handleClose();
    if (item.action === 'support') {
      if (typeof window !== 'undefined' && window.$chatwoot) {
        window.$chatwoot.toggle('open');
      }
    }
  };

  const handleLogout = async () => {
    handleClose();
    try {
      await ussoLogout();
    } finally {
      // Full navigation (not router.push) so every in-memory auth/query
      // state resets -- logout must not leave stale "authenticated" UI
      // behind even if the API call above fails.
      window.location.href = '/auth/sign-in';
    }
  };

  return (
    <>
      <IconButton onClick={handleOpen} sx={[{ p: 0.5 }, ...(Array.isArray(sx) ? sx : [sx])]}>
        <Avatar src={avatarUrl} alt={user?.displayName} sx={{ width: 32, height: 32 }}>
          {user?.displayName?.charAt(0).toUpperCase()}
        </Avatar>
      </IconButton>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: { width: 260, mt: 1, borderRadius: 2, boxShadow: 3 },
          },
        }}
      >
        {/* User info */}
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle2" noWrap>
            {user?.displayName ?? t('profilePopover.defaultUser')}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
            {user?.email ?? ''}
          </Typography>
        </Box>

        <Divider sx={{ borderStyle: 'dashed' }} />

        {/* Menu items */}
        <MenuList sx={{ px: 1, py: 0.5 }}>
          {menuItems.map((item) => (
            <MenuItem
              key={item.label}
              onClick={() => handleItemClick(item)}
              {...(item.href && !item.action ? { component: RouterLink, href: item.href } : {})}
              sx={{ borderRadius: 1, py: 1, px: 1.5, mb: 0.25 }}
            >
              <ListItemIcon sx={{ minWidth: 32 }}>
                <Iconify icon={item.icon} width={20} />
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                secondary={item.description}
                primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                secondaryTypographyProps={{ variant: 'caption', noWrap: true }}
              />
            </MenuItem>
          ))}
        </MenuList>

        <Divider sx={{ borderStyle: 'dashed' }} />

        {/* Logout */}
        <Box sx={{ px: 1, py: 0.5 }}>
          <MenuItem
            onClick={handleLogout}
            sx={{ borderRadius: 1, py: 1, px: 1.5, color: 'error.main' }}
          >
            <ListItemIcon sx={{ minWidth: 32, color: 'error.main' }}>
              <Iconify icon="solar:logout-2-bold-duotone" width={20} />
            </ListItemIcon>
            <ListItemText
              primary={t('profilePopover.logout')}
              primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
            />
          </MenuItem>
        </Box>
      </Popover>
    </>
  );
}
