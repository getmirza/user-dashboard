import { CONFIG } from 'src/global-config';

import { TasksView } from 'src/sections/back-office/tasks/view';

export const metadata = { title: `تسک‌ها — بک‌آفیس — ${CONFIG.appName}` };

export default async function Page({ searchParams }) {
  const params = await searchParams;
  // ?refund=pending|needs_review comes from the summary cards.
  return <TasksView initialRefund={params?.refund} />;
}
