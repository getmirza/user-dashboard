import { toolkitClient } from 'src/lib/http/clients';

// ----------------------------------------------------------------------

const DONE = new Set(['completed', 'error', 'failed', 'cancelled']);

/**
 * Poll a task resource until terminal status.
 * @param {string} path e.g. `/ocrs/{uid}`
 */
export async function pollTask(path, { intervalMs = 2000, timeoutMs = 10 * 60 * 1000 } = {}) {
  const started = Date.now();

  while (Date.now() - started < timeoutMs) {
    const { data } = await toolkitClient.get(path);
    const status = data?.task_status || data?.status;
    if (status && DONE.has(String(status).toLowerCase())) {
      return data;
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }

  throw new Error('Task timed out');
}
