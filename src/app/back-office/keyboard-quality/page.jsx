import { CONFIG } from 'src/global-config';

import { KeyboardQualityView } from 'src/sections/back-office/keyboard-quality/view';

export const metadata = { title: `کیفیت کیبورد — بک‌آفیس — ${CONFIG.appName}` };

export default function Page() {
  return <KeyboardQualityView />;
}
