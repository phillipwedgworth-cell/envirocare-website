// agents/lib/narrator-breaker.mjs
// F11 (Wednesday pass 2026-12-23): the Narrator's FILL loop kept spending with
// nothing to show for it. Last import 2026-12-16 22:05; every FILL run since read
// "0 imported", while agent_costs shows $25.48 for it in 7 days (94% of fleet spend).
// Every narrator code push also starts a FILL run, so each attempted fix added spend.
//
// Rule: if the last BREAKER_RUNS FILL runs all imported 0 drafts, a scheduled or
// push-triggered FILL run stops before any model call and says why. A manual run
// (workflow_dispatch, NARRATOR_IGNORE_BREAKER=1) always goes ahead, and the first run
// that imports resets the rule. SCORE runs are never affected (no model calls).

export const BREAKER_RUNS = 3;

// Pull the plain text out of an agent_runs.summary value (jsonb {line} or string).
export function summaryText(summary) {
  if (summary == null) return "";
  if (typeof summary === "string") {
    try { const j = JSON.parse(summary); if (j && typeof j.line === "string") return j.line; } catch { /* plain text */ }
    return summary;
  }
  if (typeof summary === "object" && typeof summary.line === "string") return summary.line;
  return String(summary);
}

// Imported count of one FILL summary, or null when the row is not a FILL row
// (score runs, crashes) or cannot be read. Unreadable is never counted as zero.
export function importedCount(summary) {
  const t = summaryText(summary);
  if (!/^fill:/i.test(t.trim())) return null;
  const m = t.match(/(\d+)\s+imported\b/i);
  return m ? Number(m[1]) : null;
}

// rows: newest first, each { summary }. Returns { skip, reason, considered }.
export function breakerDecision(rows, { runs = BREAKER_RUNS, override = false } = {}) {
  const counts = [];
  for (const r of rows || []) {
    const n = importedCount(r?.summary);
    if (n === null) continue;
    counts.push(n);
    if (counts.length >= runs) break;
  }
  if (override) return { skip: false, reason: "breaker overridden for this run", considered: counts.length };
  if (counts.length < runs) return { skip: false, reason: `only ${counts.length} readable FILL runs; breaker needs ${runs}`, considered: counts.length };
  if (counts.every((n) => n === 0)) {
    return { skip: true, reason: `last ${runs} FILL runs imported 0 drafts; FILL paused until a manual run (NARRATOR_IGNORE_BREAKER=1) imports one`, considered: counts.length };
  }
  return { skip: false, reason: "a recent FILL run imported a draft", considered: counts.length };
}

// Reads the newest narrator rows over Supabase REST. Any failure to read means
// "do not trip": a broken read must not silently stop the agent.
export async function recentNarratorRuns(limit = 12) {
  const key = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;
  if (!key) return null;
  const base = (process.env.SUPABASE_URL || "https://dyoujmyleihcpqgeifre.supabase.co").trim().replace(/\/+$/, "");
  try {
    const res = await fetch(`${base}/rest/v1/agent_runs?agent=eq.neuronwriter-narrator&order=started_at.desc&limit=${limit}&select=summary,started_at`, {
      headers: { apikey: key, authorization: `Bearer ${key}` },
    });
    if (!res.ok) return null;
    const rows = await res.json();
    return Array.isArray(rows) ? rows : null;
  } catch { return null; }
}
