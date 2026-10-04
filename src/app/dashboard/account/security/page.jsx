import { CONFIG } from 'src/global-config';

import { SecurityView } from 'src/sections/account/security-view';

export const metadata = { title: `Sign-in & security — ${CONFIG.appName}` };

export default function Page() {
  return <SecurityView />;
}
