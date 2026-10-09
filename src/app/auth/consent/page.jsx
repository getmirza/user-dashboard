import { Suspense } from 'react';

import { CONFIG } from 'src/global-config';

import { ConsentView } from 'src/sections/auth/consent-view';

export const metadata = { title: `Access request — ${CONFIG.appName}` };

export default function Page() {
  return (
    <Suspense>
      <ConsentView />
    </Suspense>
  );
}
