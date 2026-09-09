import { CONFIG } from 'src/global-config';

import { BillingView } from 'src/sections/billing/view';

export const metadata = { title: `Billing — ${CONFIG.appName}` };

export default function Page() {
  return <BillingView />;
}
