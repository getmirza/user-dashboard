import { CONFIG } from 'src/global-config';

import { DesignView } from 'src/sections/design/view';

export const metadata = { title: `Brand kit — ${CONFIG.appName}` };

export default function Page() {
  return <DesignView />;
}
