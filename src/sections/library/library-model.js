// Pure logic of Mirza's page: the user's files, the talk with the agent, and
// links to a file or a moment. No React and no network here.

export const ALL = 'all';
/** Files the user may hand over with one message. */
export const MAX_GIVEN = 10;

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

/** The message as the agent reads it: the files handed over, then the words. */
export function withFiles(text, files) {
  const links = files.map((f) => `[${f.name.replace(/[[\]()\n]/g, ' ').trim()}](file:${f.id})`);
  return [links.join('، '), text].filter(Boolean).join('\n');
}

/** The user's own words again, in pieces: plain text, and { name, id, second } for a file. */
export function splitFiles(text) {
  const pieces = [];
  let from = 0;
  for (const match of text.matchAll(/\[([^\]\n]*)\]\((file:[^)\s]+)\)/g)) {
    const file = parseFileLink(match[2]);
    if (file) {
      pieces.push(text.slice(from, match.index), { name: match[1], ...file });
      from = match.index + match[0].length;
    }
  }
  return [...pieces, text.slice(from)].filter(Boolean);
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

const idOf = (user) => user.uid || user.user_id || user.sub || user.id || '';

/** The account a page belongs to, for keeping things apart. */
export const accountOf = (user) => (user ? idOf(user) : '');

/** Another person, or the same one in another workspace (that is who pays). */
export const otherAccount = (shown, now) =>
  accountOf(shown) !== accountOf(now) ||
  (!!shown.workspace_id && !!now.workspace_id && shown.workspace_id !== now.workspace_id);

const UNSENT = 'mirza:unsent';

/** Questions the server never took. They live as long as the tab. */
export function readUnsent(store, account) {
  try {
    const kept = JSON.parse(store.getItem(UNSENT));
    return kept?.account === account ? kept.items : [];
  } catch {
    return [];
  }
}

export function keepUnsent(store, account, messages) {
  const items = messages
    .filter((m) => m.state === 'local' || m.reason?.startsWith('refused_'))
    // Left while on its way: "again" is safe, one id is asked once.
    .map((m) => ({ ...m, state: 'failed', reason: m.reason ?? 'refused_network' }));
  try {
    if (items.length) store.setItem(UNSENT, JSON.stringify({ account, items }));
    else store.removeItem(UNSENT);
  } catch {
    // No storage in this browser: they last as long as the page.
  }
}

/** Which words tell why there is no answer. */
export function failureText(reason) {
  if (reason === 'no_credit') return 'noCredit';
  if (reason === 'refused_429') return 'tooMany';
  return reason?.startsWith('refused_') ? 'refused' : 'failed';
}
