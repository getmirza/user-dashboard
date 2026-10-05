import { CONFIG } from 'src/global-config';

import { DictateView } from 'src/sections/dictate/view';

export const metadata = { title: `Dictate — ${CONFIG.appName}` };

export default function Page() {
  return <DictateView />;
}
