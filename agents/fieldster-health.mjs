// agents/fieldster-health.mjs
// Weekday READ-ONLY contract check of the Fieldster (Key7) API endpoints the
// fleet depends on. Runs in .github/workflows/fieldster-health.yml (its own
// workflow since 2026-12-24), just after the do-not-contact sync.
//
// WHY: on 2026-10-30 Fieldster changed the stored-card endpoint's query
// parameter (customerId -> customer_id). Nothing in the fleet checked, and
// collections reporting stayed broken for over a week before anyone noticed.
// A token that expires or a field that is renamed breaks the same way: the
// collections rebuild, the do-not-contact sync and lead verification each fail
// in their own corner, hours apart. This check fails loudly in one place first.
//
// WHAT IT DOES: a handful of single-row GETs (page_size=1). For each it checks
// the HTTP status, that the body is a list, and that the fields our code reads
// are still present. It records only statuses, row counts and missing FIELD
// NAMES — never customer data, never stored-card bodies, never the API key.
//
// It also tests the appointment DETAIL call on up to 25 recent jobs (statuses
// only), because the chemical checks read chemicals from it (added 2026-12-20).
//
// WHAT IT DOES NOT DO: write anything to Fieldster, store chemical data, or
// touch payments.
//
//   node agents/fieldster-health.mjs            # run the checks
//   node agents/fieldster-health.mjs --dry-run  # print the plan, no network

import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { fieldsterConfig, fieldsterGet, rowsOf, missingFields } from "./lib/fieldster.mjs";
import { logRunREST, logFindingREST } from "./lib/run-log.mjs";

const AGENT = "fieldster-health";

// The fields each caller actually reads. If Fieldster renames one, the caller
// silently produces blanks; this list is what turns that into a red run.
export const CHECKS = [
  { name: "auth + customers", path: "customers", params: { page: 0, page_size: 1 },
    fields: ["id"], usedBy: "lead-coordinator (customer phone match)" },
  { name: "open invoices", path: "invoices", params: { page: 0, page_size: 1, balance_start: "0.01" },
    fields: ["balance", "due_date", "billing_customer", "billing_customer.id", "billing_customer.customer_number", "billing_customer.customer_name"],
    usedBy: "build_collections.py, captivated-suppress-sync" },
  { name: "appointments", path: "appointments", params: { page: 0, page_size: 1, appointment_date_start: daysAgo(7) },
    fields: ["appointment_date", "status"], usedBy: "agreement screening, lead-coordinator" },
  { name: "active agreements", path: "agreements", params: { page: 0, page_size: 1, status: "active" },
    fields: ["id"], usedBy: "agreement screening" },
];

function daysAgo(n) {
  const d = new Date(Date.now() - n * 86_400_000);
  return d.toISOString().slice(0, 10);
}

// One retry for a list call that got a server error or no answer. 401/4xx are
// answers, not blips, and are never retried. Added 2026-12-24: single HTTP 500s
// on the appointments list (Dec 11, 12 and 16) turned the whole check red.
async function getOnceMore(path, params, opts) {
  const first = await fieldsterGet(path, params, opts).catch(() => ({ ok: false, status: 0 }));
  if (first.ok || (first.status > 0 && first.status < 500)) return first;
  return fieldsterGet(path, params, opts);
}

