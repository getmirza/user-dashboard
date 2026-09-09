import { CONFIG } from 'src/global-config';

import { SignInView } from 'src/sections/auth/sign-in-view';

export const metadata = { title: `Sign in — ${CONFIG.appName}` };

export default function Page() {
  return <SignInView />;
}
