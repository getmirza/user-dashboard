'use client';

import { useState, useEffect } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Switch from '@mui/material/Switch';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { themeConfig } from 'src/theme/theme-config';
import { APP_LOCALES } from 'src/locales/locale-detect';
import { DashboardContent } from 'src/layouts/dashboard';

import { useSettingsContext } from 'src/components/settings';

// ----------------------------------------------------------------------

function getCurrentMode() {
  if (typeof document === 'undefined') return 'light';
  return (
    document.documentElement.getAttribute(themeConfig.cssVariables.colorSchemeSelector) ||
    localStorage.getItem(themeConfig.modeStorageKey) ||
    'light'
  );
}

// ----------------------------------------------------------------------

export function SettingsView() {
  const { t, currentLang } = useTranslate();
  const settings = useSettingsContext();
  const lang = currentLang?.value || settings.state.lang || 'en';
  const direction = settings.state.direction || 'ltr';
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(getCurrentMode() === 'dark');
  }, []);

  const handleDarkMode = () => {
    const newMode = isDark ? 'light' : 'dark';
    setIsDark(!isDark);
    settings.setField('mode', newMode);
    try {
      localStorage.setItem(themeConfig.modeStorageKey, newMode);
    } catch {
      /* SSR */
    }
    document.documentElement.setAttribute(themeConfig.cssVariables.colorSchemeSelector, newMode);
  };

  const applyLocale = (nextLang) => {
    const locale = APP_LOCALES[nextLang] || APP_LOCALES.en;
    if (typeof settings.setLocale === 'function') {
      settings.setLocale(locale);
    } else {
      settings.setField('lang', locale.lang);
      settings.setField('direction', locale.direction);
    }
  };

  return (
    <DashboardContent maxWidth="sm">
      <Typography variant="h4" sx={{ mb: 3 }}>
        {t('settingsPage.title')}
      </Typography>

      <Card sx={{ p: 3, mb: 3 }}>
        <Typography variant="subtitle1" sx={{ mb: 2 }}>
          {t('settingsPage.appearance')}
        </Typography>
        <FormControlLabel
          control={<Switch checked={isDark} onChange={handleDarkMode} />}
          label={t('settingsPage.darkMode')}
          sx={{ mx: 0 }}
        />
      </Card>

      <Card sx={{ p: 3, mb: 3 }}>
        <Typography variant="subtitle1" sx={{ mb: 2 }}>
          {t('settingsPage.languageLayout')}
        </Typography>
        <Stack spacing={2}>
          <FormControl size="small" fullWidth>
            <InputLabel>{t('settingsPage.language')}</InputLabel>
            <Select
              value={lang}
              onChange={(e) => applyLocale(e.target.value)}
              label={t('settingsPage.language')}
            >
              <MenuItem value="fa">فارسی (RTL)</MenuItem>
              <MenuItem value="en">English (LTR)</MenuItem>
            </Select>
          </FormControl>

          <Typography variant="body2" color="text.secondary">
            {t('settingsPage.currentLayout', { direction: direction.toUpperCase() })}
          </Typography>
        </Stack>
      </Card>

      <Alert severity="info">
        SSO: {CONFIG.auth.ssoLoginUrl} — shortener: {CONFIG.shortenerUrl}
      </Alert>
    </DashboardContent>
  );
}
