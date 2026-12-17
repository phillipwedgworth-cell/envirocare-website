#!/usr/bin/env node
// test:narrator-automerge: pins every rule in scripts/narrator-automerge.mjs.
// A refactor that loosens one rule (lets a site file, a red check or a fork
// through) fails here before it can merge anything on its own.
import assert from "node:assert/strict";
import { decide, fileAllowed } from "./narrator-automerge.mjs";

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
console.log("narrator-automerge: all rules hold.");
