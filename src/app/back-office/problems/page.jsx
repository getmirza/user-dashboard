import { Suspense } from 'react';

import { CONFIG } from 'src/global-config';

import { ProblemsView } from 'src/sections/back-office/problems/view';

export const metadata = { title: `مشکلات کاربران — بک‌آفیس — ${CONFIG.appName}` };

export default function Page() {
  // The open problem is in the address (?p=…), which is known only in the browser.
  return (
    <Suspense>
      <ProblemsView />
    </Suspense>
  );
}
