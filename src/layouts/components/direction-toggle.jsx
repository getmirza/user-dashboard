'use client';

import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';

import { APP_LOCALES } from 'src/locales/locale-detect';

import { useSettingsContext } from 'src/components/settings';

// ----------------------------------------------------------------------
// Toggle FA (RTL) ↔ EN (LTR)
// ----------------------------------------------------------------------

export function DirectionToggle() {
  const settings = useSettingsContext();
  const isRtl =
    (settings.state.lang || settings.state.direction) === 'fa' ||
    settings.state.direction === 'rtl';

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
      <Button
        size="small"
        onClick={toggle}
        aria-label="Toggle language and layout direction"
        variant="outlined"
        color="inherit"
        sx={{
          minWidth: 36,
          width: 36,
          height: 36,
          borderRadius: 1,
          px: 0,
          fontWeight: 700,
        }}
      >
        {isRtl ? 'EN' : 'FA'}
      </Button>
    </Tooltip>
  );
}
