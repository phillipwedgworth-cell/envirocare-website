// agents/lib/competitor-alerts.mjs — caps competitor-watcher's finding volume.
//
// Why (open items F9 / X14, re-measured 2026-12-16): competitor-watcher raised
// 167 alerts per run and held 134 open agent_findings, 46% of every open
// finding in the fleet. 132 of them were re-observed by the 12-16 run, so they
// were not stale: they were real, but one row per keyword. 70 were "X gained N
// pts" info rows and 38 were "0% on head term" rows, spread over only 6 and 7
// market × platform groups. Nobody reads 108 rows that say 13 things.
//
// Rule: an own-visibility DROP stays one finding per keyword (it is the
// actionable signal and there were 24). "0% on head term" and competitor
// "gained" alerts collapse to ONE finding per market × platform once a group
// holds more than ROLLUP_MIN of them. The rolled-up text names the keywords
// (sorted) but carries no live percentages, so the dedup trigger keeps
// re-observing one row instead of opening a new one whenever a score moves.

export const ROLLUP_MIN = 2; // a group of 1 or 2 is kept as-is

export function alertKind(a) {
  if (/^0% visibility on head term/.test(a.text)) return "zero";
  if (/ gained [\d.]+ pts on /.test(a.text)) return "surge";
  return "other"; // "Dropped …" and anything new stays per keyword
}

const q = (s) => `"${s}"`;

export function capAlerts(alerts) {
  const keep = [];
  const groups = new Map();
  for (const a of alerts) {
    const kind = alertKind(a);
    if (kind === "other") { keep.push(a); continue; }
    const k = `${kind}|${a.market}|${a.platform}`;
    const g = groups.get(k) ?? [];
    g.push(a);
    groups.set(k, g);
  }
  for (const [k, g] of groups) {
    if (g.length <= ROLLUP_MIN) { keep.push(...g); continue; }
    const [kind, market, platform] = k.split("|");
    const keywords = [...new Set(g.map((a) => a.keyword))].sort();
    const severity = g.some((a) => a.severity === "warning") ? "warning" : "info";
    const text = kind === "zero"
      ? `0% visibility on ${keywords.length} head terms (${platform}): ${keywords.map(q).join(", ")}`
      : `${g.length} competitor gains of 10+ pts into the top 3 (${platform}) across ${keywords.length} keywords: ${keywords.map(q).join(", ")}`;
    // keywords only in details: per-keyword percentages would make the row churn.
    keep.push({ severity, market, platform, keyword: null, keywords, rolled_up: g.length, text });
  }
  return keep;
}
