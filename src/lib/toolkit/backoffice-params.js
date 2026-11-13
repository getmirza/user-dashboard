// ----------------------------------------------------------------------
// Pure helpers that shape query parameters for the back-office API
// (ai-toolkit app/apps/backoffice). No imports, so they can be unit-tested.

/** Drop empty filters so the query string carries only what was chosen. */
export function compactParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== ''
    )
  );
}

/** Start of a calendar day picked by the admin (browser time zone), as ISO text. */
export function startOfDay(date) {
  return date ? new Date(`${date}T00:00:00`).toISOString() : undefined;
}

/** End of a calendar day picked by the admin (browser time zone), as ISO text. */
export function endOfDay(date) {
  return date ? new Date(`${date}T23:59:59.999`).toISOString() : undefined;
}

/** Map UI task filters to the API query names. */
export function taskListParams({
  type,
  status,
  channel,
  userId,
  refundState,
  since,
  until,
  before,
  limit,
} = {}) {
  return compactParams({
    type,
    status,
    channel,
    user_id: userId,
    refund_state: refundState,
    since: startOfDay(since),
    until: endOfDay(until),
    before,
    limit,
  });
}
