import { CONFIG } from 'src/global-config';

import { ApiKeysView } from 'src/sections/account/api-keys-view';

export const metadata = { title: `API keys — ${CONFIG.appName}` };

export default function Page() {
  return <ApiKeysView />;
}
