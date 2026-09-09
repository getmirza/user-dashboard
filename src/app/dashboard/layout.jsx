import { CONFIG } from 'src/global-config';
import { DashboardLayout } from 'src/layouts/dashboard';

import { SSOAuthGuard } from 'src/auth/guard/sso-auth-guard';

// ----------------------------------------------------------------------

export default function Layout({ children }) {
  if (CONFIG.auth.skip) {
    return <DashboardLayout>{children}</DashboardLayout>;
  }

  return (
    <SSOAuthGuard>
      <DashboardLayout>{children}</DashboardLayout>
    </SSOAuthGuard>
  );
}
