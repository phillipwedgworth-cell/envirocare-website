#!/usr/bin/env node
// test:narrator-automerge: pins every rule in scripts/narrator-automerge.mjs.
// A refactor that loosens one rule (lets a site file, a red check or a fork
// through) fails here before it can merge anything on its own.
import assert from "node:assert/strict";
import { decide, fileAllowed, decideSite, siteFileAllowed, screenSiteDiff } from "./narrator-automerge.mjs";

const repo = "phillipwedgworth-cell/envirocare-website";
const pr = (o = {}) => ({ state: "open", draft: false, base: { ref: "main" }, head: { repo: { full_name: repo }, sha: "abc" }, labels: [], mergeable: true, mergeable_state: "clean", ...o });
const html = (n, status = "modified") => ({ filename: `agents/neuronwriter-content/${n}`, status });
const green = [{ name: "guards", status: "completed", conclusion: "success" }, { name: "claude", status: "completed", conclusion: "skipped" }, { name: "Vercel Agent Review", status: "completed", conclusion: "success" }];
const vercel = [{ context: "Vercel – envirocare-website", state: "success" }, { context: "Vercel – envirocare-web-only-testing", state: "success" }];
const base = { repo, pr: pr(), files: [html("pest-control-hoover-al.html"), html("manifest.json"), html("new-page.html", "added")], checkRuns: green, statuses: vercel, switchValue: "" };
const t = (name, input, expectMerge, reasonRe) => {
  const d = decide({ ...base, ...input });
  assert.equal(d.merge, expectMerge, `${name}: expected merge=${expectMerge}, got ${d.merge} (${d.reasons.join("; ")})`);
  if (reasonRe) assert.ok(d.reasons.some((r) => reasonRe.test(r)), `${name}: no reason matching ${reasonRe} in ${d.reasons.join("; ")}`);
  console.log(`  ok   ${name}`);
};

console.log("narrator auto-merge rules");
t("draft-only PR with every check green merges", {}, true);
t("kill switch off", { switchValue: "OFF" }, false, /NARRATOR_AUTOMERGE/);
t("draft PR waits", { pr: pr({ draft: true }) }, false, /draft/);
t("closed PR", { pr: pr({ state: "closed" }) }, false, /closed/);
t("fork PR never merges", { pr: pr({ head: { repo: { full_name: "someone/fork" } } }) }, false, /not in this repository/);
t("base other than main", { pr: pr({ base: { ref: "staging" } }) }, false, /base/);
t("hold label", { pr: pr({ labels: [{ name: "Hold" }] }) }, false, /hold/);
t("site page changed", { files: [...base.files, { filename: "app/hoover/page.tsx", status: "modified" }] }, false, /outside Narrator drafts/);
t("data file changed", { files: [{ filename: "data/route-lastmod.json", status: "modified" }] }, false, /outside/);
t("compliance rule changed", { files: [{ filename: "agents/lib/compliance.mjs", status: "modified" }] }, false, /outside/);
t("gate changed", { files: [{ filename: "agents/lib/editorial-quality.mjs", status: "modified" }] }, false, /outside/);
t("narrator code changed", { files: [{ filename: "agents/neuronwriter-narrator.mjs", status: "modified" }] }, false, /outside/);
t("workflow changed", { files: [{ filename: ".github/workflows/narrator-automerge.yml", status: "modified" }] }, false, /outside/);
t("other JSON in the content folder", { files: [html("ai-opportunities.json")] }, false, /outside/);
t("subfolder in the content folder", { files: [html("review-2026/x.html")] }, false, /outside/);
t("removed draft", { files: [html("old.html", "removed")] }, false, /removed/);
t("renamed draft", { files: [html("new.html", "renamed")] }, false, /renamed/);
t("look-alike path", { files: [{ filename: "agents/neuronwriter-content-evil/x.html", status: "added" }] }, false, /outside/);
t("no files", { files: [] }, false, /no changed files/);
t("guards missing", { checkRuns: green.filter((r) => r.name !== "guards") }, false, /no guards/);
t("guards failed", { checkRuns: [{ name: "guards", status: "completed", conclusion: "failure" }] }, false, /guards/);
t("guards still running", { checkRuns: [{ name: "guards", status: "in_progress", conclusion: null }] }, false, /in_progress/);
t("another check failed", { checkRuns: [...green, { name: "Vercel Agent Review", status: "completed", conclusion: "failure" }] }, false, /Vercel Agent Review ended failure/);
t("cancelled check", { checkRuns: [...green, { name: "x", status: "completed", conclusion: "cancelled" }] }, false, /cancelled/);
t("Vercel pending", { statuses: [{ context: "Vercel – envirocare-website", state: "pending" }] }, false, /pending/);
t("Vercel failed", { statuses: [...vercel, { context: "Vercel – x", state: "failure" }] }, false, /failure/);
t("no Vercel status", { statuses: [] }, false, /no Vercel/);
t("merge state blocked", { pr: pr({ mergeable_state: "blocked" }) }, false, /blocked/);
t("merge conflict", { pr: pr({ mergeable: false, mergeable_state: "dirty" }) }, false, /dirty/);
assert.equal(fileAllowed({ filename: "agents/neuronwriter-content/manifest.json", status: "modified" }), true);
assert.equal(fileAllowed({ filename: "agents/neuronwriter-content/a b.html", status: "added" }), false);
console.log("  ok   file filter edge cases");

