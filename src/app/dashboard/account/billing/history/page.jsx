import { CONFIG } from 'src/global-config';

import { BillingHistoryView } from 'src/sections/billing/history-view';

export const metadata = { title: `Billing history — ${CONFIG.appName}` };

export default function Page() {
  return <BillingHistoryView />;
}
