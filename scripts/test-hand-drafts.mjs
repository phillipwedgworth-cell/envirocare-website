#!/usr/bin/env node
// test:hand-drafts: every hand draft listed in the Narrator manifest must pass
// the same editorial gate the Narrator applies before importing it.
//
// WHY: the Narrator gates hand drafts only at import time. When a draft fails,
// the error uses up one of the run's write slots and the editor is left
// unchanged. On 2026-12-11 all 11 manifest drafts failed at once after the
// approved $1M wording changed, and nothing in CI noticed, because no guard ran
// the gate over the real files. This guard does, so a pull request that edits a
// draft, the manifest, or a gate rule shows the failure before merge. It is also
// what makes Narrator auto-merge safe: a draft-only PR can only merge itself
// once this guard is green.
//
// Same call as agents/neuronwriter-narrator.mjs (hand-draft branch):
//   assessEditorialDraft(html, { keyword, title, allowLeadingH1: true })
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { assessEditorialDraft } from "../agents/lib/editorial-quality.mjs";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "agents", "neuronwriter-content");
const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();

const manifest = JSON.parse(readFileSync(join(DIR, "manifest.json"), "utf8"));
const pages = Array.isArray(manifest.pages) ? manifest.pages : [];
const problems = [];
const seen = new Map();

if (pages.length === 0) problems.push("manifest.json lists no pages (a broken manifest would make this guard check nothing)");

for (const p of pages) {
  const label = p.keyword || p.file || "(no keyword)";
  if (!p.keyword) { problems.push(`${label}: no keyword`); continue; }
  if (!p.file) { problems.push(`${label}: no file`); continue; }
  if (/[\\/]/.test(p.file)) problems.push(`${label}: file must sit directly in agents/neuronwriter-content (${p.file})`);
  const k = norm(p.keyword);
  if (seen.has(k)) problems.push(`${label}: keyword listed twice (also ${seen.get(k)}); the Narrator keeps only one`);
  seen.set(k, p.file);
  const path = join(DIR, p.file);
  if (!existsSync(path)) { problems.push(`${label}: ${p.file} does not exist`); continue; }
  const html = readFileSync(path, "utf8");
  const r = assessEditorialDraft(html, { keyword: p.keyword, title: p.title || p.keyword, allowLeadingH1: true });
  console.log(`${r.pass ? "PASS" : "FAIL"}  ${p.keyword}`);
  if (!r.pass) problems.push(`${label} (${p.file}): ${r.problems.join("; ")}`);
}

if (problems.length) {
  console.error(`\nhand-drafts: ${problems.length} problem(s). The Narrator would refuse these drafts and burn a write slot on each:`);
  for (const x of problems) console.error(`  - ${x}`);
  process.exit(1);
}
console.log(`\nhand-drafts: all ${pages.length} manifest drafts pass the Narrator's editorial gate.`);
