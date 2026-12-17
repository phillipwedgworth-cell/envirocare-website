#!/usr/bin/env node
// Auto-merge for two kinds of PR, run by .github/workflows/narrator-automerge.yml:
//   1. Narrator drafts only (decide()), and
//   2. the website manager's daily site fix (decideSite(), further below).
// Both share commonReasons(): checks green, Vercel green, GitHub clean.
//
// Narrator draft auto-merge:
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

// Checks every auto-merge policy shares: the PR itself, every check run, every
// Vercel status and GitHub's merge state. Returns a list of refusal reasons.
function commonReasons({ repo, pr, checkRuns, statuses }) {
  const reasons = [];
  if (pr.state !== "open") reasons.push(`PR is ${pr.state}`);
  if (pr.draft) reasons.push("PR is a draft");
  if (pr.base?.ref !== "main") reasons.push(`base is ${pr.base?.ref}, not main`);
  if (pr.head?.repo?.full_name !== repo) reasons.push("head branch is not in this repository");
  if ((pr.labels || []).some((l) => String(l.name).toLowerCase() === "hold")) reasons.push('PR has the "hold" label');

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
  return reasons;
}

// Policy 1 — Narrator drafts. Returns { merge: boolean, reasons: string[] }.
export function decide({ repo, pr, files, checkRuns, statuses, switchValue }) {
  const reasons = [];
  if (String(switchValue || "").toLowerCase() === "off") reasons.push("NARRATOR_AUTOMERGE is off");
  if (!pr) return { merge: false, reasons: ["no pull request"] };
  if (!files || files.length === 0) reasons.push("no changed files");
  else {
    if (files.length >= 3000) reasons.push("too many files to verify");
    const bad = files.filter((f) => !fileAllowed(f));
    if (bad.length) reasons.push(`changes outside Narrator drafts: ${bad.slice(0, 5).map((f) => `${f.filename} (${f.status})`).join(", ")}${bad.length > 5 ? ` and ${bad.length - 5} more` : ""}`);
  }
  reasons.push(...commonReasons({ repo, pr, checkRuns, statuses }));
  return { merge: reasons.length === 0, reasons: [...new Set(reasons)] };
}

// ------------------------------------------------ Policy 2 — daily site fixes
// Phillip approved on 2026-12-17 ("lets go"): the website manager's daily check
// may publish ONE small AI-visibility/SEO fix a day by itself when every check
// passes and the change stays inside his wording rules. Pricing, warranty and
// $1M coverage wording, phones, the quote/contact/legal pages, code, data and
// rules still wait for him. A PR is a site fix only when its head branch starts
// with "manager/" AND it carries the "site-autofix" label; anything else falls
// to the Narrator policy above (which refuses site files).
export const SITE_BRANCH_PREFIX = "manager/";
export const SITE_LABEL = "site-autofix";
export const SITE_MAX_FILES = 4;      // not counting data/route-lastmod.json
export const SITE_MAX_LINES = 200;    // added + removed, not counting route-lastmod
export const CANONICAL_PHONES = ["2059406360", "2059912882", "2562346162", "2569377676"];
// Pages whose words are prices, offers, legal terms, coverage or lead capture,
// and internal tools: never auto-published.
const SITE_DENY = /^app\/(api|approve|ads|command-center|lead-desk|design-review|quote|pricing|special-offers|contact-us|terms|privacy|find-office)(\/|$)|^app\/faq\/termite-warranty(\/|$)/;

export function siteFileAllowed(f) {
  const name = f.filename || "";
  if (!["added", "modified"].includes(f.status)) return false;
  if (name === "data/route-lastmod.json" && f.status === "modified") return true;
  if (name === "app/llms.txt/route.ts" || name === "public/llms-full.txt") return f.status === "modified";
  // City and blog copy lives in these two data files; the diff screen still applies.
  if (name === "data/cities.ts" || name === "data/blog-posts.ts") return f.status === "modified";
  if (!/^app\/(?:[a-z0-9-]+\/)+page\.tsx$/.test(name)) return false;
  return !SITE_DENY.test(name);
}

// Phillip's reserved wording. A fix may not add, remove or change any sentence
// that contains one of these. Sentences are compared, not whole lines, because
// some data files keep a whole city on one line: an untouched $1M sentence on
// a changed line is fine, an edited one is not.
const RESERVED = [
  [/\$\s?\d/, "a dollar amount"],
  [/1,000,000|\$1m\b|\bmillion\b/i, "the $1M coverage wording"],
  [/warrant|guarant|repair coverage|damage repair|\bcoverage\b|\binsur|\brepairs?\b|\bcovers? (?:the )?(?:cost|damage|repair)/i, "warranty or coverage wording"],
  [/\bliquid\b/i, "liquid termite treatment"],
  [/same[- ]day|24\/7|pet[- ]safe|mosquito[- ]free/i, "a banned claim"],
  [/\b1958\b/, "the 1958 history line"],
];
// Separators are optional so tel:2055551234 and +1-205-555-1234 are caught too.
const PHONE_RE = /(?<!\d)(?:\+?1[\s.-]?)?\(?(\d{3})\)?[\s.-]?(\d{3})[\s.-]?(\d{4})(?!\d)/g;

