#!/usr/bin/env node
// Narrator draft auto-merge. Run by .github/workflows/narrator-automerge.yml.
//
// Phillip asked for this on 2026-12-17 ("Set up both"): a pull request that
// changes ONLY Narrator hand drafts merges itself once every check is green, so
// he no longer merges draft-only PRs by hand. Anything else still waits for him.
//
// A PR merges only if ALL of these hold (decide() below is the single source of
// truth, and scripts/test-narrator-automerge.mjs pins each rule):
//   1. Open, not a draft PR, base is main, head branch is in this repo (no forks).
//   2. No "hold" label. Repo variable NARRATOR_AUTOMERGE=off stops everything.
//   3. Every changed file is added or modified (none removed or renamed), and is
//      either agents/neuronwriter-content/manifest.json or a .html file directly
//      in agents/neuronwriter-content/. No site page, app/, data/, script,
//      workflow, package file, compliance or gate rule, or other JSON.
//   4. Every check run on the head commit finished as success, neutral or
//      skipped, and the required `guards` run succeeded. `guards` runs npm test,
//      which includes test:hand-drafts (the Narrator's own editorial gate over
//      every manifest draft) and the compliance guards.
//   5. Every commit status (Vercel) on the head commit is success, and at least
//      one Vercel status exists.
//   6. GitHub reports the PR mergeable with state "clean".
// The merge is a squash pinned to the head SHA that was checked, so a commit
// pushed after the check cannot ride along.
//
// After a merge it dispatches the Narrator (fill), because a merge made with the
// workflow token does not fire the Narrator's own push trigger.
//
// Pages on the live site are not in agents/neuronwriter-content, so these merges
// change no built page. Merging to main still triggers Vercel's normal
// production build of the unchanged site.

export const CONTENT_DIR = "agents/neuronwriter-content/";
const OK_CONCLUSIONS = new Set(["success", "neutral", "skipped"]);
export const SELF_CHECK = "narrator-automerge";

export function fileAllowed(f) {
  const name = f.filename || "";
  if (!["added", "modified"].includes(f.status)) return false;
  if (!name.startsWith(CONTENT_DIR)) return false;
  const rest = name.slice(CONTENT_DIR.length);
  if (rest.includes("/")) return false;
  return rest === "manifest.json" || /^[A-Za-z0-9._-]+\.html$/.test(rest);
}

// Returns { merge: boolean, reasons: string[] }. reasons explain every refusal.
export function decide({ repo, pr, files, checkRuns, statuses, switchValue }) {
  const reasons = [];
  if (String(switchValue || "").toLowerCase() === "off") reasons.push("NARRATOR_AUTOMERGE is off");
  if (!pr) return { merge: false, reasons: ["no pull request"] };
  if (pr.state !== "open") reasons.push(`PR is ${pr.state}`);
  if (pr.draft) reasons.push("PR is a draft");
  if (pr.base?.ref !== "main") reasons.push(`base is ${pr.base?.ref}, not main`);
  if (pr.head?.repo?.full_name !== repo) reasons.push("head branch is not in this repository");
  if ((pr.labels || []).some((l) => String(l.name).toLowerCase() === "hold")) reasons.push('PR has the "hold" label');

  if (!files || files.length === 0) reasons.push("no changed files");
  else {
    if (files.length >= 3000) reasons.push("too many files to verify");
    const bad = files.filter((f) => !fileAllowed(f));
    if (bad.length) reasons.push(`changes outside Narrator drafts: ${bad.slice(0, 5).map((f) => `${f.filename} (${f.status})`).join(", ")}${bad.length > 5 ? ` and ${bad.length - 5} more` : ""}`);
  }

  const runs = (checkRuns || []).filter((r) => r.name !== SELF_CHECK);
  const guards = runs.filter((r) => r.name === "guards");
  if (guards.length === 0) reasons.push("no guards check on the head commit");
  for (const r of runs) {
    if (r.status !== "completed") reasons.push(`check ${r.name} is ${r.status}`);
    else if (!OK_CONCLUSIONS.has(r.conclusion)) reasons.push(`check ${r.name} ended ${r.conclusion}`);
  }
  if (guards.length && !guards.every((r) => r.status === "completed" && r.conclusion === "success")) reasons.push("guards did not succeed");

  const st = statuses || [];
  if (!st.some((s) => /^Vercel/i.test(s.context || ""))) reasons.push("no Vercel status on the head commit");
  for (const s of st) if (s.state !== "success") reasons.push(`status ${s.context} is ${s.state}`);

  if (pr.mergeable !== true || pr.mergeable_state !== "clean") reasons.push(`GitHub merge state is ${pr.mergeable_state ?? "unknown"}`);

  return { merge: reasons.length === 0, reasons: [...new Set(reasons)] };
}