export async function runChecks({ config = fieldsterConfig(), fetchImpl = fetch } = {}) {
  const results = [];
  let customerId = null;
  for (const c of CHECKS) {
    const r = { name: c.name, path: c.path, status: 0, rows: null, missing: [], ok: false, note: "" };
    try {
      const res = await getOnceMore(c.path, c.params, { config, fetchImpl, timeoutMs: 90_000 });
      r.status = res.status;
      const rows = res.ok ? rowsOf(res.data) : null;
      if (!res.ok) r.note = res.status === 401 ? "API key rejected or missing (401)" : `HTTP ${res.status}`;
      else if (rows === null) r.note = "response is not a list";
      else {
        r.rows = rows.length;
        if (rows.length) {
          r.missing = missingFields(rows[0], c.fields);
          if (c.path === "customers") customerId = rows[0].id ?? null;
        }
        r.ok = r.missing.length === 0;
        if (!rows.length) r.note = "no rows to check fields against";
        else if (r.missing.length) r.note = `fields missing: ${r.missing.join(", ")}`;
      }
    } catch (e) {
      r.note = e.message;
    }
    results.push(r);
    // A rejected key makes every later call a 401 too; stop instead of
    // reporting four identical failures.
    if (r.status === 401) break;
  }

  // Appointment DETAIL call. The list call above can be fine while the detail
  // call fails: on 12/16-12/17 it returned HTTP 500 for 22 of 22 Zane jobs and
  // 24 of 27 Kaleb jobs, and this check kept saying "5 checks passed" because
  // it never made one (Sunday audit 2026-12-20, R1). The chemical checks read
  // chemicals only from the detail record. Sample up to 25 recent appointments,
  // retry each failure once, fail above 25% errors. Statuses only are kept.
  if (!results.some((r) => r.status === 401)) results.push(await detailCheck({ config, fetchImpl }));

  // Stored-card endpoint: status only, body never read. 200 or 404 means the
  // route and its customer_id parameter are still accepted; 400/405 is the
  // failure mode seen 2026-10-30.
  if (customerId !== null) {
    const r = { name: "stored cards (status only)", path: "Customers/Storedcards", status: 0, rows: null, missing: [], ok: false, note: "" };
    try {
      const res = await fieldsterGet("Customers/Storedcards", { customer_id: customerId }, { config, fetchImpl, readBody: false });
      r.status = res.status;
      r.ok = res.status === 200 || res.status === 404;
      if (!r.ok) r.note = `HTTP ${res.status} (route or customer_id parameter changed?)`;
    } catch (e) { r.note = e.message; }
    results.push(r);
  }
  return results;
}

// Fieldster/Key7 answers HTTP 500 for a share of appointment detail calls as a
// known, ongoing vendor fault: fleet_jobs.detail_error ran 16-34% of jobs from
// Dec 16 to Dec 23. A fixed 25% line sat inside that band, so a 25-job sample
// flipped the check between ok and FAILED from day to day (7/25 on Dec 23).
// Above warnRate the check is DEGRADED: logged and reported, no failure. Above
// maxErrorRate, or when every call fails, it fails as before.
export async function detailCheck({ config, fetchImpl, sample = 25, maxErrorRate = 0.5, warnRate = 0.25 } = {}) {
  const r = { name: "appointment detail (chemicals)", path: "appointments/{id}", status: 0, rows: null, missing: [], ok: false, note: "" };
  try {
    const list = await getOnceMore("appointments", { page: 0, page_size: 500, appointment_date_start: daysAgo(3), appointment_date_end: daysAgo(1) }, { config, fetchImpl, timeoutMs: 90_000 });
    r.status = list.status;
    const rows = list.ok ? (rowsOf(list.data) || []) : null;
    if (!rows) { r.note = `appointment list HTTP ${list.status}`; return r; }
    // Up to 3 jobs per tech route, so a failure tied to one route is sampled.
    const perRoute = {};
    const ids = [];
    for (const a of rows) {
      if (String(a.status || "").toLowerCase() === "cancelled" || a.id == null) continue;
      const route = a.route?.name || "(none)";
      if ((perRoute[route] = (perRoute[route] || 0) + 1) > 3) continue;
      ids.push(a.id);
      if (ids.length >= sample) break;
    }
    if (!ids.length) { r.note = "no recent appointments to test the detail call on"; return r; }
    let errors = 0;
    const codes = {};
    for (const id of ids) {
      let res = await fieldsterGet(`appointments/${id}`, {}, { config, fetchImpl, readBody: false, timeoutMs: 30_000 }).catch(() => ({ ok: false, status: 0 }));
      if (!res.ok) res = await fieldsterGet(`appointments/${id}`, {}, { config, fetchImpl, readBody: false, timeoutMs: 30_000 }).catch(() => ({ ok: false, status: 0 }));
      if (!res.ok) { errors++; codes[res.status] = (codes[res.status] || 0) + 1; }
    }
    r.rows = ids.length;
    r.status = errors ? Number(Object.keys(codes)[0]) || 0 : 200;
    const rate = errors / ids.length;
    r.ok = errors < ids.length && rate <= maxErrorRate;
    r.degraded = r.ok && rate > warnRate;
    const codeText = Object.entries(codes).map(([c, n]) => `HTTP ${c || "no answer"} ×${n}`).join(", ");
    r.note = errors ? `${errors}/${ids.length} detail calls failed after a retry (${codeText})${r.ok ? (r.degraded ? ": degraded, chemicals unreadable for those jobs (known Key7 fault)" : "") : ": chemicals unreadable for those jobs"}` : "";
  } catch (e) {
    r.note = e.message;
  }
  return r;
}