// Quoted strings are split apart first (one-line data entries hold many), then
// each piece into sentences. A single quote splits only where it delimits a
// string, never inside a word, so a contraction like "EnviroCare's" keeps its
// sentence whole. The same text always yields the same pieces.
function sentences(text) {
  return text.split(/["`]|(?<![A-Za-z\\])'|'(?![A-Za-z])/).flatMap((part) => part.split(/(?<=[.!?])\s+|\\n/)).map((x) => x.trim()).filter(Boolean);
}

// Screens the diff of each file. Returns reasons (empty = clean) and the line count.
export function screenSiteDiff(files) {
  const reasons = [];
  let lines = 0;
  for (const f of files) {
    if (f.filename === "data/route-lastmod.json") continue;
    if (typeof f.patch !== "string") { reasons.push(`${f.filename}: no diff to screen (too large or binary)`); continue; }
    const added = [], removed = [];
    for (const raw of f.patch.split("\n")) {
      if (!/^[+-]/.test(raw) || /^(\+\+\+|---)/.test(raw)) continue;
      lines++;
      (raw[0] === "+" ? added : removed).push(raw.slice(1));
    }
    const count = (texts) => {
      const m = new Map();
      for (const t of texts) for (const sen of sentences(t)) for (const [re, what] of RESERVED) if (re.test(sen)) { const k = `${what}\u0000${sen}`; m.set(k, (m.get(k) || 0) + 1); }
      return m;
    };
    const before = count(removed), after = count(added);
    for (const k of new Set([...before.keys(), ...after.keys()])) {
      if ((before.get(k) || 0) !== (after.get(k) || 0)) reasons.push(`${f.filename} changes ${k.split("\u0000")[0]}`);
    }
    for (const t of added) for (const m of t.matchAll(PHONE_RE)) {
      if (!CANONICAL_PHONES.includes(m[1] + m[2] + m[3])) reasons.push(`${f.filename} has a non-office phone number`);
    }
  }
  if (lines > SITE_MAX_LINES) reasons.push(`${lines} changed lines (limit ${SITE_MAX_LINES})`);
  return { reasons: [...new Set(reasons)], lines };
}

export function isSiteFix(pr) {
  return String(pr?.head?.ref || "").startsWith(SITE_BRANCH_PREFIX);
}

export function decideSite({ repo, pr, files, checkRuns, statuses, switchValue }) {
  const reasons = [];
  if (String(switchValue || "").toLowerCase() === "off") reasons.push("SITE_AUTOFIX is off");
  if (!pr) return { merge: false, reasons: ["no pull request"] };
  if (!isSiteFix(pr)) reasons.push(`head branch does not start with ${SITE_BRANCH_PREFIX}`);
  if (!(pr.labels || []).some((l) => String(l.name).toLowerCase() === SITE_LABEL)) reasons.push(`no "${SITE_LABEL}" label`);
  if (!files || files.length === 0) reasons.push("no changed files");
  else {
    const counted = files.filter((f) => f.filename !== "data/route-lastmod.json");
    if (counted.length === 0) reasons.push("no page changed");
    if (counted.length > SITE_MAX_FILES) reasons.push(`${counted.length} files changed (limit ${SITE_MAX_FILES})`);
    const bad = files.filter((f) => !siteFileAllowed(f));
    if (bad.length) reasons.push(`files a person must review: ${bad.slice(0, 5).map((f) => `${f.filename} (${f.status})`).join(", ")}${bad.length > 5 ? ` and ${bad.length - 5} more` : ""}`);
    reasons.push(...screenSiteDiff(files).reasons);
  }
  reasons.push(...commonReasons({ repo, pr, checkRuns, statuses }));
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
    const site = isSiteFix(pr);
    const d = site
      ? decideSite({ repo, pr, files, checkRuns, statuses, switchValue: process.env.SITE_AUTOFIX })
      : decide({ repo, pr, files, checkRuns, statuses, switchValue: process.env.NARRATOR_AUTOMERGE });
    if (!d.merge) {
      lines.push(`#${n} left for a person: ${d.reasons.join("; ")}`);
      continue;
    }
    if (dry) { lines.push(`#${n} would merge at ${sha.slice(0, 7)} (dry run)`); continue; }
    try {
      const why = site
        ? "Auto-merged: website manager daily fix, every check green, wording screen clean (scripts/narrator-automerge.mjs, site policy)."
        : "Auto-merged: Narrator drafts only, every check green (scripts/narrator-automerge.mjs).";
      await gh(`/repos/${repo}/pulls/${n}/merge`, { method: "PUT", body: { merge_method: "squash", sha, commit_title: `${pr.title} (#${n})`, commit_message: why } });
      lines.push(`#${n} merged at ${sha.slice(0, 7)}${site ? " (site fix)" : ""}`);
      if (site) continue;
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
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Auto-merge (Narrator drafts + site fixes)\n\n${lines.map((l) => `- ${l}`).join("\n")}\n`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run().catch((e) => { console.error(e); process.exit(1); });
}
