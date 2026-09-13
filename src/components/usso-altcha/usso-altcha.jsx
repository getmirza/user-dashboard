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

function applyWidgetFont(host, fontFamily) {
  const root = host?.shadowRoot;
  if (!root || !fontFamily) return;

  host.style.fontFamily = fontFamily;
  host.style.setProperty('--uln-altcha-font-family', fontFamily);

  let style = root.getElementById('uln-altcha-font');
  if (!style) {
    style = document.createElement('style');
    style.id = 'uln-altcha-font';
    root.appendChild(style);
  }
  style.textContent = `
    :host {
      font-family: var(--uln-altcha-font-family) !important;
    }

    .altcha,
    .altcha *,
    input,
    button,
    label {
      font-family: var(--uln-altcha-font-family) !important;
      font-variant-numeric: normal;
    }

    .altcha-code-challenge-input,
    .altcha-code-challenge-verify,
    .altcha-code-challenge-reload,
    .altcha-code-challenge-audio {
      font-family: var(--uln-altcha-font-family) !important;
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
  const fontFamily = theme.typography.fontFamily;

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

    applyWidgetFont(current, fontFamily);
    const frame = requestAnimationFrame(() => applyWidgetFont(current, fontFamily));
    const timeout = window.setTimeout(() => applyWidgetFont(current, fontFamily), 100);
    const observer = new MutationObserver(() => applyWidgetFont(current, fontFamily));
    if (current.shadowRoot) {
      observer.observe(current.shadowRoot, { childList: true, subtree: true });
    }

    const emit = (ev) => {
      const detail = ev?.detail || {};
      const payload =
        detail.payload ||
        current.querySelector?.('input[name="altcha"]')?.value ||
        value ||
        null;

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
  }, [onStateChange, isLoaded, value, fontFamily]);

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
