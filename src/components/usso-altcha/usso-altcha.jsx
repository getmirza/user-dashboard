'use client';

import { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import { useTheme } from '@mui/material/styles';

import { ussoProxyBase } from 'src/lib/usso/auth';

// ----------------------------------------------------------------------
// Mirrors ice-monorepo packages/ui Altcha: powcha → <altcha-widget>
// challenge/verify go through same-origin USSO proxy (CORS).
// ----------------------------------------------------------------------

const FA_STRINGS = {
  ariaLinkLabel: 'بازدید از Altcha.org',
  enterCode: 'عبارت موجود در تصویر را وارد کنید',
  enterCodeAria: 'کدی که می‌شنوید را وارد کنید. برای پخش صدا Space را فشار دهید.',
  error: 'احراز هویت ناموفق بود. بعداً دوباره تلاش کنید.',
  expired: 'احراز هویت منقضی شد. دوباره تلاش کنید.',
  footer:
    'محافظت شده توسط <a href="https://altcha.org/" target="_blank" aria-label="بازدید از Altcha.org">ALTCHA</a>',
  getAudioChallenge: 'دریافت چالش صوتی',
  label: 'من ربات نیستم',
  loading: 'در حال بارگذاری...',
  reload: 'بارگذاری مجدد',
  verify: 'تایید',
  verificationRequired: 'عبارت موجود در تصویر را وارد کنید',
  verified: 'تایید شد',
  verifying: 'در حال تایید...',
  waitAlert: 'در حال تایید... لطفا منتظر بمانید.',
};

const EN_STRINGS = {
  label: "I'm not a robot",
  loading: 'Loading...',
  verified: 'Verified',
  verifying: 'Verifying...',
  error: 'Verification failed. Try again later.',
  expired: 'Verification expired. Try again.',
  enterCode: 'Enter the code from the image',
  verify: 'Verify',
  reload: 'Reload',
};

// ALTCHA renders its form controls inside a shadow DOM. Do not inherit this
// value from a user preference: the sign-in challenge is part of Mirza's
// product UI and must always use the product typeface.
const ALTCHA_FONT_FAMILY = '"Estedad Variable", Tahoma, sans-serif';

function applyWidgetStyles(host, theme) {
  const root = host?.shadowRoot;
  if (!root) return;

  const primary = theme.palette.primary.main;
  const primaryContrast = theme.palette.primary.contrastText;
  const divider = theme.palette.divider;
  const paper = theme.palette.background.paper;
  const textPrimary = theme.palette.text.primary;
  const textSecondary = theme.palette.text.secondary;

  host.style.fontFamily = ALTCHA_FONT_FAMILY;
  host.style.setProperty('--uln-altcha-font-family', ALTCHA_FONT_FAMILY);
  host.style.setProperty('--altcha-color-active', primary);

  let style = root.getElementById('uln-altcha-custom-styles');
  if (!style) {
    style = document.createElement('style');
    style.id = 'uln-altcha-custom-styles';
    root.appendChild(style);
  }
  style.textContent = `
    :host {
      font-family: "Estedad Variable", Tahoma, sans-serif !important;
    }

    .altcha,
    .altcha *,
    input,
    button,
    label {
      font-family: "Estedad Variable", Tahoma, sans-serif !important;
      font-variant-numeric: normal;
    }

    .altcha-checkbox input {
      appearance: none !important;
      -webkit-appearance: none !important;
      accent-color: ${primary} !important;
      cursor: pointer !important;
      width: 18px !important;
      height: 18px !important;
      border-radius: 4px !important;
      border: 1px solid ${divider} !important;
      background-color: ${paper} !important;
      background-position: center !important;
      background-repeat: no-repeat !important;
      background-size: 12px 12px !important;
      box-sizing: border-box !important;
      transition: background-color 0.15s, border-color 0.15s !important;
    }

    .altcha-checkbox input:checked {
      border-color: ${primary} !important;
      background-color: ${primary} !important;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='none' stroke='white' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m3.2 8.1 3 3.1 6.7-6.7'/%3E%3C/svg%3E") !important;
    }

    .altcha-checkbox input:focus-visible {
      outline: 2px solid ${primary}55 !important;
      outline-offset: 2px !important;
    }

    .altcha-code-challenge {
      background: ${paper} !important;
      border: 1px solid ${divider} !important;
      border-radius: 12px !important;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12) !important;
      padding: 1rem !important;
    }

    .altcha-code-challenge-input {
      font-family: "Estedad Variable", Tahoma, sans-serif !important;
      border: 1px solid ${divider} !important;
      border-radius: 8px !important;
      padding: 0.5rem 0.75rem !important;
      background: ${paper} !important;
      color: ${textPrimary} !important;
      font-size: 14px !important;
      outline: none !important;
      transition: border-color 0.2s, box-shadow 0.2s !important;
    }

    .altcha-code-challenge-input:focus {
      border-color: ${primary} !important;
      box-shadow: 0 0 0 2px ${primary}33 !important;
    }

    .altcha-code-challenge-image {
      border: 1px solid ${divider} !important;
      border-radius: 8px !important;
    }

    .altcha-code-challenge-verify {
      font-family: "Estedad Variable", Tahoma, sans-serif !important;
      background: ${primary} !important;
      color: ${primaryContrast} !important;
      border: none !important;
      border-radius: 8px !important;
      font-weight: 600 !important;
      font-size: 14px !important;
      padding: 0.5rem 1.25rem !important;
      cursor: pointer !important;
      transition: opacity 0.2s !important;
    }

    .altcha-code-challenge-verify:hover {
      opacity: 0.9 !important;
    }

    .altcha-code-challenge-audio,
    .altcha-code-challenge-reload {
      font-family: "Estedad Variable", Tahoma, sans-serif !important;
      border-radius: 8px !important;
      border: 1px solid ${divider} !important;
      background: transparent !important;
      color: ${textSecondary} !important;
      cursor: pointer !important;
      transition: background-color 0.2s !important;
    }

    .altcha-code-challenge-audio:hover,
    .altcha-code-challenge-reload:hover {
      background-color: ${divider}44 !important;
    }
  `;
}

export const UssoAltcha = forwardRef(function UssoAltcha(
  {
    onStateChange,
    challengeUrl = `${ussoProxyBase()}/captcha/challenge/`,
    verifyUrl = `${ussoProxyBase()}/captcha/verify/`,
    language = 'fa',
    /** Start solving as soon as the widget mounts (powcha: off|onfocus|onload|onsubmit). */
    auto = 'onload',
  },
  ref
) {
  const theme = useTheme();
  const widgetRef = useRef(null);
  const [value, setValue] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const fontFamily = ALTCHA_FONT_FAMILY;

  useEffect(() => {
    let cancelled = false;
    import('powcha').then(() => {
      if (!cancelled) setIsLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      get value() {
        return value;
      },
    }),
    [value]
  );

  useEffect(() => {
    const current = widgetRef.current;
    if (!current || !isLoaded) return undefined;

    applyWidgetStyles(current, theme);
    const frame = requestAnimationFrame(() => applyWidgetStyles(current, theme));
    const timeout = window.setTimeout(() => applyWidgetStyles(current, theme), 100);
    const observer = new MutationObserver(() => applyWidgetStyles(current, theme));
    if (current.shadowRoot) {
      observer.observe(current.shadowRoot, { childList: true, subtree: true });
    }

    const emit = (ev) => {
      const detail = ev?.detail || {};
      const payload =
        detail.payload || current.querySelector?.('input[name="altcha"]')?.value || value || null;

      setValue(payload);
      onStateChange?.({
        ...ev,
        detail: {
          ...detail,
          state: detail.state || (payload ? 'verified' : detail.state),
          payload,
        },
      });
    };

    const onState = (ev) => emit(ev);
    const onVerified = (ev) => {
      emit({
        detail: {
          state: 'verified',
          payload: ev?.detail?.payload,
        },
      });
    };

    current.addEventListener('statechange', onState);
    current.addEventListener('verified', onVerified);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      observer.disconnect();
      current.removeEventListener('statechange', onState);
      current.removeEventListener('verified', onVerified);
    };
  }, [onStateChange, isLoaded, value, fontFamily, theme]);

  const altchaTheme = {
    fontFamily,
    '--altcha-max-width': '100%',
    '--altcha-border-width': '1px',
    '--altcha-border-radius': `${theme.shape.borderRadius}px`,
    '--altcha-color-base': theme.palette.background.paper,
    '--altcha-color-border': theme.palette.divider,
    '--altcha-color-text': theme.palette.text.primary,
    '--altcha-color-border-focus': theme.palette.primary.main,
    '--altcha-color-error-text': theme.palette.error.main,
    '--altcha-color-footer-bg':
      theme.palette.mode === 'dark' ? theme.palette.grey[800] : theme.palette.grey[100],
    '--altcha-color-active': theme.palette.primary.main,
    // Checkbox
    '--altcha-color-checkbox-bg': theme.palette.primary.main,
    '--altcha-color-checkbox-border': theme.palette.primary.main,
    // Button (verify/reload)
    '--altcha-color-btn-bg': theme.palette.primary.main,
    '--altcha-color-btn-text': theme.palette.primary.contrastText,
    // Input
    '--altcha-color-input-bg': theme.palette.background.paper,
    '--altcha-color-input-border': theme.palette.divider,
    '--altcha-color-input-text': theme.palette.text.primary,
  };

  if (!isLoaded) {
    return (
      <Box sx={{ width: 1, fontFamily }}>
        <Skeleton
          variant="rectangular"
          height={56}
          sx={{
            borderRadius: `${theme.shape.borderRadius}px`,
            border: `1px solid ${theme.palette.divider}`,
          }}
        />
      </Box>
    );
  }

  return (
    <Box sx={{ width: 1, fontFamily }}>
      <altcha-widget
        ref={widgetRef}
        style={altchaTheme}
        challengeurl={challengeUrl}
        verifyurl={verifyUrl}
        credentials="include"
        auto={auto}
        strings={JSON.stringify(language === 'en' ? EN_STRINGS : FA_STRINGS)}
        hidelogo
        hidefooter
      />
    </Box>
  );
});
