import { Suspense } from 'react';

import { CONFIG } from 'src/global-config';

import { LegacyJudgeRedirect } from 'src/sections/back-office/compare-result/legacy-redirect';

export const metadata = { title: `داوری منوال — ${CONFIG.appName}` };

// Old shared address of manual judging; each test now has its own tab.
export default function Page() {
  return (
    <Suspense>
      <LegacyJudgeRedirect />
    </Suspense>
  );
}
