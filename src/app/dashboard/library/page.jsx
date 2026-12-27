import { CONFIG } from 'src/global-config';

import { LibraryView } from 'src/sections/library/view';

export const metadata = { title: `Library — ${CONFIG.appName}` };

export default function Page() {
  return <LibraryView />;
}
