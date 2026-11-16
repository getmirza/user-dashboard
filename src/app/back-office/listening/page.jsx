import { CONFIG } from 'src/global-config';

import { ListeningListView } from 'src/sections/back-office/listening/list-view';

export const metadata = { title: `داوری شنیداری — بک‌آفیس — ${CONFIG.appName}` };

export default function Page() {
  return <ListeningListView />;
}
