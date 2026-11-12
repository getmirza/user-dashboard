import { CONFIG } from 'src/global-config';

import { TaskDetailView } from 'src/sections/back-office/tasks/detail-view';

export const metadata = { title: `جزئیات تسک — بک‌آفیس — ${CONFIG.appName}` };

export default async function Page({ params }) {
  const { type, uid } = await params;
  return <TaskDetailView key={`${type}:${uid}`} type={type} uid={uid} />;
}
