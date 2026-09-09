import { CONFIG } from 'src/global-config';

import { FilesView } from 'src/sections/files/view';

export const metadata = { title: `Files — ${CONFIG.appName}` };

export default function Page() {
  return <FilesView />;
}
