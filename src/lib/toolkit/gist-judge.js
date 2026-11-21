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

// ----------------------------------------------------------------------
// Pictures come one by one from their own address (inline_images=false), so the
// browser keeps them, and the next sample can be fetched while this one is judged.

const FRESH_MS = 2 * 60 * 1000;
const MAX_PICTURES = 150;
const early = new Map(); // key -> { promise, at }: a sample fetched ahead, used once
const pictures = new Map(); // address -> Promise<Blob>

const sourceUrl = (batch, sid) =>
  `${BASE}/batches/${encodeURIComponent(batch)}/sources/${encodeURIComponent(sid)}`;

/** The answer fetched ahead for `key` if it is still fresh; otherwise a new request. */
function fromEarly(key, fetch) {
  const hit = early.get(key);
  early.delete(key);
  if (hit && Date.now() - hit.at < FRESH_MS) return hit.promise.catch(() => fetch());
  return fetch();
}

function ahead(key, fetch) {
  const hit = early.get(key);
  if (hit && Date.now() - hit.at < FRESH_MS) return hit.promise;
  const promise = fetch();
  promise.catch(() => early.delete(key));
  early.set(key, { promise, at: Date.now() });
  return promise;
}

/** True for a picture address from the API; false for an inline data: picture. */
export function isPictureAddress(src) {
  return typeof src === 'string' && src.startsWith('/');
}

/** One picture as a Blob, fetched once per page visit (the browser cache keeps it longer). */
export function getPicture(address) {
  if (!pictures.has(address)) {
    const promise = toolkitClient
      .get(address, { responseType: 'blob' })
      .then(({ data }) => data)
      .catch((err) => {
        pictures.delete(address);
        throw err;
      });
    pictures.set(address, promise);
    if (pictures.size > MAX_PICTURES) pictures.delete(pictures.keys().next().value);
  }
  return pictures.get(address);
}

const fetchSource = async (batch, sid) =>
  (await toolkitClient.get(sourceUrl(batch, sid), { params: { inline_images: false } })).data;

const fetchRanking = async (batch, sid) =>
  (await toolkitClient.get(rankingUrl(batch, sid), { params: { inline_images: false } })).data;

export function getSource(batch, sid) {
  return fromEarly(`source:${batch}:${sid}`, () => fetchSource(batch, sid));
}

function warmPictures(list) {
  list.filter(isPictureAddress).forEach((address) => getPicture(address).catch(() => {}));
}

/** Fetch a sample's versions and their pictures ahead, so showing them is instant. */
export function prefetchRanking(batch, sid) {
  ahead(`ranking:${batch}:${sid}`, () => fetchRanking(batch, sid))
    .then((r) => warmPictures(r.candidates.flatMap((c) => c.images || [])))
    .catch(() => {});
}

/** Fetch the next sample (original page and versions) while this one is judged. */
export function prefetchSample(batch, sid) {
  ahead(`source:${batch}:${sid}`, () => fetchSource(batch, sid))
    .then((s) => warmPictures(s.images || []))
    .catch(() => {});
  prefetchRanking(batch, sid);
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

export function getRanking(batch, sid) {
  return fromEarly(`ranking:${batch}:${sid}`, () => fetchRanking(batch, sid));
}

export async function saveRanking(batch, sid, ranking) {
  // A ranking fetched ahead would now be out of date.
  early.delete(`ranking:${batch}:${sid}`);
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
