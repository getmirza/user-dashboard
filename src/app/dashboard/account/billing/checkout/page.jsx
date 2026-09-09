import { CONFIG } from 'src/global-config';

import { BillingCheckoutView } from 'src/sections/billing/checkout-view';

export const metadata = { title: `Checkout — ${CONFIG.appName}` };

export default function Page() {
  return <BillingCheckoutView />;
}
