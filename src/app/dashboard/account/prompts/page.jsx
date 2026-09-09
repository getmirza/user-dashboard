import { CONFIG } from 'src/global-config';

import { PromptsView } from 'src/sections/prompts/view';

export const metadata = { title: `My prompts — ${CONFIG.appName}` };

export default function Page() {
  return <PromptsView />;
}
