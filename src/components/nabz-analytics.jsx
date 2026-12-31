'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';

// NSIN Nabz visitor statistics, public pages only. Pages with private links or account data never load it.
// <body data-nabz-no-identify> stops it from reading names, emails and phone numbers typed in forms.
const PRIVATE = /^(\/(fa|en))?\/(dashboard|auth|back-office|share|view)(\/|$)/;

export function NabzAnalytics() {
  if (PRIVATE.test(usePathname() || '')) return null;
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