export function summarize(results) {
  const failed = results.filter((r) => !r.ok);
  let md = `## Fieldster API health -- ${failed.length ? `${failed.length} problem(s)` : "all checks passed"}\n\n`;
  md += "| Check | HTTP | Rows | Result |\n|---|---|---|---|\n";
  const degraded = results.filter((r) => r.ok && r.degraded);
  for (const r of results) md += `| ${r.name} | ${r.status || "—"} | ${r.rows ?? "—"} | ${r.ok ? (r.degraded ? `degraded: ${(r.note || "").replace(/\|/g, "/")}` : "ok") : (r.note || "failed").replace(/\|/g, "/")} |\n`;
  return { failed, degraded, md };
}

async function main() {
  const config = fieldsterConfig();
  if (process.argv.includes("--dry-run")) {
    console.log(`[${AGENT}] dry run: would GET ${CHECKS.map((c) => c.path).join(", ")} and Customers/Storedcards (status only) at ${config.base} using header ${config.header}; key ${config.key ? "present" : "MISSING"}.`);
    return;
  }
  if (!config.key) {
    const msg = "FIELDSTER_API_TOKEN / FIELDSTER_API_KEY not set; nothing checked (that is not a pass).";
    console.error(`[${AGENT}] ${msg}`);
    await logRunREST(AGENT, "error", msg).catch(() => {});
    process.exitCode = 1;
    return;
  }
  const results = await runChecks({ config });
  const { failed, degraded, md } = summarize(results);
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY) { try { writeFileSync(process.env.GITHUB_STEP_SUMMARY, md, { flag: "a" }); } catch {} }
  const line = failed.length
    ? `${failed.length}/${results.length} Fieldster checks failed: ${failed.map((r) => `${r.name} (${r.note || r.status})`).join("; ")}`
    : `${results.length} Fieldster checks passed${degraded.length ? `; degraded: ${degraded.map((r) => `${r.name} (${r.note})`).join("; ")}` : ""}`;
  await logRunREST(AGENT, failed.length ? "error" : "ok", line).catch(() => {});
  if (failed.length) {
    await logFindingREST({ agent_name: AGENT, category: "integration", severity: "warning",
      finding: `${line}. Collections rebuild, do-not-contact sync and lead verification read these endpoints.` }).catch(() => {});
    process.exitCode = 1;
  } else if (degraded.length) {
    await logFindingREST({ agent_name: AGENT, category: "integration", severity: "info",
      finding: `${line}. Known Key7 detail-call fault; the chemical reports show "Detail unavailable" for those jobs.` }).catch(() => {});
  }
}

// Only run when executed directly, so tests can import runChecks/summarize.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
