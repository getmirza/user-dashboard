import { CONFIG } from 'src/global-config';

import { OcrView } from 'src/sections/ocr/view';

export const metadata = { title: `Image to Text — ${CONFIG.appName}` };

export default function Page() {
  return <OcrView />;
}
