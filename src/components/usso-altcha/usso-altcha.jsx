'use client';

import { useRef, useState, useEffect, forwardRef, useCallback, useImperativeHandle } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import { useTheme } from '@mui/material/styles';

import { ussoEndpoint } from 'src/lib/usso/auth';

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
  verificationRequired: 'من ربات نیستم',
  verified: 'من ربات نیستم',
  verifying: 'در حال تایید...',
  cancel: 'لغو و شروع دوباره',
  waitAlert: 'در حال تایید... لطفا منتظر بمانید.',
};

const EN_STRINGS = {
  ariaLinkLabel: 'Visit Altcha.org',
  enterCodeAria: 'Enter the code you hear. Press Space to play the audio.',
  footer:
    'Protected by <a href="https://altcha.org/" target="_blank" aria-label="Visit Altcha.org">ALTCHA</a>',
  getAudioChallenge: 'Get audio challenge',
  label: "I'm not a robot",
  loading: 'Loading...',
  verified: "I'm not a robot",
  verifying: 'Verifying...',
  error: 'Verification failed. Try again later.',
  expired: 'Verification expired. Try again.',
  enterCode: 'Enter the code from the image',
  verificationRequired: "I'm not a robot",
  verify: 'Verify',
  reload: 'Reload',
  cancel: 'Cancel and start over',
};

// ALTCHA renders its form controls inside a shadow DOM. Do not inherit this
// value from a user preference: the sign-in challenge is part of Mirza's
// product UI and must always use the product typeface.
const ALTCHA_FONT_FAMILY = '"Estedad Variable", Tahoma, sans-serif';

function applyWidgetStyles(host, theme, language) {
  const root = host?.shadowRoot || host;
  if (!root) return;

  const primary = theme.palette.primary.main;
  const primaryContrast = theme.palette.primary.contrastText;
  const divider = theme.palette.divider;
  const paper = theme.palette.background.paper;
  const textPrimary = theme.palette.text.primary;
  const textSecondary = theme.palette.text.secondary;
  const direction = language === 'en' ? 'ltr' : 'rtl';

  host.style.fontFamily = ALTCHA_FONT_FAMILY;
  host.style.setProperty('--uln-altcha-font-family', ALTCHA_FONT_FAMILY);
  host.style.setProperty('--altcha-color-active', primary);

  let style = root.querySelector('#uln-altcha-custom-styles');
  if (!style) {
    style = document.createElement('style');
    style.id = 'uln-altcha-custom-styles';
    root.appendChild(style);
  }
  const styles = `
    :host {
      font-family: "Estedad Variable", Tahoma, sans-serif !important;
      direction: ${direction} !important;
      display: block !important;
      position: relative !important;
      width: 100% !important;
    }

    .altcha,
    .altcha *,
    input,
    button,
    label {
      font-family: "Estedad Variable", Tahoma, sans-serif !important;
      font-variant-numeric: normal;
    }

    .altcha {
      direction: ${direction} !important;
      display: flex !important;
      position: relative !important;
      width: 100% !important;
      max-width: none !important;
      box-sizing: border-box !important;
      border-color: ${divider} !important;
      border-radius: 8px !important;
      transition: border-color 0.15s ease-out, background-color 0.15s ease-out !important;
    }

    .altcha:focus-within {
      border-color: ${primary} !important;
      box-shadow: 0 0 0 2px ${primary}33 !important;
    }

    .altcha[data-state="error"] {
      border-color: ${theme.palette.error.main} !important;
    }

    .altcha-main {
      min-height: 56px !important;
      box-sizing: border-box !important;
      gap: 8px !important;
      padding: 12px 16px !important;
    }

    .altcha-label {
      color: ${textPrimary} !important;
      font-size: 14px !important;
      line-height: 22px !important;
    }

    .altcha-checkbox {
      width: 24px !important;
      height: 24px !important;
      flex: 0 0 24px !important;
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
      border-radius: 8px !important;
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16) !important;
      padding: 12px !important;
      box-sizing: border-box !important;
      position: absolute !important;
      top: calc(100% + 8px) !important;
      bottom: auto !important;
      inset-inline-start: auto !important;
      inset-inline-end: 0 !important;
      width: min(244px, calc(100vw - 32px)) !important;
      max-width: calc(100vw - 32px) !important;
      z-index: 10000000 !important;
    }

    .altcha[data-state="verified"] .altcha-code-challenge {
      display: none !important;
    }

    .altcha-code-challenge > form {
      direction: ${direction} !important;
      gap: 8px !important;
      width: 100% !important;
    }

    .altcha-code-challenge-input {
      font-family: "Estedad Variable", Tahoma, sans-serif !important;
      border: 1px solid ${divider} !important;
      border-radius: 8px !important;
      padding: 0.5rem 0.75rem !important;
      background: ${paper} !important;
      color: ${textPrimary} !important;
      font-size: 15px !important;
      line-height: 24px !important;
      outline: none !important;
      width: 100% !important;
      transition: border-color 0.15s ease-out, box-shadow 0.15s ease-out !important;
    }

    .altcha-code-challenge-input:focus {
      border-color: ${primary} !important;
      box-shadow: 0 0 0 2px ${primary}33 !important;
    }

    .altcha-code-challenge-image {
      border: 1px solid ${divider} !important;
      border-radius: 8px !important;
      height: auto !important;
      width: 220px !important;
      max-width: 100% !important;
    }

    .altcha-code-challenge-verify {
      font-family: "Estedad Variable", Tahoma, sans-serif !important;
      background: ${primary} !important;
      color: ${primaryContrast} !important;
      border: none !important;
      border-radius: 8px !important;
      font-weight: 600 !important;
      font-size: 14px !important;
      line-height: 24px !important;
      padding: 6px 16px !important;
      cursor: pointer !important;
      transition: opacity 0.15s ease-out, transform 0.15s ease-out !important;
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

    .altcha-code-challenge-verify:active {
      transform: translateY(1px) !important;
    }

    @media (prefers-reduced-motion: reduce) {
      .altcha,
      .altcha *,
      .altcha-code-challenge-input,
      .altcha-code-challenge-verify {
        transition: none !important;
      }
    }

    @media (max-width: 360px) {
      .altcha-main {
        padding-inline: 12px !important;
      }

      .altcha-code-challenge {
        padding: 8px !important;
      }
    }
  `;

  if (style.textContent !== styles) {
    style.textContent = styles;
  }
}

