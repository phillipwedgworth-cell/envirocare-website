// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: agents/lib/run-log.mjs
// Commit: fix(agents): fleet at top form — cost_usd/usd_cost unified, run rows always dated, site-reviewer dedup+unpause, aeo-watch failure finalizer, NeuronWriter hard budget, BrightLocal false-zero guard, seo-monitor baseline fallback, crew on schedule
// Push: main (via branch + PR)
// ─────────────────────────────────────
// agents/lib/run-log.mjs
// Dependency-free agent_runs heartbeat writer for scripts that don't use
// lib/supabase.mjs (morning-brief, daily-rollup, neuronwriter-narrator auth
// with SUPABASE_SERVICE_KEY over raw REST and never pulled in the supabase-js
// client). One row per run — this is what the watchdog's expected-run
// heartbeat check reads, so EVERY scheduled script must call it on both
// success and failure. An agent that dies before logging shows up as OVERDUE
// once its last success ages past schedule + grace (the Morning Brief
// blind spot: it failed daily for weeks while the watchdog reported green).

import { computeCost } from "./model-rates.mjs";

const PROJECT_REF = "dyoujmyleihcpqgeifre"; // same fallback ref morning-brief already hardcodes

// ─── A-5 (2026-12-09): every run row gets a summary and a real start ─────────
// On 2026-12-09, 16 of 20 agents that ran in the last 14 days had a null
// summary on EVERY row, and started_at == ended_at on every row, so an "ok"
// that did nothing could not be told apart from one that did the work
// (agent_runs, read 2026-12-09). Both writers (this file and
// lib/supabase.mjs logAgentRun) now use these two helpers.

// A run that passes no summary gets its output's first meaningful line,
// marked derived so a reader knows the agent did not write it.
export function defaultSummary(status, output) {
  const text = output == null ? "" : (typeof output === "string" ? output : JSON.stringify(output));
  const line = text.split("\n")
    .map((l) => l.replace(/^[\s#>*|`-]+/, "").replace(/[\s|]+$/, "").trim())
    .find((l) => l.length > 0) ?? "";
  return { line: (line || `status=${status}; no output`).slice(0, 200), derived: true };
}

// The scheduled agents run as one node process per run (GitHub Actions), so
// process start is run start. A warm serverless instance can outlive one run;
// an uptime past RUN_START_MAX_S is not trusted and falls back to "now".
const RUN_START_MAX_S = 6 * 3600;
export function runStartedAt(nowMs = Date.now(), uptimeS = process.uptime()) {
  const ok = Number.isFinite(uptimeS) && uptimeS > 0 && uptimeS < RUN_START_MAX_S;
  return new Date(ok ? nowMs - uptimeS * 1000 : nowMs).toISOString();
}

export async function logRunREST(agentName, status, output, summary = null) {
  const key = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;
  if (!key) {
    console.warn(`[${agentName}] no SUPABASE_SERVICE_KEY/SUPABASE_KEY — run not logged to agent_runs`);
    return false;
  }
  const base = (process.env.SUPABASE_URL || `https://${PROJECT_REF}.supabase.co`)
    .trim().replace(/\/+$/, "");
  try {
    const res = await fetch(`${base}/rest/v1/agent_runs`, {
      method: "POST",
      headers: {
        apikey: key,
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify([{
        agent_name: agentName,
        agent: agentName,
        status,
        // An object passed here used to be String()-ed into "[object Object]", so
        // captivated-suppress-sync logged 13+ days of unreadable rows (Sunday audit
        // 2026-10-04). Serialize objects; keep strings as they are.
        output: (output !== null && typeof output === "object"
          ? JSON.stringify(output) : String(output ?? "")).slice(0, 2000),
        // This logger fires once, at the end of a run. Stamp start AND end so
        // readers that filter on started_at (the watchdog's cadence check, ad-hoc
        // audits) see the row. Sep 4 2026: rows with started_at NULL made a
        // healthy fleet look like 3 agents. started_at is the process start
        // (runStartedAt) so duration is real, not 0.0s.
        summary: summary ?? defaultSummary(status, output),
        started_at: runStartedAt(),
        ended_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      }]),
    });
    if (!res.ok) {
      console.error(`[${agentName}] agent_runs log failed: ${res.status} ${(await res.text().catch(() => "")).slice(0, 200)}`);
    }
    return res.ok;
  } catch (e) {
    console.error(`[${agentName}] agent_runs log failed: ${e.message}`);
    return false;
  }
}

// Sibling of logRunREST for agent_findings — lets a plain-REST script surface a
// human-readable "here's what I did / found" row that the Command Center's
// "Recent Findings" panel renders. Non-fatal: returns false on any problem.
export async function logFindingREST({ agent_name, category = "info", severity = "info", finding, page_url = null, run_date }) {
  const key = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;
  if (!key || !finding) {
    console.warn(`[${agent_name}] finding not logged (missing key or text)`);
    return false;
  }
  const base = (process.env.SUPABASE_URL || `https://${PROJECT_REF}.supabase.co`)
    .trim().replace(/\/+$/, "");
  const today = run_date || new Date().toISOString().slice(0, 10);
  try {
    const res = await fetch(`${base}/rest/v1/agent_findings`, {
      method: "POST",
      headers: {
        apikey: key,
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify([{
        agent_name, category, severity,
        page_url,
        finding: String(finding).slice(0, 1000),
        run_date: today,
      }]),
    });
    if (!res.ok) console.error(`[${agent_name}] agent_findings log failed: ${res.status} ${(await res.text().catch(()=> "")).slice(0,200)}`);
    return res.ok;
  } catch (e) {
    console.error(`[${agent_name}] agent_findings log failed: ${e.message}`);
    return false;
  }
}


// Dependency-free agent_costs writer for raw-fetch agents (Neuron Narrator).
// Before 2026-11-29 the Narrator called the Messages API with fetch and logged
// nothing, so its spend never reached agent_costs. Awaited; never throws.
export async function logCostREST(agentName, model, usage, { role = "worker", durationMs = null } = {}) {
  const key = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_KEY;
  if (!key) return false;
  const base = (process.env.SUPABASE_URL || `https://${PROJECT_REF}.supabase.co`)
    .trim().replace(/\/+$/, "");
  const inputTokens = usage?.input_tokens ?? 0;
  const outputTokens = usage?.output_tokens ?? 0;
  const usd = computeCost(model, inputTokens, outputTokens, agentName);
  try {
    const res = await fetch(`${base}/rest/v1/agent_costs`, {
      method: "POST",
      headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify([{
        agent_name: agentName, model, role,
        input_tokens: inputTokens, output_tokens: outputTokens,
        cost_usd: usd, usd_cost: usd, duration_ms: durationMs,
      }]),
    });
    if (!res.ok) console.warn(`[${agentName}] agent_costs log failed: ${res.status}`);
    return res.ok;
  } catch (e) {
    console.warn(`[${agentName}] agent_costs log failed: ${e.message}`);
    return false;
  }
}
