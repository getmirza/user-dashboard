import { CONFIG } from 'src/global-config';

import { ProblemsView } from 'src/sections/back-office/problems/view';

export const metadata = { title: `مشکلات — بک‌آفیس — ${CONFIG.appName}` };

export default function Page() {
  return <ProblemsView />;
}
