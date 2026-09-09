import { CONFIG } from 'src/global-config';

import { VoiceView } from 'src/sections/voice/view';

export const metadata = { title: `Voice / Transcribe — ${CONFIG.appName}` };

export default function Page() {
  return <VoiceView />;
}
