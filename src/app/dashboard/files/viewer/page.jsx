import { CONFIG } from 'src/global-config';

import { FilesViewerView } from 'src/sections/files/file-viewer';

export const metadata = { title: `Viewer — ${CONFIG.appName}` };

export default function Page() {
  return <FilesViewerView />;
}
