'use client';

import { useState, useEffect } from 'react';

import Tooltip from '@mui/material/Tooltip';
import SvgIcon from '@mui/material/SvgIcon';
import IconButton from '@mui/material/IconButton';
import { useColorScheme } from '@mui/material/styles';

import { useSettingsContext } from 'src/components/settings';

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
        {/* Our standard light/dark icons, the same as appearat's ThemeToggle:
            lucide's outline sun and moon, showing the mode the page is in now.
            The tooltip says what a click does. SvgIcon's own style fills the
            shape, so `fill: none` goes in sx to keep it an outline. */}
        <SvgIcon
          sx={{ width: 20, height: 20, fill: 'none' }}
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {isDark ? (
            <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
          ) : (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </>
          )}
        </SvgIcon>
      </IconButton>
    </Tooltip>
  );
}