export const UssoAltcha = forwardRef(function UssoAltcha(
  {
    onStateChange,
    challengeUrl = ussoEndpoint('captcha/challenge'),
    verifyUrl = ussoEndpoint('captcha/verify'),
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
  const [widgetState, setWidgetState] = useState('unverified');
  const strings = language === 'en' ? EN_STRINGS : FA_STRINGS;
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

    applyWidgetStyles(current, theme, language);
    const revealChallenge = () => {
      const challenge = current.querySelector('.altcha-code-challenge');
      if (challenge && getComputedStyle(challenge).display !== 'none') {
        challenge.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    };
    const frame = requestAnimationFrame(() => {
      applyWidgetStyles(current, theme, language);
      revealChallenge();
    });
    const timeout = window.setTimeout(() => {
      applyWidgetStyles(current, theme, language);
      revealChallenge();
    }, 100);
    const observer = new MutationObserver((records) => {
      const style = current.querySelector('#uln-altcha-custom-styles');
      const hasWidgetMutation = records.some((record) => record.target !== style);

      if (hasWidgetMutation) {
        applyWidgetStyles(current, theme, language);
        requestAnimationFrame(revealChallenge);
      }
    });
    observer.observe(current.shadowRoot || current, { childList: true, subtree: true });

    const emit = (ev) => {
      const detail = ev?.detail || {};
      const payload =
        detail.payload || current.querySelector?.('input[name="altcha"]')?.value || value || null;

      setValue(payload);
      setWidgetState(detail.state || (payload ? 'verified' : 'unverified'));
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
  }, [onStateChange, isLoaded, value, fontFamily, language, theme]);

  // Let the user abort an image-code challenge or undo a verification
  // (e.g. a mistyped code) and start a fresh challenge.
  const cancel = useCallback(() => {
    const current = widgetRef.current;
    current?.reset?.();
    setValue(null);
    setWidgetState('unverified');
    onStateChange?.({ detail: { state: 'unverified', payload: null } });
  }, [onStateChange]);

  const canCancel = ['code', 'verifying', 'verified'].includes(widgetState);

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
    <Box id="usso-altcha-anchor" sx={{ position: 'relative', width: 1, minHeight: 58, fontFamily }}>
      <altcha-widget
        ref={widgetRef}
        style={altchaTheme}
        challengeurl={challengeUrl}
        verifyurl={verifyUrl}
        credentials="include"
        auto={auto}
        language={language}
        strings={JSON.stringify(strings)}
        hidelogo
        hidefooter
      />
      {canCancel && (
        <Button
          type="button"
          size="small"
          color="inherit"
          onClick={cancel}
          sx={{ mt: 0.5, fontFamily, color: 'text.secondary' }}
        >
          {strings.cancel}
        </Button>
      )}
    </Box>
  );
});
