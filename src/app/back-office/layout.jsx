import { CONFIG } from 'src/global-config';
import { DashboardLayout } from 'src/layouts/dashboard';

import { SSOAuthGuard } from 'src/auth/guard/sso-auth-guard';

// ----------------------------------------------------------------------
// Back-office pages share the dashboard shell and sign-in guard; each page
// asks the AI service whether the user may use it (admin-only).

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
