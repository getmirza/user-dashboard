import { CONFIG } from 'src/global-config';

// ----------------------------------------------------------------------

/**
 * Send one product event to Rybbit (loaded in the root layout).
 * Only counts, durations and fixed categories: never names, typed text or ids.
 */
export function track(name, properties = {}) {
  try {
    window.rybbit?.event?.(name, { ...properties, app_version: CONFIG.appVersion });
  } catch {
    // Telemetry must never break the page.
  }
}