// ---- site-fix policy (website manager daily fix, approved 2026-12-17)
console.log("site-fix auto-merge rules");
const spr = (o = {}) => pr({ head: { repo: { full_name: repo }, ref: "manager/daily-2026-12-17", sha: "abc" }, labels: [{ name: "site-autofix" }], ...o });
const patch = (...lines) => "@@ -1,3 +1,3 @@\n" + lines.join("\n");
const page = (n, p, status = "modified") => ({ filename: n, status, patch: p });
const okPage = page("app/huntsville/page.tsx", patch("-  <p>Old line about Huntsville.</p>", "+  <p>EnviroCare Pest Services serves Huntsville, Madison and Harvest from 7027 Old Madison Pike NW.</p>", "+  <p>Call (256) 937-7676.</p>"));
const sbase = { repo, pr: spr(), files: [okPage, { filename: "data/route-lastmod.json", status: "modified" }], checkRuns: green, statuses: vercel, switchValue: "" };
const s = (name, input, expectMerge, reasonRe) => {
  const d = decideSite({ ...sbase, ...input });
  assert.equal(d.merge, expectMerge, `${name}: expected merge=${expectMerge}, got ${d.merge} (${d.reasons.join("; ")})`);
  if (reasonRe) assert.ok(d.reasons.some((r) => reasonRe.test(r)), `${name}: no reason matching ${reasonRe} in ${d.reasons.join("; ")}`);
  console.log(`  ok   ${name}`);
};
s("small city-page fix, every check green, merges", {}, true);
s("SITE_AUTOFIX off", { switchValue: "off" }, false, /SITE_AUTOFIX/);
s("no site-autofix label", { pr: spr({ labels: [] }) }, false, /label/);
s("branch not manager/", { pr: spr({ head: { repo: { full_name: repo }, ref: "seo/x", sha: "abc" } }) }, false, /manager\//);
s("hold label wins", { pr: spr({ labels: [{ name: "site-autofix" }, { name: "hold" }] }) }, false, /hold/);
s("draft PR waits", { pr: spr({ draft: true }) }, false, /draft/);
s("fork refused", { pr: spr({ head: { repo: { full_name: "x/fork" }, ref: "manager/daily", sha: "abc" } }) }, false, /not in this repository/);
s("pricing page", { files: [page("app/pricing/page.tsx", patch("+ hi"))] }, false, /person must review/);
s("pricing component", { files: [page("app/pricing/PricingContent.tsx", patch("+ hi"))] }, false, /person must review/);
s("quote page", { files: [page("app/quote/page.tsx", patch("+ hi"))] }, false, /person must review/);
s("contact page", { files: [page("app/contact-us/page.tsx", patch("+ hi"))] }, false, /person must review/);
s("warranty FAQ page", { files: [page("app/faq/termite-warranty/page.tsx", patch("+ hi"))] }, false, /person must review/);
s("api route", { files: [page("app/api/leads/ingest/route.ts", patch("+ hi"))] }, false, /person must review/);
s("compliance rules", { files: [page("data/compliance.ts", patch("+ hi"))] }, false, /person must review/);
s("component", { files: [page("components/Footer.tsx", patch("+ hi"))] }, false, /person must review/);
s("workflow", { files: [page(".github/workflows/x.yml", patch("+ hi"))] }, false, /person must review/);
s("new page added", { files: [page("app/new-city/page.tsx", patch("+ hi"), "added")] }, true);
s("page removed", { files: [page("app/hoover/page.tsx", patch("- hi"), "removed")] }, false, /removed/);
s("dollar amount added", { files: [page("app/hoover/page.tsx", patch("+ WDO letters from $125"))] }, false, /dollar/);
s("dollar amount removed", { files: [page("app/hoover/page.tsx", patch("- Initial service $99."))] }, false, /dollar/);
s("dollar amount changed in place", { files: [page("data/cities.ts", patch('- a: "From $35/mo. Call us."', '+ a: "From $30/mo. Call us."'))] }, false, /dollar/);
s("untouched $1M sentence on a changed one-line city entry passes", { files: [page("data/cities.ts", patch('- { slug: "x", meta: "Sentricon with $1M EnviroCare coverage available. Since 1958.", intro: "Old intro." }', '+ { slug: "x", meta: "Sentricon with $1M EnviroCare coverage available. Since 1958.", intro: "Old intro.", faqs: [{ q: "How often?", a: "Every other month. Call (256) 937-7676." }] }'))] }, true);
s("edited $1M sentence on a one-line entry is refused", { files: [page("data/cities.ts", patch('- { meta: "Sentricon with $1M EnviroCare coverage available." }', '+ { meta: "Sentricon with $1M coverage." }'))] }, false, /1M|dollar/);
s("pricing data file", { files: [page("data/pricing.ts", patch("+ hi"))] }, false, /person must review/);
s("cities file removed", { files: [page("data/cities.ts", patch("- hi"), "removed")] }, false, /person must review/);
s("$1M wording touched", { files: [page("app/hoover/page.tsx", patch("+ up to $1,000,000 in coverage"))] }, false, /1M|dollar/);
s("warranty word", { files: [page("app/hoover/page.tsx", patch("+ backed by our warranty"))] }, false, /warranty/);
s("guarantee word", { files: [page("app/hoover/page.tsx", patch("+ satisfaction guaranteed"))] }, false, /warranty/);
s("liquid termite", { files: [page("app/hoover/page.tsx", patch("+ liquid termite treatment"))] }, false, /liquid/);
s("banned claim", { files: [page("app/hoover/page.tsx", patch("+ same-day service"))] }, false, /banned/);
s("1958 line", { files: [page("app/hoover/page.tsx", patch("+ since 1958"))] }, false, /1958/);
s("dead or unknown phone", { files: [page("app/hoover/page.tsx", patch("+ call 205-649-5278"))] }, false, /phone/);
s("canonical phone ok", { files: [page("app/hoover/page.tsx", patch("+ call 205-991-2882"))] }, true);
s("no diff to screen", { files: [{ filename: "app/hoover/page.tsx", status: "modified" }] }, false, /no diff/);
s("too many files", { files: [1,2,3,4,5].map((i) => page(`app/c${i}/page.tsx`, patch("+ hi"))) }, false, /limit 4/);
s("too many lines", { files: [page("app/hoover/page.tsx", patch(...Array.from({ length: 201 }, (_, i) => `+ line ${i}`)))] }, false, /limit 200/);
s("only route-lastmod", { files: [{ filename: "data/route-lastmod.json", status: "modified" }] }, false, /no page changed/);
s("guards failed", { checkRuns: [{ name: "guards", status: "completed", conclusion: "failure" }] }, false, /guards/);
s("Vercel pending", { statuses: [{ context: "Vercel – envirocare-website", state: "pending" }] }, false, /pending/);
s("merge conflict", { pr: spr({ mergeable: false, mergeable_state: "dirty" }) }, false, /dirty/);
s("llms.txt route edit", { files: [page("app/llms.txt/route.ts", patch("+ - Huntsville office: 7027 Old Madison Pike NW"))] }, true);
// Review findings on #423 (Vercel Agent, Dec 17): each of these got past the first screen.
s("coverage claim with no dollar amount", { files: [page("app/hoover/page.tsx", patch("+ Termite damage is covered by our plan's coverage."))] }, false, /coverage/);
s("covers the cost of repairs", { files: [page("app/hoover/page.tsx", patch("+ EnviroCare covers the cost of termite repairs."))] }, false, /coverage/);
s("insurance claim", { files: [page("app/hoover/page.tsx", patch("+ Fully insured protection for your home."))] }, false, /coverage/);
s("digits-only tel: link", { files: [page("app/hoover/page.tsx", patch('+ <a href="tel:2055551234">Call</a>'))] }, false, /phone/);
s("+1 tel: link", { files: [page("app/hoover/page.tsx", patch('+ <a href="tel:+12055551234">Call</a>'))] }, false, /phone/);
s("canonical tel: link ok", { files: [page("app/hoover/page.tsx", patch('+ <a href="tel:+12059912882">Call</a>'))] }, true);
s("contraction edit inside a warranty sentence", { files: [page("app/hoover/page.tsx", patch("- EnviroCare's warranty is renewable each year.", "+ Acme's warranty is renewable each year."))] }, false, /warranty/);
s("contraction edit elsewhere on a line with an untouched warranty sentence", { files: [page("app/hoover/page.tsx", patch("- EnviroCare's warranty is renewable each year. We don't miss visits.", "+ EnviroCare's warranty is renewable each year. We don't skip visits."))] }, true);
assert.equal(siteFileAllowed({ filename: "app/blog/x/page.tsx", status: "modified" }), true);
assert.equal(siteFileAllowed({ filename: "app/pricing-guide/page.tsx", status: "modified" }), true);
assert.equal(siteFileAllowed({ filename: "app/page.tsx", status: "modified" }), false); // homepage waits
assert.equal(screenSiteDiff([page("a", patch("+++ b/a", "--- a/a", "+ ok"))]).lines, 1);
console.log("  ok   site file filter and diff edge cases");
// A Narrator PR still can't carry a site page, and a site PR can't use the Narrator policy.
assert.equal(decide({ ...base, files: [okPage] }).merge, false);
console.log("  ok   policies stay separate");
console.log("narrator-automerge: all rules hold (Narrator + site fixes).");
