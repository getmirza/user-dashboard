import { CONFIG } from 'src/global-config';

import { TasksView } from 'src/sections/back-office/tasks/view';

export const metadata = { title: `تسک‌ها — بک‌آفیس — ${CONFIG.appName}` };

export default function Page() {
  return <TasksView />;
}
