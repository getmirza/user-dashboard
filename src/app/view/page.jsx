import { Suspense } from 'react';

import { CONFIG } from 'src/global-config';

import { PublicViewer } from 'src/sections/share/public-viewer';

export const metadata = { title: `View — ${CONFIG.appName}` };

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const url = params?.url ?? null;
  return (
    <Suspense>
      <PublicViewer url={url} />
    </Suspense>
  );
}
