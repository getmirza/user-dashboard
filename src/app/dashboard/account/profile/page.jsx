import { CONFIG } from 'src/global-config';

import { ProfileView } from 'src/sections/account/profile-view';

export const metadata = { title: `Profile — ${CONFIG.appName}` };

export default function Page() {
  return <ProfileView />;
}
