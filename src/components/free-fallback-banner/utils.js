// ----------------------------------------------------------------------

/**
 * True when a toolkit task or chat message ran on the free/grace tier.
 * Source: ai-toolkit `FreeFallbackFieldsMixin` (task status) and
 * `completion_extra.free_fallback` (chat message).
 */
export function isFreeFallback(item) {
  if (!item) return false;
  return Boolean(
    item.is_free_fallback ||
    item.fallback_notice ||
    item.fallback_tier === 'grace' ||
    item.fallback_state === 'grace' ||
    item.completion_extra?.free_fallback
  );
}
