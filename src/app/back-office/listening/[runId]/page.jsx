import { CONFIG } from 'src/global-config';

import { ListeningRunView } from 'src/sections/back-office/listening/run-view';

export const metadata = { title: `داوری شنیداری — بک‌آفیس — ${CONFIG.appName}` };

export default async function Page({ params }) {
  const { runId } = await params;
  return <ListeningRunView key={runId} runId={runId} />;
}
