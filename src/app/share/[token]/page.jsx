import { CONFIG } from 'src/global-config';

import { ShareView } from 'src/sections/share/view';

export const metadata = { title: `Shared Document — ${CONFIG.appName}` };

export default function Page({ params }) {
  return <ShareView token={params.token} />;
}
