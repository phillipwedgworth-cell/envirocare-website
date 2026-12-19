// scripts/test-competitor-alerts.mjs — `npm run test:competitor-alerts`
//
// Guards agents/lib/competitor-alerts.mjs (open items F9 / X14). The defect it
// would have caught: on 2026-12-16 competitor-watcher wrote 132 open findings
// (24 drops, 38 "0%", 70 "gained") that said 13 distinct things per group.
import { capAlerts, alertKind, ROLLUP_MIN } from "../agents/lib/competitor-alerts.mjs";

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok  " : "FAIL"} ${msg}`); if (!cond) fail++; };

const zero = (m, p, kw) => ({ severity: "warning", market: m, platform: p, keyword: kw, text: `0% visibility on head term "${kw}" (${p}, 3x3-5mi) — leader X at 40%` });
const surge = (m, p, kw, n = 11.1) => ({ severity: "info", market: m, platform: p, keyword: kw, text: `Rival gained ${n} pts on "${kw}" (${p}) and is #2 at 50%` });
const drop = (m, p, kw) => ({ severity: "warning", market: m, platform: p, keyword: kw, text: `Dropped 22.2 pts on "${kw}" (${p}) since 2026-11-10 — 22.2% → 0%` });

// 1. Kinds
ok(alertKind(zero("A", "g", "k")) === "zero", "0% alert classed zero");
ok(alertKind(surge("A", "g", "k")) === "surge", "gained alert classed surge");
ok(alertKind(drop("A", "g", "k")) === "other", "drop alert is never rolled up");

// 2. The 12-16 shape: 38 zero over 7 groups, 70 surge over 6 groups, 24 drops.
const plats = ["aimode", "chatgpt", "gaio", "gemini", "google", "g2", "g3"];
const big = [];
for (let i = 0; i < 38; i++) big.push(zero("Unknown", plats[i % 7], `kw zero ${i}`));
for (let i = 0; i < 70; i++) big.push(surge("Unknown", plats[i % 6], `kw surge ${i % 17}`));
for (let i = 0; i < 24; i++) big.push(drop("Unknown", plats[i % 7], `kw drop ${i}`));
const capped = capAlerts(big);
ok(capped.length <= 24 + 7 + 6, `132 alerts -> ${capped.length} findings (must be <= 37)`);
ok(capped.filter((a) => /^Dropped/.test(a.text)).length === 24, "all 24 drops kept one per keyword");
const zr = capped.filter((a) => a.text.startsWith("0% visibility on "));
ok(zr.every((a) => a.severity === "warning"), "rolled-up 0% rows keep warning severity");
ok(zr.reduce((n, a) => n + a.rolled_up, 0) === 38, "rolled-up 0% rows account for all 38 alerts");

// 3. No live numbers in rolled-up text, so a moving score does not open a new row.
const a1 = capAlerts([surge("B", "gemini", "x", 11.1), surge("B", "gemini", "y", 12), surge("B", "gemini", "z", 30)]);
const a2 = capAlerts([surge("B", "gemini", "z", 44.4), surge("B", "gemini", "x", 19), surge("B", "gemini", "y", 25)]);
ok(a1.length === 1 && a2.length === 1 && a1[0].text === a2[0].text, "rolled-up text is stable when scores move and order changes");
ok(!/%/.test(a1[0].text), "rolled-up text carries no percentage");

// 4. Must-pass: small groups and different markets are NOT merged (no over-reach).
const small = [zero("Birmingham", "google", "a"), zero("Birmingham", "google", "b"), zero("Huntsville", "google", "c")];
const s = capAlerts(small);
ok(s.length === 3 && s.every((a) => a.keyword), `groups of <= ${ROLLUP_MIN} pass through unchanged`);
const mixed = capAlerts([zero("A", "google", "a"), zero("A", "google", "b"), zero("A", "google", "c"), zero("B", "google", "d")]);
ok(mixed.length === 2 && mixed.some((a) => a.market === "B" && a.keyword === "d"), "rollup never crosses markets");
ok(capAlerts([]).length === 0, "empty in, empty out");

console.log(fail ? `\n${fail} FAILED` : "\nall competitor-alert checks passed");
process.exit(fail ? 1 : 0);
