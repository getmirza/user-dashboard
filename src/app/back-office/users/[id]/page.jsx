import { CONFIG } from 'src/global-config';

import { UserDetailView } from 'src/sections/back-office/users/detail-view';

export const metadata = { title: `کاربر — بک‌آفیس — ${CONFIG.appName}` };

export default async function Page({ params }) {
  const { id } = await params;
  return <UserDetailView key={id} userId={id} />;
}
