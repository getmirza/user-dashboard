// Pure logic of the library page: which files a question covers, the talk with
// the agent, and links to a moment. No React and no network here.

export const ALL = 'all';
/** The agent takes at most this many picked files. */
export const MAX_PICKED = 50;

const fold = (text) =>
  (text || '').toLowerCase().replaceAll('ي', 'ی').replaceAll('ك', 'ک').replaceAll('\u200c', ' ');

/** Live items of the chosen library, newest first, matching the search. */
export function visibleSources(sources, { library = ALL, search = '' } = {}) {
  const words = fold(search).split(/\s+/).filter(Boolean);
  return sources
    .filter((s) => !s.deleted && (library === ALL || s.library_id === library))
    .filter((s) => words.every((word) => fold(`${s.title} ${s.url ?? ''}`).includes(word)))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

/**
 * What a question may read: the picked files, else the open library, else
 * everything (null). Without `canScope` the server would ignore a choice, so
 * none is sent and the page says "everything".
 */
export function scopeOf({ picked, library, canScope }) {
  if (!canScope) return null;
  if (picked.size) return { source_ids: [...picked] };
  return library === ALL ? null : { library_id: library };
}

/** A new message id: `app` and 32 hex digits, as the agent expects. */
export const newRef = () => `app${crypto.randomUUID().replaceAll('-', '')}`;

/** Newer copies replace older ones; questions not taken yet stay last. */
export function mergeMessages(old, items) {
  const all = new Map(old.map((m) => [m.ref, m]));
  items.forEach((m) => {
    // `rev` is the server's order: a slow reply must not undo what came later.
    if (!(all.get(m.ref)?.rev > m.rev)) all.set(m.ref, m);
  });
  return [...all.values()].sort(
    (a, b) => (a.state === 'local') - (b.state === 'local') || a.at - b.at
  );
}

export const isWorking = (m) => m.role === 'user' && ['waiting', 'answering'].includes(m.state);

/** `file:ID` or `file:ID@SECOND` in an answer. */
export function parseFileLink(href) {
  const match = /^file:([A-Za-z0-9-]+)(?:@(\d+))?$/.exec(href || '');
  return match && { id: match[1], second: match[2] === undefined ? null : Number(match[2]) };
}

/** 84 → 01:24, 3845 → 1:04:05. */
export function clock(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const pad = (n) => String(n).padStart(2, '0');
  const [h, m, s] = [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60];
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** The sentence being said at `second` (index), or -1. */
export const sentenceAt = (segments, second) => segments.findLastIndex((s) => s.start <= second);
