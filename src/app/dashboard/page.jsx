import { CONFIG } from 'src/global-config';

import { HomeView } from 'src/sections/home/view';

export const metadata = { title: `Home — ${CONFIG.appName}` };

export default function Page() {
  return <HomeView />;
}
