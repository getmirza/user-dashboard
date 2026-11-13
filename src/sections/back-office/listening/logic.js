// ----------------------------------------------------------------------
// Pure rules of the blind listening page. No React, so they can be tested.

export const NOTE_MAX = 500;

/** A sample counts as done when both scores are set. */
export function isDone(rating) {
  return Boolean(rating) && Boolean(rating.naturalness) && Boolean(rating.intelligibility);
}

export function countDone(samples, ratings) {
  return samples.filter((sample) => isDone(ratings[sample.sample_id])).length;
}

/** Id of the first sample without both scores, or null when all are done. */
export function firstUnrated(samples, ratings) {
  const found = samples.find((sample) => !isDone(ratings[sample.sample_id]));
  return found ? found.sample_id : null;
}

/** Ids that are unrated now. The page keeps this set so a card stays while you fill it in. */
export function unratedIds(samples, ratings) {
  return new Set(
    samples.filter((sample) => !isDone(ratings[sample.sample_id])).map((sample) => sample.sample_id)
  );
}

/** Start the ratings map from what the server sent. */
export function ratingsFrom(samples) {
  const map = {};
  samples.forEach((sample) => {
    map[sample.sample_id] = {
      naturalness: sample.naturalness ?? null,
      intelligibility: sample.intelligibility ?? null,
      note: sample.note ?? '',
    };
  });
  return map;
}

/** Payload of one save: only the three fields the server stores. */
export function toPayload(rating) {
  return {
    naturalness: rating?.naturalness ?? null,
    intelligibility: rating?.intelligibility ?? null,
    note: (rating?.note ?? '').slice(0, NOTE_MAX),
  };
}

/** Pressing the chosen score again clears it. */
export function nextScore(current, picked) {
  if (picked === null || picked === undefined) return null;
  return current === picked ? null : picked;
}
