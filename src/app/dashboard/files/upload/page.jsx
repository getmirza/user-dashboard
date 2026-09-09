import { CONFIG } from 'src/global-config';

import { FilesUploadView } from 'src/sections/files/upload-view';

export const metadata = { title: `Upload — ${CONFIG.appName}` };

export default function Page() {
  return <FilesUploadView />;
}
