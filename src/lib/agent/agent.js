import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { createClient } from 'src/lib/http/create-client';

// ----------------------------------------------------------------------

// Mirza's agent, the same talk as in the Qalam app and the bot. Contract: hub
// docs/LIBRARY_WORKSPACE_PLAN_2026-12.md. With no address in the build
// the page shows files and nobody to give work to.
const client = createClient({ baseURL: CONFIG.agentUrl, loginUrl: paths.auth.signIn });
// Which release asked. Only on our own origin, where a header needs no preflight.
if (CONFIG.agentUrl.startsWith('/')) {
  client.defaults.headers.common['X-App-Version'] = `web-${CONFIG.appVersion}`;
}

export const hasAgent = () => !!CONFIG.agentUrl;

/** What changed after `since` (0: the latest messages). */
export async function readFeed(since = 0) {
  const { data } = await client.get('/feed', { params: { since } });
  return data;
}

/** Safe to repeat: one `ref` is asked once. `retry` asks a failed one again. */
export async function askAgent({ ref, text, retry = false }) {
  const { data } = await client.put(`/messages/${ref}`, { text, retry });
  return data;
}

/** The tap on a yes/no question of the agent. */
export async function answerAgent(ref, yes) {
  const { data } = await client.post(`/messages/${ref}/answer`, { yes });
  return data;
}

/** Switch a standing order; all of them come back. */
export async function switchOrder(id, on) {
  const { data } = await client.post(`/orders/${id}`, { on });
  return data.orders;
}

export async function downloadAgentFile(ref) {
  const { data } = await client.get(`/files/${ref}`, {
    responseType: 'blob',
    timeout: 15 * 60_000, // a video on a slow line
  });
  return data;
}
