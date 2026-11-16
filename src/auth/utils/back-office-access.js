// Whether to show the back-office in the menu.
//
// Same idea as the AI service's rule (ai-toolkit apps/backoffice/access.py):
// a scope "<action>:<resource>" whose resource covers "ai/backoffice", such as
// "*:*", "admin:ai/*" or "read:ai/backoffice". This only hides the menu item;
// the server still checks every request.

const BACK_OFFICE_RESOURCE = 'ai/backoffice';

function resourceCovers(pattern) {
  const regex = new RegExp(
    `^${pattern
      .split('*')
      .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('.*')}$`
  );
  return regex.test(BACK_OFFICE_RESOURCE);
}

export function canSeeBackOffice(user) {
  const scopes = user?.scopes ?? user?.claims?.scopes ?? [];
  return scopes.some((scope) => {
    const at = String(scope).indexOf(':');
    return at > 0 && resourceCovers(String(scope).slice(at + 1));
  });
}
