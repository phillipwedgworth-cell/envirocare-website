/**
 * earned-mentions — reader for agents/knowledge/earned-mentions.json.
 *
 * The tracker records actual corrections and published mentions on sources
 * AI answers cite (BBB, Birdeye, ContractorsRanked, ...). These helpers are
 * pure so agents and tests share one definition of "stale" and "done".
 *
 *  - competitor-watcher turns stale rows into findings (category "earned-mention").
 *  - keyword-opportunity attaches the open sources for a query's market to its
 *    finding details, so a page plan sits next to the off-site work for that market.
 */
import { readFileSync } from "node:fs";

export const STATUSES = ["idea", "drafted", "sent", "replied", "accepted", "live", "corrected", "declined"];
export const DONE = new Set(["live", "corrected", "declined"]);
const DAY = 86_400_000;

export function loadTracker(path = new URL("../knowledge/earned-mentions.json", import.meta.url)) {
  return JSON.parse(readFileSync(path, "utf8"));
}

/** Schema problems as strings; empty array means the tracker is valid. */
export function validateTracker(t) {
  const errs = [];
  const ids = new Set();
  for (const r of t?.rows ?? []) {
    const at = r.id ?? "(no id)";
    if (!r.id) errs.push(`${at}: missing id`);
    if (ids.has(r.id)) errs.push(`${at}: duplicate id`);
    ids.add(r.id);
    if (!STATUSES.includes(r.status)) errs.push(`${at}: bad status "${r.status}"`);
    if (!r.source || !r.market) errs.push(`${at}: source and market are required`);
    if (["sent", "replied", "accepted"].includes(r.status) && !r.pitchDate) errs.push(`${at}: ${r.status} needs pitchDate`);
    if (["live", "corrected"].includes(r.status) && !(r.publishedUrl && r.verifiedAt)) {
      errs.push(`${at}: ${r.status} needs publishedUrl and verifiedAt (a search snippet is not a verification)`);
    }
    for (const k of ["pitchDate", "lastActionDate", "verifiedAt"]) {
      if (r[k] != null && !/^\d{4}-\d{2}-\d{2}$/.test(r[k])) errs.push(`${at}: ${k} must be YYYY-MM-DD`);
    }
  }
  return errs;
}

/**
 * Alerts for rows that need a human:
 *  - open rows (not live/corrected/declined) untouched for followUpDays
 *  - live/corrected rows whose verification is older than reverifyDays
 *    (rankings and listings drift; a month-old #1 is not a current #1)
 */
export function staleAlerts(t, today = new Date(), { followUpDays = 14, reverifyDays = 30 } = {}) {
  const now = today.getTime();
  const age = (d) => (d ? Math.floor((now - Date.parse(`${d}T00:00:00Z`)) / DAY) : Infinity);
  const out = [];
  for (const r of t?.rows ?? []) {
    if (r.status === "declined") continue;
    if (DONE.has(r.status)) {
      const a = age(r.verifiedAt);
      if (a > reverifyDays) out.push({ id: r.id, severity: "warning", text: `${r.source} (${r.market}): last verified ${r.verifiedAt}, ${a} days ago. Re-open ${r.publishedUrl} before relying on it.` });
      continue;
    }
    const a = age(r.lastActionDate ?? r.pitchDate);
    if (a > followUpDays) {
      const sev = (r.aiCitedIn ?? 0) >= 4 ? "warning" : "info";
      out.push({ id: r.id, severity: sev, text: `${r.source} (${r.market}): ${r.status} for ${a} days. Next: ${r.nextAction ?? "decide"}` });
    }
  }
  return out;
}

/** Open (not done) sources for a market, plus statewide rows, most-cited first. */
export function openSourcesFor(t, market) {
  const m = String(market ?? "").toLowerCase();
  return (t?.rows ?? [])
    .filter((r) => !DONE.has(r.status) && (r.market === m || r.market === "statewide"))
    .sort((a, b) => (b.aiCitedIn ?? 0) - (a.aiCitedIn ?? 0))
    .map((r) => ({ id: r.id, source: r.source, status: r.status, aiCitedIn: r.aiCitedIn ?? 0 }));
}
