'use client';

import { useEffect } from 'react';

import { PlainErrorPage } from 'src/components/error/plain-error-page';

// ----------------------------------------------------------------------
// The error stays in the browser console for debugging; the user only sees
// the plain page (tests/error-page.test.jsx).

export default function Error({ error }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <PlainErrorPage />;
}
