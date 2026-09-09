'use client';

import { useEffect } from 'react';

import { View500 } from 'src/sections/error';

// ----------------------------------------------------------------------

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <View500 onReset={reset} />;
}
