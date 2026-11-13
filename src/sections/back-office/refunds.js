// ----------------------------------------------------------------------
// Refund state of a task in the back office. Values match the API
// (ai-toolkit app/apps/backoffice/tasks.py, refund_state_of):
//   needs_review — saas refused the refund; a person must look. Not retried.
//   pending      — refund not accepted yet; the server retries it.
//   refunded     — coins were given back.
// Pure, so it can be unit-tested.

export const REFUND_STATE_OPTIONS = [
  { value: 'needs_review', label: 'نیازمند بررسی', color: 'error' },
  { value: 'pending', label: 'در انتظار بازپرداخت', color: 'warning' },
  { value: 'refunded', label: 'بازپرداخت شد', color: 'success' },
];

/** The two states an operator acts on; used by the task list filter. */
export const REFUND_FILTER_OPTIONS = ['pending', 'needs_review'].map(refundOption);

export function refundOption(state) {
  return REFUND_STATE_OPTIONS.find((option) => option.value === state);
}

/** Label with the allowlisted error code, e.g. «نیازمند بررسی (refund_conflict)». */
export function refundStateText(state, errorCode) {
  if (!state) return '—';
  const label = refundOption(state)?.label ?? String(state);
  return errorCode ? `${label} (${errorCode})` : label;
}

/**
 * Counts of refunds waiting, from the summary API. Returns null when the
 * server does not send them (older version), so the page does not show 0.
 */
export function refundCounts(summary) {
  const refunds = summary?.refunds;
  if (!refunds || typeof refunds !== 'object') return null;
  return {
    pending: Number(refunds.pending) || 0,
    needs_review: Number(refunds.needs_review) || 0,
  };
}

/** Refund filter from the page address; anything unknown means no filter. */
export function readRefundFilter(value) {
  return REFUND_FILTER_OPTIONS.some((option) => option.value === value) ? value : '';
}

/** Keep only rows in the chosen refund state (no filter keeps all rows). */
export function rowsWithRefund(rows, state) {
  const list = rows || [];
  return state ? list.filter((row) => row.refund_state === state) : list;
}
