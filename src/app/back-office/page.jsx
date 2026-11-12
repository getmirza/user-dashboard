import { CONFIG } from 'src/global-config';

import { SummaryView } from 'src/sections/back-office/summary/view';

export const metadata = { title: `خلاصه — بک‌آفیس — ${CONFIG.appName}` };

export default function Page() {
  return <SummaryView />;
}
