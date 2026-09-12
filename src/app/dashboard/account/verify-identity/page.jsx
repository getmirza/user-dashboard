import { CONFIG } from 'src/global-config';

import { VerifyIdentityView } from 'src/sections/verify-identity/view';

export const metadata = { title: `Identity verification — ${CONFIG.appName}` };

export default function Page() {
  return <VerifyIdentityView />;
}
