// The assistant sometimes writes a version's hidden id ("6afa…-a") instead of its
// label; show the label the judge sees ("نسخهٔ ۴") instead.
export function withCandidateNames(text, labels) {
  if (!text || !labels?.size) return text;
  // Longest ids first, so an id that contains another one is replaced whole.
  const ids = [...labels.keys()].filter(Boolean).sort((a, b) => b.length - a.length);
  return ids.reduce((result, id) => result.split(id).join(labels.get(id)), text);
}
