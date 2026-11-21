import { toolkitClient } from 'src/lib/http/clients';

// ----------------------------------------------------------------------
// Back-office blind judging of gist (لب مطلب) candidates. The API never
// returns system names before a batch is revealed; neither does this module.

const BASE = '/backoffice/compare';

export async function getMe() {
  const { data } = await toolkitClient.get(`${BASE}/me`);
  return data;
}

export async function listBatches() {
  const { data } = await toolkitClient.get(`${BASE}/batches`);
  return data || [];
}

export async function importBatch(bundle, { replace = false } = {}) {
  const { data } = await toolkitClient.post(`${BASE}/batches/import`, bundle, {
    params: replace ? { replace: true } : undefined,
  });
  return data;
}

export async function getBatch(batch) {
  const { data } = await toolkitClient.get(`${BASE}/batches/${encodeURIComponent(batch)}`);
  return data;
}

export async function getSource(batch, sid) {
  const { data } = await toolkitClient.get(
    `${BASE}/batches/${encodeURIComponent(batch)}/sources/${encodeURIComponent(sid)}`
  );
  return data;
}

export async function getPair(batch, pair) {
  const { data } = await toolkitClient.get(
    `${BASE}/batches/${encodeURIComponent(batch)}/pairs/${encodeURIComponent(pair)}`
  );
  return data;
}

export async function saveJudgment(batch, pair, judgment) {
  const { data } = await toolkitClient.put(
    `${BASE}/batches/${encodeURIComponent(batch)}/pairs/${encodeURIComponent(pair)}/judgment`,
    judgment
  );
  return data;
}

export async function revealBatch(batch) {
  const { data } = await toolkitClient.post(`${BASE}/batches/${encodeURIComponent(batch)}/reveal`);
  return data;
}

export async function getResults(batch) {
  const { data } = await toolkitClient.get(`${BASE}/batches/${encodeURIComponent(batch)}/results`);
  return data;
}

export async function exportJudgments(batch) {
  const { data } = await toolkitClient.get(`${BASE}/batches/${encodeURIComponent(batch)}/export`);
  return data;
}

function rankingUrl(batch, sid) {
  return `${BASE}/batches/${encodeURIComponent(batch)}/sources/${encodeURIComponent(sid)}/ranking`;
}

export async function getRanking(batch, sid) {
  const { data } = await toolkitClient.get(rankingUrl(batch, sid));
  return data;
}

export async function saveRanking(batch, sid, ranking) {
  await toolkitClient.put(rankingUrl(batch, sid), ranking);
}

function batchUrl(batch) {
  return `${BASE}/batches/${encodeURIComponent(batch)}`;
}

/** Scoreboard over the texts the caller has ranked (names and machine scores). */
export async function getShowcase(batch) {
  const { data } = await toolkitClient.get(`${batchUrl(batch)}/showcase`);
  return data;
}

/** One ranked text: every model's summary, named, with scores and the caller's edits. */
export async function getTextShowcase(batch, sid) {
  const { data } = await toolkitClient.get(
    `${batchUrl(batch)}/sources/${encodeURIComponent(sid)}/showcase`
  );
  return data;
}

export async function saveFeedback(batch, sid, system, feedback) {
  await toolkitClient.put(
    `${batchUrl(batch)}/sources/${encodeURIComponent(sid)}/feedback/${encodeURIComponent(system)}`,
    feedback
  );
}