// ---------------------------------------------------------------- GitHub side
const API = process.env.GITHUB_API_URL || "https://api.github.com";

async function gh(path, { method = "GET", body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) { const e = new Error(`${method} ${path} -> ${res.status} ${data?.message || ""}`); e.status = res.status; throw e; }
  return data;
}

async function all(path, key) {
  const out = [];
  for (let page = 1; page <= 30; page++) {
    const sep = path.includes("?") ? "&" : "?";
    const data = await gh(`${path}${sep}per_page=100&page=${page}`);
    const items = key ? data[key] : data;
    out.push(...items);
    if (items.length < 100) break;
  }
  return out;
}

async function prState(repo, number) {
  // mergeable is computed lazily; ask until GitHub has an answer.
  for (let i = 0; i < 6; i++) {
    const pr = await gh(`/repos/${repo}/pulls/${number}`);
    if (pr.mergeable !== null) return pr;
    await new Promise((r) => setTimeout(r, 5000));
  }
  return gh(`/repos/${repo}/pulls/${number}`);
}

async function candidates(repo) {
  const want = String(process.env.PR_NUMBER || "").trim();
  if (want) return [Number(want)];
  const sha = String(process.env.HEAD_SHA || "").trim();
  if (sha) {
    const prs = await gh(`/repos/${repo}/commits/${sha}/pulls`);
    return prs.filter((p) => p.state === "open").map((p) => p.number);
  }
  const open = await all(`/repos/${repo}/pulls?state=open`);
  return open.filter((p) => !p.draft && p.base?.ref === "main").map((p) => p.number);
}

async function run() {
  const repo = process.env.GITHUB_REPOSITORY;
  const dry = String(process.env.DRY_RUN || "") === "true";
  const nums = await candidates(repo);
  const lines = [];
  for (const n of nums) {
    const pr = await prState(repo, n);
    const sha = pr.head.sha;
    const files = await all(`/repos/${repo}/pulls/${n}/files`);
    const checkRuns = await all(`/repos/${repo}/commits/${sha}/check-runs?filter=latest`, "check_runs");
    const statuses = (await gh(`/repos/${repo}/commits/${sha}/status`)).statuses || [];
    const d = decide({ repo, pr, files, checkRuns, statuses, switchValue: process.env.NARRATOR_AUTOMERGE });
    if (!d.merge) {
      lines.push(`#${n} left for a person: ${d.reasons.join("; ")}`);
      continue;
    }
    if (dry) { lines.push(`#${n} would merge at ${sha.slice(0, 7)} (dry run)`); continue; }
    try {
      await gh(`/repos/${repo}/pulls/${n}/merge`, { method: "PUT", body: { merge_method: "squash", sha, commit_title: `${pr.title} (#${n})`, commit_message: "Auto-merged: Narrator drafts only, every check green (scripts/narrator-automerge.mjs)." } });
      lines.push(`#${n} merged at ${sha.slice(0, 7)}`);
      try {
        await gh(`/repos/${repo}/actions/workflows/neuronwriter-narrator.yml/dispatches`, { method: "POST", body: { ref: "main", inputs: { mode: "fill" } } });
        lines.push(`#${n}: Narrator fill run dispatched`);
      } catch (e) { lines.push(`#${n}: merged, but the Narrator dispatch failed (${e.message}); the weekday schedule will pick the drafts up`); }
    } catch (e) {
      lines.push(`#${n} not merged: ${e.message}`);
    }
  }
  if (!nums.length) lines.push("no open pull request to consider");
  for (const l of lines) console.log(l);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const { appendFileSync } = await import("node:fs");
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Narrator auto-merge\n\n${lines.map((l) => `- ${l}`).join("\n")}\n`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run().catch((e) => { console.error(e); process.exit(1); });
}
