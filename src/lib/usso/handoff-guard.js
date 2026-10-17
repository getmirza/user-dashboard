// ----------------------------------------------------------------------
// USSO OAuth handoff codes are single-use (server does GETDEL, 60s TTL).
// The sign-in effect can run more than once for the same code (React
// Strict Mode, changing effect deps), and a second redeem answers 401
// `oauth_handoff_invalid`. Claim each code once per component instance.
// ----------------------------------------------------------------------

export function createHandoffGuard() {
  const claimed = new Set();

  return {
    claim(code) {
      if (!code || claimed.has(code)) return false;
      claimed.add(code);
      return true;
    },
  };
}
