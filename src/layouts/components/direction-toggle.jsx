'use client';

import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { APP_LOCALES } from 'src/locales/locale-detect';

import { useSettingsContext } from 'src/components/settings';

// ----------------------------------------------------------------------
// Toggle FA (RTL) ↔ EN (LTR)
// ----------------------------------------------------------------------

export function DirectionToggle() {
  const settings = useSettingsContext();
  const isRtl = (settings.state.lang || settings.state.direction) === 'fa' || settings.state.direction === 'rtl';

  const toggle = () => {
    const next = isRtl ? APP_LOCALES.en : APP_LOCALES.fa;
    if (typeof settings.setLocale === 'function') {
      settings.setLocale(next);
    } else {
      settings.setField('direction', next.direction);
      settings.setField('lang', next.lang);
    }
  };

  return (
    <Tooltip title={isRtl ? 'English / LTR' : 'فارسی / RTL'}>
      <IconButton
        size="small"
        onClick={toggle}
        aria-label="Toggle language and layout direction"
        sx={{
          minWidth: 40,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          px: 1,
        }}
      >
        <Typography variant="caption" fontWeight={700} sx={{ lineHeight: 1 }}>
          {isRtl ? 'EN' : 'FA'}
        </Typography>
      </IconButton>
    </Tooltip>
  );
}
