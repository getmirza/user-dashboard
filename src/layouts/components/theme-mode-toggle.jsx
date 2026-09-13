'use client';

import Tooltip from '@mui/material/Tooltip';
import SvgIcon from '@mui/material/SvgIcon';
import IconButton from '@mui/material/IconButton';
import { useColorScheme } from '@mui/material/styles';

import { useSettingsContext } from 'src/components/settings';

// ----------------------------------------------------------------------

export function ThemeModeToggle({ sx, ...other }) {
  const settings = useSettingsContext();
  const { mode, setMode, colorScheme } = useColorScheme();

  const activeMode = colorScheme || mode || settings.state.mode || 'light';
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
        sx={[
          {
            width: 36,
            height: 36,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            color: isDark ? 'warning.main' : 'text.secondary',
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
        <SvgIcon sx={{ width: 20, height: 20 }}>
          {isDark ? (
            /* Sun Icon */
            <g fill="currentColor">
              <circle cx="12" cy="12" r="5" />
              <path
                d="M12 1v2.5M12 20.5V23M3.22 3.22l1.77 1.77M19.01 19.01l1.77 1.77M1 12h2.5M20.5 12H23M4.99 19.01l-1.77 1.77M20.78 3.22l-1.77 1.77"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          ) : (
            /* Moon Icon */
            <path
              fill="currentColor"
              d="M12.3 2a10 10 0 0 0-.19 2a10 10 0 0 0 10 10c.7 0 1.37-.07 2.01-.19A10 10 0 0 1 12.3 2"
            />
          )}
        </SvgIcon>
      </IconButton>
    </Tooltip>
  );
}
