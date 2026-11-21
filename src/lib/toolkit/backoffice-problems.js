import { toolkitClient } from 'src/lib/http/clients';

// ----------------------------------------------------------------------
// Problems found in judging (ai-toolkit /backoffice/problems/{kind}).
// kind is one of ocr, gist, listening.

const BASE = '/backoffice/problems';

const seg = (value) => encodeURIComponent(String(value));

/** { kind, categories, items } */
export async function getProblems(kind) {
  const { data } = await toolkitClient.get(`${BASE}/${seg(kind)}`);
  return data;
}

/** Change the status ('open' | 'resolved') or the type of one problem. */
export async function saveProblemState(kind, key, { status, category }) {
  const body = { key };
  if (status) body.status = status;
  if (category) body.category = category;
  const { data } = await toolkitClient.put(`${BASE}/${seg(kind)}/state`, body);
  return data;
}

/** Ask the assistant to set the type of every problem that has none; { categorized }. */
export async function categorizeProblems(kind) {
  const { data } = await toolkitClient.post(`${BASE}/${seg(kind)}/categorize`);
  return data;
}
