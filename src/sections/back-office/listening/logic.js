// ----------------------------------------------------------------------
// Pure rules of the blind listening page. No React, so they can be tested.

export const NOTE_MAX = 500;

export const VERDICTS = [
  { value: 'good', label: 'خوب', color: 'success' },
  { value: 'ok', label: 'قابل قبول', color: 'warning' },
  { value: 'reject', label: 'مردود', color: 'error' },
];

/** Done with a one-click verdict, or (the older way) with both 1–5 scores. */
export function isDone(rating) {
  if (!rating) return false;
  return Boolean(rating.verdict) || (Boolean(rating.naturalness) && Boolean(rating.intelligibility));
}

export function countDone(samples, ratings) {
  return samples.filter((sample) => isDone(ratings[sample.sample_id])).length;
}

// Small stable hash, so the blind order of versions is the same on every load.
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Versions of the same sentence side by side; sentences in form order. */
export function groupBySentence(runId, samples) {
  const groups = new Map();
  const formOrder = [...samples].sort((a, b) => a.sample_id.localeCompare(b.sample_id));
  formOrder.forEach((sample) => {
    if (!groups.has(sample.text)) groups.set(sample.text, { text: sample.text, samples: [] });
    groups.get(sample.text).samples.push(sample);
  });
  return [...groups.values()].map((group) => ({
    ...group,
    samples: [...group.samples].sort(
      (a, b) => hash(`${runId}:${a.sample_id}`) - hash(`${runId}:${b.sample_id}`)
    ),
  }));
}

export const groupDone = (group, ratings) =>
  group.samples.every((sample) => isDone(ratings[sample.sample_id]));

/** Index of the first sentence with a version still without a verdict, or null. */
export function firstOpenSentence(groups, ratings) {
  const index = groups.findIndex((group) => !groupDone(group, ratings));
  return index === -1 ? null : index;
}

/** Pressing the chosen verdict again clears it; a version that is not acceptable is not best. */
export function verdictPatch(rating, picked) {
  const verdict = rating?.verdict === picked ? null : picked;
  return verdict === null || verdict === 'reject' ? { verdict, best: false } : { verdict };
}

/** One best per sentence. Pressing best again clears it. Returns patches per sample id. */
export function bestPatch(group, ratings, sampleId) {
  const patches = {};
  group.samples.forEach(({ sample_id: id }) => {
    if (id !== sampleId && ratings[id]?.best) patches[id] = { best: false };
  });
  const current = ratings[sampleId];
  if (current?.best) {
    patches[sampleId] = { best: false };
  } else {
    const acceptable = current?.verdict === 'good' || current?.verdict === 'ok';
    patches[sampleId] = acceptable ? { best: true } : { best: true, verdict: 'good' };
  }
  return patches;
}

/** «همه مردودند»: every version of the sentence that is not rejected yet. */
export function rejectPatch(group, ratings) {
  const patches = {};
  group.samples.forEach(({ sample_id: id }) => {
    const rating = ratings[id];
    if (rating?.verdict !== 'reject' || rating?.best) patches[id] = { verdict: 'reject', best: false };
  });
  return patches;
}

/** Start the ratings map from what the server sent. */
export function ratingsFrom(samples) {
  const map = {};
  samples.forEach((sample) => {
    map[sample.sample_id] = {
      naturalness: sample.naturalness ?? null,
      intelligibility: sample.intelligibility ?? null,
      note: sample.note ?? '',
      verdict: sample.verdict ?? null,
      best: Boolean(sample.best),
    };
  });
  return map;
}

/** Payload of one save: the fields the server stores; old scores are kept as they are. */
export function toPayload(rating) {
  return {
    naturalness: rating?.naturalness ?? null,
    intelligibility: rating?.intelligibility ?? null,
    note: (rating?.note ?? '').slice(0, NOTE_MAX),
    verdict: rating?.verdict ?? null,
    best: Boolean(rating?.best),
  };
}
