import { toolkitClient } from 'src/lib/http/clients';

// ----------------------------------------------------------------------
// Blind listening test of the back-office API (ai-toolkit /backoffice/listening).
// Kept apart from backoffice.js so the two files can change independently.

const BASE = '/backoffice/listening';

const seg = (value) => encodeURIComponent(String(value));

export async function listListening() {
  const { data } = await toolkitClient.get(BASE);
  return data;
}

export async function getListeningRun(runId) {
  const { data } = await toolkitClient.get(`${BASE}/${seg(runId)}`);
  return data;
}

/** The mp3 as a Blob. The audio element cannot send the session, so we fetch it here. */
export async function getListeningAudio(runId, sampleId) {
  const { data } = await toolkitClient.get(`${BASE}/${seg(runId)}/audio/${seg(sampleId)}`, {
    responseType: 'blob',
  });
  return data;
}

/** Replace the caller's rating of one sample; null clears a field. */
export async function saveListeningRating(
  runId,
  sampleId,
  { naturalness, intelligibility, note, verdict, best }
) {
  const { data } = await toolkitClient.put(`${BASE}/${seg(runId)}/ratings/${seg(sampleId)}`, {
    naturalness: naturalness ?? null,
    intelligibility: intelligibility ?? null,
    note: note || null,
    verdict: verdict ?? null,
    best: Boolean(best),
  });
  return data;
}

/** The caller's scores as CSV text. */
export async function exportListening(runId) {
  const { data } = await toolkitClient.get(`${BASE}/${seg(runId)}/export`, {
    responseType: 'text',
    transformResponse: (body) => body,
  });
  return data;
}
