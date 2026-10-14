import { SSOAuthGuard } from 'src/auth/guard/sso-auth-guard';

// Device approval is only valid for a signed-in user; the guard sends guests to
// sign-in with returnTo = this URL (query included) and brings them back.
export default function Layout({ children }) {
  return <SSOAuthGuard>{children}</SSOAuthGuard>;
}
