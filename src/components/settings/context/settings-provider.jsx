'use client';

import { isEqual } from 'es-toolkit';
import { getCookie, getStorage } from 'minimal-shared/utils';
import { useCookies, useLocalStorage } from 'minimal-shared/hooks';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import { detectFromNavigator, applyLocaleToDocument } from 'src/locales/locale-detect';

import { SettingsContext } from './settings-context';
import { SETTINGS_STORAGE_KEY } from '../settings-config';

// ----------------------------------------------------------------------

export function SettingsProvider({
  children,
  cookieSettings,
  defaultSettings,
  storageKey = SETTINGS_STORAGE_KEY,
}) {
  const isCookieEnabled = !!cookieSettings;
  const useStorage = isCookieEnabled ? useCookies : useLocalStorage;
  const initialSettings = isCookieEnabled ? cookieSettings : defaultSettings;
  const getStorageValue = isCookieEnabled ? getCookie : getStorage;

  const { state, setState, resetState, setField } = useStorage(storageKey, initialSettings);

  const [openDrawer, setOpenDrawer] = useState(false);
  const didClientDetect = useRef(false);

  const onToggleDrawer = useCallback(() => {
    setOpenDrawer((prev) => !prev);
  }, []);

  const onCloseDrawer = useCallback(() => {
    setOpenDrawer(false);
  }, []);

  const canReset = !isEqual(state, defaultSettings);

  const onReset = useCallback(() => {
    resetState(defaultSettings);
  }, [defaultSettings, resetState]);

  // Version check — then client-detect from navigator if no persisted prefs
  useEffect(() => {
    const storedValue = getStorageValue(storageKey);
    let shouldDetect = !storedValue;

    if (storedValue) {
      try {
        if (!storedValue.version || storedValue.version !== defaultSettings.version) {
          shouldDetect = true;
        }
      } catch {
        shouldDetect = true;
      }
    }

    if (shouldDetect && !didClientDetect.current) {
      didClientDetect.current = true;
      const locale = detectFromNavigator();
      const next = {
        ...defaultSettings,
        lang: locale.lang,
        direction: locale.direction,
      };
      resetState(next);
      applyLocaleToDocument(locale);
      return;
    }

    // Repair mismatched pairs from older cookies (e.g. fa + ltr)
    if (state?.lang === 'fa' && state?.direction !== 'rtl') {
      const locale = { lang: 'fa', direction: 'rtl' };
      setState({ ...state, ...locale });
      applyLocaleToDocument(locale);
      return;
    }
    if (state?.lang === 'en' && state?.direction !== 'ltr') {
      const locale = { lang: 'en', direction: 'ltr' };
      setState({ ...state, ...locale });
      applyLocaleToDocument(locale);
      return;
    }

    if (state?.lang && state?.direction) {
      applyLocaleToDocument({ lang: state.lang, direction: state.direction });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLocale = useCallback(
    ({ lang, direction }) => {
      setState({
        ...state,
        lang,
        direction,
      });
      applyLocaleToDocument({ lang, direction });
    },
    [setState, state]
  );

  const memoizedValue = useMemo(
    () => ({
      canReset,
      onReset,
      openDrawer,
      onCloseDrawer,
      onToggleDrawer,
      state,
      setState,
      setField,
      setLocale,
    }),
    [
      canReset,
      onReset,
      openDrawer,
      onCloseDrawer,
      onToggleDrawer,
      state,
      setField,
      setState,
      setLocale,
    ]
  );

  return <SettingsContext value={memoizedValue}>{children}</SettingsContext>;
}
