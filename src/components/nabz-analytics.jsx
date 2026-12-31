'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';

// NSIN Nabz visitor statistics, public pages only. Pages with private links or account data are never counted.
// <body data-nabz-no-identify> stops it from reading names, emails and phone numbers typed in forms.
const PRIVATE = /^(\/(fa|en))?\/(dashboard|auth|back-office|share|view)(\/|$)/;

// Nabz sends nothing while this key is "1". Moving from a public page to a private one does not reload the page,
// so the script stays in memory and has to be paused.
const PAUSE_KEY = '_nz_off';

export function NabzAnalytics() {
  const isPrivate = PRIVATE.test(usePathname() || '');

  // Set while rendering: Next changes the address right after the render, and Nabz counts a page at that moment.
  if (typeof window !== 'undefined') {
    try {
      if (isPrivate) window.localStorage.setItem(PAUSE_KEY, '1');
      else window.localStorage.removeItem(PAUSE_KEY);
    } catch {
      // Storage blocked by the browser: the script is still not loaded on private pages.
    }
  }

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
