/** Extract a human-readable message from a JSON API error body. */
export function apiErrorMessage(json, fallback = 'Request failed') {
  return (
    json?.message?.fa ||
    json?.message?.en ||
    (typeof json?.detail === 'string' ? json.detail : null) ||
    (typeof json?.error === 'string' ? json.error : null) ||
    fallback
  );
}

export async function parseJsonSafe(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export function authHeaders(extra = {}) {
  const headers = { Accept: 'application/json', ...extra };
  // lazy import avoided — callers pass token or we read here
  return headers;
}
