import { Suspense } from 'react';

import { CONFIG } from 'src/global-config';

import { CompareResultView } from 'src/sections/back-office/compare-result/view';

export const metadata = { title: `داوری لب مطلب — ${CONFIG.appName}` };

export default function Page() {
  return (
    <Suspense>
      <CompareResultView kind="gist" />
    </Suspense>
  );
}
