// agents/lib/narrator-rotation.mjs
// Which editors the Narrator FILL run looks at first, and what it remembers
// about each one between runs.
//
// Why (2026-12-21): every FILL run walked the editors in the same fixed order
// (planned topics, then alphabetical), skipped the ones already at 70%+, and
// spent its 5 candidate attempts on the same five editors near the line. Runs
// 50504848428, 50706489047 and 50709809443 (Dec 17-21) each tried the same
// editors, each kept or held them, and left 162-164 editors never read.
//
// The rotation keeps a small record per editor (last outcome, score, when) and
// orders the next run:
//   1. editors never seen before, in the old priority order,
//   2. editors whose back-off has passed, emptiest/lowest score first,
//   3. editors still backing off, the one due soonest first.
// Hand drafts are not reordered: runFill puts them first and they do not use up
// the write batch unless they import.
//
// The record is plain JSON (query ids, keywords, scores, dates; no secrets).
// The workflow carries it between runs with actions/cache. A missing, unreadable
// or foreign record is treated as empty, which is the old fixed order: safe.

export const ROTATION_VERSION = 1;

const DAY = 24 * 3600 * 1000;

// How long an editor waits before it is tried again, by its last outcome.
export const BACKOFF_DAYS = {
  imported: 14,    // just improved; give the score time to matter
  protected: 14,   // already at or above the protect line; re-read now and then
  tied: 7,         // a fresh draft only matched the editor; no gain
  kept: 7,         // a fresh draft scored lower than the editor
  held: 7,         // the critic review held the draft
  "hand-kept": 7,  // a hand draft that matches or trails the editor
  error: 1,        // usually a network or provider blip; try again tomorrow
};

const normKey = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();

export function emptyState() {
  return { version: ROTATION_VERSION, editors: {} };
}

// Never throws: anything unreadable is an empty record.
export function parseState(text) {
  try {
    const s = JSON.parse(String(text ?? ""));
    if (!s || typeof s !== "object" || s.version !== ROTATION_VERSION) return emptyState();
    if (!s.editors || typeof s.editors !== "object" || Array.isArray(s.editors)) return emptyState();
    const editors = {};
    for (const [id, e] of Object.entries(s.editors)) {
      if (!e || typeof e !== "object") continue;
      const at = Date.parse(e.at);
      if (!Number.isFinite(at) || !(e.outcome in BACKOFF_DAYS)) continue;
      editors[id] = {
        keyword: String(e.keyword || ""),
        outcome: e.outcome,
        score: Number.isFinite(e.score) ? e.score : null,
        at: new Date(at).toISOString(),
      };
    }
    return { version: ROTATION_VERSION, editors };
  } catch {
    return emptyState();
  }
}

export function serializeState(state) {
  return JSON.stringify(state, null, 1) + "\n";
}

export function dueAt(entry) {
  const at = Date.parse(entry?.at);
  if (!Number.isFinite(at)) return 0;
  return at + (BACKOFF_DAYS[entry.outcome] ?? 0) * DAY;
}

// queries: the de-duplicated editor list in the old priority order.
// handKeywords: keywords that have a reviewed hand draft (kept first, as before).
// Returns { ordered, counts } where counts says how many fell in each tier.
export function orderForRun(queries, state, { now = Date.now(), handKeywords = [] } = {}) {
  const hand = new Set([...handKeywords].map(normKey));
  const editors = state?.editors || {};
  const first = [], fresh = [], due = [], cooling = [];
  queries.forEach((q, i) => {
    const id = q.query || q.id;
    if (hand.has(normKey(q.keyword))) { first.push({ q, i }); return; }
    const e = editors[id];
    if (!e) { fresh.push({ q, i }); return; }
    const when = dueAt(e);
    if (when <= now) due.push({ q, i, e });
    else cooling.push({ q, i, when });
  });
  // Empty editors (null score) are the biggest possible gain, then lowest score,
  // then the one tried longest ago, then the old priority order.
  const scoreKey = (e) => (e.score === null ? -1 : e.score);
  due.sort((a, b) => scoreKey(a.e) - scoreKey(b.e) || Date.parse(a.e.at) - Date.parse(b.e.at) || a.i - b.i);
  cooling.sort((a, b) => a.when - b.when || a.i - b.i);
  const ordered = [...first, ...fresh, ...due, ...cooling].map(x => x.q);
  return { ordered, counts: { hand: first.length, fresh: fresh.length, due: due.length, cooling: cooling.length } };
}

export function recordOutcome(state, id, keyword, outcome, score, now = Date.now()) {
  if (!id || !(outcome in BACKOFF_DAYS)) return state;
  state.editors[id] = {
    keyword: String(keyword || ""),
    outcome,
    score: Number.isFinite(score) ? score : null,
    at: new Date(now).toISOString(),
  };
  return state;
}

// Drop editors that no longer exist in the project so the record stays small.
export function pruneState(state, liveIds) {
  const keep = new Set(liveIds);
  for (const id of Object.keys(state.editors)) if (!keep.has(id)) delete state.editors[id];
  return state;
}
