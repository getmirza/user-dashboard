'use client';

import Script from 'next/script';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// NSIN Nabz visitor statistics, public pages only. Pages with private links or account data are never counted.
// <body data-nabz-no-identify> stops it from reading names, emails and phone numbers typed in forms.
// The static home pages carry the same tag through landing-static/generate.mjs.
const PRIVATE = /^\/(dashboard|auth|back-office|share|view)(\/|$)/;

// Nabz sends nothing while this key is "1". Moving from a public page to a private one does not reload the page,
// so the script stays in memory and has to be paused.
const PAUSE_KEY = '_nz_off';
let loadedHere = false;

function setPaused(paused) {
  try {
    if (paused) window.localStorage.setItem(PAUSE_KEY, '1');
    else window.localStorage.removeItem(PAUSE_KEY);
  } catch {
    // Storage blocked by the browser: the script is still never loaded on a private page.
  }
}

export function NabzAnalytics() {
  const isPrivate = PRIVATE.test(usePathname() || '');

  // Set while rendering: Next changes the address right after the render, and Nabz counts a page at that moment.
  if (typeof window !== 'undefined') {
    if (loadedHere || !isPrivate) setPaused(isPrivate);
    // Visitor counts only, no session recording: with this name taken, Nabz does not load its recorder,
    // which is on in the vendor's settings for every visit and sends page text unmasked.
    window.__nabzRecord ??= () => undefined;
  }

  useEffect(() => {
    if (!isPrivate) {
      loadedHere = true;
      return undefined;
    }
    if (!loadedHere) return undefined;
    // The key is shared by all tabs: a public page in another tab clears it, so this tab sets it again.
    const pause = () => setPaused(true);
    window.addEventListener('storage', pause);
    window.addEventListener('pageshow', pause, true);
    return () => {
      window.removeEventListener('storage', pause);
      window.removeEventListener('pageshow', pause, true);
    };
  }, [isPrivate]);

  if (isPrivate) return null;
  return (
    <Script
      id="nabz"
      src="https://s.nsinnabz.ir/s.js"
      data-site="s_vygjk35bW1z0ldQIBQAj"
      data-edge="1"
      data-cookie="1"
      data-api="https://s.nsinnabz.ir/e"
    />
  );
}
