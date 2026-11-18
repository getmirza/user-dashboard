'use client';

import { useState, useEffect } from 'react';

import Tooltip from '@mui/material/Tooltip';
import SvgIcon from '@mui/material/SvgIcon';
import IconButton from '@mui/material/IconButton';
import { useColorScheme } from '@mui/material/styles';

import { useSettingsContext } from 'src/components/settings';
import { settingIcons } from 'src/components/settings/drawer/icons';

// ----------------------------------------------------------------------

export function ThemeModeToggle({ sx, ...other }) {
  const [mounted, setMounted] = useState(false);
  const settings = useSettingsContext();
  const { mode, setMode, colorScheme } = useColorScheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeMode = mounted
    ? colorScheme || mode || settings.state?.mode || 'light'
    : settings.state?.mode || 'light';
  const isDark = activeMode === 'dark';

  const handleToggle = () => {
    const nextMode = isDark ? 'light' : 'dark';
    setMode(nextMode);
    if (typeof settings.setState === 'function') {
      settings.setState({ mode: nextMode });
    }
  };

  return (
    <Tooltip title={isDark ? 'حالت روشن (Light mode)' : 'حالت تاریک (Dark mode)'}>
      <IconButton
        size="small"
        onClick={handleToggle}
        aria-label="Toggle light/dark mode"
        aria-pressed={isDark}
        sx={[
          {
            width: 36,
            height: 36,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            color: 'text.secondary',
            transition: (theme) => theme.transitions.create(['color', 'border-color']),
            '&:hover': {
              color: 'text.primary',
              borderColor: 'text.primary',
            },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...other}
      >
        {/* The standard light/dark icon of all our dashboards (cloud and moon,
            same as the settings drawer and the ice apps' ColorSchemeButton).
            It stays the same in both modes; the tooltip says what a click does. */}
        <SvgIcon sx={{ width: 22, height: 22 }}>{settingIcons.moon}</SvgIcon>
      </IconButton>
    </Tooltip>
  );
}
