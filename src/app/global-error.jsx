'use client';

import { useEffect } from 'react';

import { PlainErrorPage } from 'src/components/error/plain-error-page';

// ----------------------------------------------------------------------
// Replaces the root layout when it fails, so it must not depend on the theme,
// settings or any provider: those may be what broke (tests/error-page.test.jsx).

export default function GlobalError({ error }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="fa" dir="rtl">
      <body style={{ margin: 0 }}>
        <PlainErrorPage />
      </body>
    </html>
  );
}
