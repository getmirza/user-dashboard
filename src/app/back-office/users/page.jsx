import { CONFIG } from 'src/global-config';

import { UsersView } from 'src/sections/back-office/users/view';

export const metadata = { title: `کاربران — بک‌آفیس — ${CONFIG.appName}` };

export default function Page() {
  return <UsersView />;
}
