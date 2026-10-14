import { Suspense } from 'react';

import { CONFIG } from 'src/global-config';

import { DeviceView } from 'src/sections/auth/device-view';

export const metadata = { title: `Device sign-in — ${CONFIG.appName}` };

export default function Page() {
  return (
    <Suspense>
      <DeviceView />
    </Suspense>
  );
}
