// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: agents/neuronwriter-narrator.mjs
// Commit: feat(agent): narrator auto-writes, scores, retries low drafts, ranks ready-to-ship
// Push: main
// ─────────────────────────────────────
//
// THE NEURON NARRATOR (fully automatic, rating-aware)
//   fill  -> unique keywords, planned first, bounded candidate batch: use a hand draft or WRITE one
//            (Claude), validate citations/structure/compliance before import, read its score. If an auto draft
//            scores below the floor, rewrite it ONCE to lift it. Then rank everything
//            by score and report a "score-ready" queue (best first). Score-ready means
//            NeuronWriter keyword coverage ONLY: no compliance scan, no plagiarism check,
//            no image, no duplicate check. On 10-12 nine of 24 such drafts carried banned
//            claims. The weekly content PR (blog-from-drafts / content-refresh) is the gate.
//   score -> just list every query + its current score.
//
// No ChatGPT. Uses NEURONWRITER_API_KEY + ANTHROPIC_API_KEY (already GitHub secrets).

const API_BASE = "https://app.neuronwriter.com/neuron-api/0.5/writer";
const PROJECT  = process.env.NEURONWRITER_PROJECT || "9d0bec3a70f4743c";
const KEY      = process.env.NEURONWRITER_API_KEY;

const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;
// Upgraded 2026-11-29 (Phillip: "need higher model"). Override with NARRATOR_MODEL.
const MODEL = process.env.NARRATOR_MODEL || "claude-opus-5-5";
// Critic review (Phillip 2026-12-17, "review flow"). Before an AUTO-WRITTEN draft
// is imported, a second call to the same top model reads it as an editor against
// NeuronWriter's term targets, the compliance canon and the local facts, and
// answers pass / revise / hold. A "revise" gets exactly one rewrite with the
// critic's notes; the rewrite must pass the gate, beat the current editor again
// and pass a second review. Anything else is held, with the reason in the run
// summary and a Command Center finding. Hand drafts are not re-reviewed here:
// people review them, and CI runs test:hand-drafts on every manifest draft.
// NARRATOR_CRITIC=off turns the review off.
const CRITIC_MODEL = process.env.NARRATOR_CRITIC_MODEL || MODEL;
const CRITIC_ON = String(process.env.NARRATOR_CRITIC || "on").toLowerCase() !== "off";
// 2026-12-17: the first two live reviews (run 50131058734) both stopped at the
// old 1500-token cap (agent_costs output_tokens = 1500 exactly), so the JSON
// was cut off, "not readable", and both drafts were held without a reason.
const CRITIC_MAX_TOKENS = Number(process.env.NARRATOR_CRITIC_MAX_TOKENS || 4000);

const SCORE_FLOOR = Number(process.env.NARRATOR_SCORE_FLOOR || 65); // score-ready line (keyword coverage only)
const SHIP_GOOD   = Number(process.env.NARRATOR_SHIP_GOOD   || 70); // "strong" mark
const SLEEP_MS    = Number(process.env.NARRATOR_SLEEP_MS    || 1200); // gentle on rate limits

// Do not overwrite a draft that is already good. Before this existed, every FILL run
// blew away hand-corrected editor content and replaced it with a fresh model draft —
// including drafts a human had just fixed for compliance. Set NARRATOR_FORCE=1 to
// deliberately attempt protected editors within the batch limit. An unreadable
// editor is never eligible for replacement, including with FORCE.
const PROTECT_AT = Number(process.env.NARRATOR_PROTECT_AT || 70);
const FORCE      = process.env.NARRATOR_FORCE === "1";

const RESEND_KEY  = process.env.RESEND_API_KEY || "";
const NOTIFY_TO   = (process.env.NOTIFY_EMAIL || "").split(",").map(s => s.trim()).filter(Boolean);
const NOTIFY_FROM = process.env.NOTIFY_FROM || "EnviroCare Narrator <onboarding@resend.dev>";

import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { COMPLIANCE_SYSTEM, userPrompt } from "./lib/compliance.mjs";
import { logRunREST, logFindingREST, logCostREST } from "./lib/run-log.mjs";
import { knowledgeBlock } from "./lib/knowledge.mjs";
import { assessEditorialDraft, sourcePrompt, selectNarratorQueries, narratorWriteLimit } from "./lib/editorial-quality.mjs";
import { parseState, serializeState, orderForRun, recordOutcome, pruneState } from "./lib/narrator-rotation.mjs";

const __dir = dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = join(__dir, "neuronwriter-content");
// Per-editor record of the last outcome, carried between runs by actions/cache
// (see lib/narrator-rotation.mjs). Not committed; a missing file is an empty record.
const ROTATION_FILE = process.env.NARRATOR_ROTATION_FILE || join(__dir, ".narrator-rotation.json");
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

if (!KEY) { console.error("FATAL: NEURONWRITER_API_KEY not set."); process.exit(1); }

// -- NeuronWriter client ------------------------------------------------------
// Reads that change nothing in NeuronWriter. A network failure (the request
// never got an HTTP answer, e.g. "fetch failed") on one of these is retried
// once. Writes (import-content) are never retried here: a lost answer may
// still have changed the editor. Added 2026-12-21: single "fetch failed" rows
// (argentine ants alabama, mosquito control alabaster al) cost a whole editor
// in runs 50709809443 and 50706489047.
const READ_METHODS = new Set(["get-content", "get-query", "list-queries", "evaluate-content"]);
async function nw(method, body) {
  const send = () => fetch(`${API_BASE}/${method}`, {
    method: "POST",
    headers: { "X-API-KEY": KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
  });
  let res;
  try { res = await send(); }
  catch (e) {
    if (!READ_METHODS.has(method)) throw e;
    console.error(`[narrator] ${method} network failure, retrying once: ${e?.message || e}`);
    await sleep(3000);
    res = await send();
  }
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = { _raw: text }; }
  if (!res.ok) throw new Error(`NeuronWriter ${method} -> ${res.status}: ${text.slice(0,300)}`);
  return json;
}

const validScore = (value) => Number.isFinite(value) && value >= 0 && value <= 100;
function pickScore(o) {
  if (!o || typeof o !== "object") return null;
  for (const k of ["content_score","score","contentScore","current_score"])
    if (validScore(o[k])) return o[k];
  for (const n of ["metrics","content","revision"])
    if (o[n] && typeof o[n] === "object") { const s = pickScore(o[n]); if (s !== null) return s; }
  return null;
}
function pickTerms(o) {
  const out = [];
  const walk = (v) => {
    if (!v) return;
    if (typeof v === "string") { if (v.length < 40) out.push(v); return; }
    if (Array.isArray(v)) { v.forEach(walk); return; }
    if (typeof v === "object") {
      if (typeof v.t === "string") out.push(v.t);
      else if (typeof v.term === "string") out.push(v.term);
      else Object.values(v).forEach(walk);
    }
  };
  for (const k of ["terms","terms_txt","content_basic","recommendations"]) if (o[k]) walk(o[k]);
  return [...new Set(out)].slice(0, 60);
}
const norm = (s) => String(s||"").toLowerCase().replace(/\s+/g," ").trim();

// API shapes proven in CI 2026-08-03 (run 30851142163): NEITHER list-queries rows
// nor get-content responses carry any score field. list-queries rows: id, query,
// keyword, language, engine, created, updated, source, tags, *_url. get-content:
// content, title, description, created, type, query, keyword, language, engine,
// project. The ONLY reads that return content_score are import-content (a write)
// and evaluate-content (read-only, quota-free — the 75/month quota is on
// new-query, see lib/neuronwriter.mjs). So: keep listedScore in case NW ever adds
// the field, and read real scores via get-content html -> evaluate-content.
const listedScore = (q) =>
  validScore(q?.content_score) ? q.content_score
  : validScore(q?.score) ? q.score
  : null;

// A query whose editor has NEVER been saved answers get-content with a bare `{}`
// (HTTP 200, zero keys). Verified 2026-11-25 through the NeuronWriter MCP
// connector on project 9d0bec3a70f4743c: `d7f3561c4bca777b` (data center pest
// control construction handover) and `ac950d1dbd568f36` (argentine ants alabama)
// return `{}` for saved-only and `revision_type: "all"` reads, while the saved
// editor `fb56d81f6e9ef61e` (carpenter bees alabama) returns content, title,
// description, created, type, query, keyword, language, engine and project.
// Before this check every never-saved editor was reported as a provider failure,
// and the FIRST one halted the whole FILL run ("202 unique editors not visited",
// Nov 23-24 runs). A bare `{}` is still ambiguous on its own, so it counts as a
// verified empty editor ONLY when (1) the autosave-inclusive read is also a bare
// `{}` and (2) get-query (quota-free) says the analysis is READY and belongs to
// this project. Anything else stays an unknown read and fails closed.
// Last editor HTML read per query, so a hand draft identical to the saved editor
// is not re-imported every run.
const lastEditorHtml = new Map();
const plainText = (h) => String(h || "").replace(/ data-mce-[a-z]+="[^"]*"/gi, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const isBareEmpty = (o) => !!o && typeof o === "object" && !Array.isArray(o) && Object.keys(o).length === 0;
async function isNeverSavedEditor(id) {
  const all = await nw("get-content", { query: id, revision_type: "all" });
  if (!isBareEmpty(all)) return false;
  const q = await nw("get-query", { query: id });
  return String(q?.status || "").toLowerCase() === "ready" && String(q?.project || "") === PROJECT;
}

async function readScore(id, strict = false) {
  // Surface failures instead of swallowing them — a silent catch here is why a
  // broken call would show up as "-- (empty)" in the score table with no clue why.
  try {
    const c = await nw("get-content", { query: id });
    if (isBareEmpty(c)) {
      if (await isNeverSavedEditor(id)) return null; // verified: no saved or autosaved revision
      throw new Error("get-content returned no valid editor content; editor unchanged");
    }
    // The observed response has a string `content` field, including "" for an
    // empty editor. Missing/non-string content is an unknown read, not an empty
    // editor; an HTTP-200 error or changed response shape must fail closed.
    if (!c || Array.isArray(c) || typeof c.content !== "string" || c.error || c.status === "error") {
      throw new Error("get-content returned no valid editor content; editor unchanged");
    }
    const html = c.content;
    lastEditorHtml.set(id, html);
    if (!html.trim()) return null; // verified empty editor
    let s = pickScore(c);
    if (s !== null) return s;
    const ev = await nw("evaluate-content", { query: id, html, title: c.title || "", description: c.description || "" });
    s = pickScore(ev);
    if (s === null || ev?.error || ev?.status === "error") {
      throw new Error("evaluate-content returned no valid current-editor score; editor unchanged");
    }
    return s;
  }
  catch (e) { if (strict) throw e; console.error(`[narrator] readScore failed for query ${id}: ${e.message}`); return null; }
}

function loadManifest() {
  const p = join(CONTENT_DIR, "manifest.json");
  if (!existsSync(p)) return {};
  try {
    const raw = JSON.parse(readFileSync(p, "utf8"));
    const map = {}; for (const e of raw.pages || []) map[norm(e.keyword)] = e; return map;
  } catch { return {}; }
}

// -- Claude writer (compliance-locked) ----------------------------------------
// Loaded once per process. NOTE: knowledgeBlock() reads the local
// agents/knowledge/*.md files (brand, competitors, goals, strategy) — it is
// NOT Supabase-backed, despite what an earlier patch comment claimed.
let _knowledge = null;
function getKnowledge() {
  if (_knowledge === null) {
    _knowledge = knowledgeBlock();
    if (_knowledge) console.log("[narrator] loaded knowledge block (agents/knowledge/*.md)");
    else console.warn("[narrator] no knowledge files loaded — using hardcoded compliance rules only");
  }
  return _knowledge;
}

// The model sometimes returns HTML wrapped in a markdown code fence. Pushing that
// raw put a literal ```html into two saved drafts on 2026-08-03.
function stripFences(s) {
  return String(s || "")
    .replace(/^\s*```(?:html)?\s*/i, "")
    .replace(/\s*```\s*$/i, "")
    .trim();
}

async function writeDraft(keyword, terms, lift = false, notes = "", previous = "") {
  if (!ANTHROPIC_KEY) throw new Error("ANTHROPIC_API_KEY not set -- cannot auto-write.");
  let prompt = userPrompt(keyword, terms);
  prompt += `\n\nEDITORIAL REQUIREMENTS: Directly after the single <h1>, put a 15–100 word <p class="lede"> that directly answers the search (the class attribute is required). Include useful question headings, a concrete next step and relevant internal links. Cite a supplied source beside the specific point it supports. Never invent URLs, evidence, prices, certification, data-center experience or performance numbers. Do not imply sources endorse EnviroCare. Only use the following external sources, within their stated scope:\n${sourcePrompt(keyword)}`;
  if (lift) prompt += `\n\nThis is a revision to improve SEO coverage. Work in MORE of the related terms `
    + `naturally and add depth (a richer FAQ, a short locally-specific section), while keeping every `
    + `compliance rule. Do not keyword-stuff. Aim for the 70-80 coverage range.`;
  // 2026-12-21: the rewrite used to get only the notes, never the draft, so it
  // wrote a fresh article from scratch. All 3 rewrites in run 50504848428
  // (Dec 19) lost their source citation that way and failed the gate. Now the
  // writer revises its own draft: it keeps what was right (lede, citations,
  // headings, links) and fixes only what the notes name.
  if (notes && previous) prompt += `\n\nREVISION. Below is your earlier draft and the problems found in it. Return the full revised article as HTML. `
    + `Keep everything that is right in it, above all the <p class="lede">, every source citation and its link, the headings and the internal links, `
    + `and change only what the problems below require. Keep every compliance rule and every requirement above. Do not mention the review.\n\n`
    + `PROBLEMS TO FIX:\n${notes}\n\nEARLIER DRAFT:\n${previous}`;
  else if (notes) prompt += `\n\nAN EDITOR REVIEWED YOUR LAST DRAFT AND SENT IT BACK. Rewrite the whole article and fix every point below, `
    + `keeping every compliance rule and every requirement above. Do not mention the review.\n${notes}`;
  const t0 = Date.now();
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": ANTHROPIC_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL, max_tokens: 8000, system: COMPLIANCE_SYSTEM + getKnowledge(),
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const j = await res.json();
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${JSON.stringify(j).slice(0,200)}`);
  await logCostREST("neuronwriter-narrator", MODEL, j.usage, { durationMs: Date.now() - t0 });
  // 2026-11-29: run 46264105212 imported "data center pest control service
  // report" cut off mid-sentence -- the call hit max_tokens and nothing looked
  // at stop_reason, so half an article went into the editor as "score-ready".
  // A truncated draft is never imported; the existing editor stays as it was.
  if (j.stop_reason === "max_tokens") throw new Error("editor unchanged: draft truncated at max_tokens (8000)");
  const html = stripFences((j.content || []).filter(b => b.type === "text").map(b => b.text).join("\n"));
  if (!html) throw new Error("empty draft from model");
  return html;
}

// Score draft candidates without changing the NeuronWriter editor. A failed
// rewrite must not replace a better existing or first-pass draft.
async function evaluateDraft(id, html, title) {
  const resp = await nw("evaluate-content", { query: id, html, title, description: "" });
  const score = pickScore(resp);
  if (score === null) throw new Error("evaluate-content returned no content score; editor unchanged");
  return score;
}

// Terms NeuronWriter recommends that the draft does not use yet (plain-text match).
function missingTerms(html, terms) {
  const text = plainText(html).toLowerCase();
  return (terms || []).filter(t => t && !text.includes(String(t).toLowerCase())).slice(0, 25);
}

// A review cut off at max_tokens is never a pass. Its verdict comes first in
// the JSON, so a "revise" can still be used with the problem strings that were
// written out in full: the rewrite gets a second, complete review before any
// import. Anything else is held, and the reason says the reply was truncated.
function truncatedReview(raw) {
  const reason = `critic reply truncated at max_tokens (${CRITIC_MAX_TOKENS}); raise NARRATOR_CRITIC_MAX_TOKENS`;
  const verdict = (String(raw).match(/"verdict"\s*:\s*"(pass|revise|hold)"/) || [])[1];
  const list = String(raw).split(/"problems"\s*:\s*\[/)[1] || "";
  const problems = [...list.matchAll(/"((?:[^"\\]|\\.)*)"\s*(?=[,\]])/g)]
    .map(m => { try { return JSON.parse(`"${m[1]}"`).trim(); } catch { return ""; } })
    .filter(Boolean).slice(0, 12);
  if (verdict === "revise" && problems.length) return { verdict: "revise", problems };
  return { verdict: "hold", problems: [reason, ...problems].slice(0, 12) };
}

// Labels the critic uses for notes it does not require ("Optional: add ...").
const OPTIONAL_NOTE = /^\s*[\(\[]?\s*(optional|minor|nit|nitpick|suggestion|nice[- ]to[- ]have)\b\s*[\)\]]?\s*[:\-–—]/i;

// Returns { verdict: "pass" | "revise" | "hold", problems: string[], suggestions: string[] }.
// Fails closed: an unreadable reply is a hold, never a pass.
async function reviewDraft({ keyword, html, terms, proposed, existing }) {
  const missing = missingTerms(html, terms);
  const ask = `CRITIC REVIEW. You are EnviroCare's senior editor. A writer produced the draft below for the search "${keyword}". `
    + `Decide whether it may be imported into NeuronWriter as EnviroCare's article for that search.\n\n`
    + `NeuronWriter content score: ${proposed}% (current editor: ${existing === null ? "empty" : existing + "%"}). `
    + `Recommended terms the draft does not use yet: ${missing.length ? missing.join(", ") : "none"}.\n\n`
    // 2026-12-21: the critic never saw the verified source list, so it could
    // read a required citation as an invented URL and ask to drop it. Every
    // rewrite in runs 50504848428 and 50706489047 then failed the gate for
    // having no verified source.
    + `VERIFIED SOURCES for this search. They are approved, not invented, and the quality check REQUIRES the article to cite at least one of them. `
    + `Never ask to remove the last citation to one of these. If a citation is used beyond its supported point, ask to narrow that sentence and keep the link.\n${sourcePrompt(keyword)}\n\n`
    + `Check, in this order:\n`
    + `1. Every compliance rule in your instructions (banned words and claims, the exact repair-coverage sentence, prices, phones, offices, services offered).\n`
    + `2. Every local fact against the knowledge in your instructions: office, address, phone, service area, history. Anything not supported there is a problem.\n`
    + `3. Invented facts: statistics, studies, URLs, certifications, guarantees, customer stories.\n`
    + `4. Whether it answers the search better than a typical competitor page: direct answer up top, useful local detail, clear next step.\n`
    + `5. Readability: no keyword stuffing, no repetition, no filler.\n\n`
    // 2026-12-24: "problems" used to hold every note, including the optional
    // term ideas that point 4 asked for, and any note at all turned a pass into
    // a fail. Runs 50908826092, 51159129221 and 51422962896 held drafts whose
    // only reasons began "Optional:" or "Minor:". Must-fix and nice-to-have now
    // go in separate lists, and only must-fix items stop an import.
    + `Put each note in ONE of two lists. "problems": only what MUST change before import (anything under 1-3, and anything important under 4-5). `
    + `"suggestions": optional improvements, such as recommended terms that would fit naturally, small wording or flow polish. Never put a must-fix item in suggestions.\n`
    + `Verdict: "pass" when "problems" is empty (suggestions are allowed with a pass). "revise" when there are problems and every one can be fixed by rewriting. `
    + `"hold" when the topic or keyword cannot be written within the rules or the knowledge does not support it.\n`
    + `List at most 8 problems and 5 suggestions, most important first, each one sentence of 30 words or fewer.\n`
    + `Reply with JSON only, no prose: {"verdict":"pass|revise|hold","problems":["specific problem and the fix", ...],"suggestions":["optional improvement", ...]}\n\nDRAFT:\n${html}`;
  const t0 = Date.now();
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": ANTHROPIC_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: CRITIC_MODEL, max_tokens: CRITIC_MAX_TOKENS, system: COMPLIANCE_SYSTEM + getKnowledge(), messages: [{ role: "user", content: ask }] }),
  });
  const j = await res.json();
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${JSON.stringify(j).slice(0,200)}`);
  await logCostREST("neuronwriter-narrator", CRITIC_MODEL, j.usage, { role: "critic", durationMs: Date.now() - t0 });
  const raw = stripFences((j.content || []).filter(b => b.type === "text").map(b => b.text).join("\n"));
  if (j.stop_reason === "max_tokens") return truncatedReview(raw);
  try {
    const m = raw.match(/\{[\s\S]*\}/);
    const o = JSON.parse(m ? m[0] : raw);
    const verdict = ["pass", "revise", "hold"].includes(o.verdict) ? o.verdict : null;
    // Any problem text counts, whatever shape it comes in: a string or an object
    // must not be dropped and turn a reported problem into a clean pass.
    const asList = (given) => {
      const list = Array.isArray(given) ? given : (given === undefined || given === null || given === "" ? [] : [given]);
      return list.map(x => (typeof x === "string" ? x : JSON.stringify(x))).map(x => x.trim()).filter(Boolean).slice(0, 12);
    };
    const listed = asList(o.problems);
    // A note the critic itself labels optional, minor or a nit is a suggestion,
    // even when it lands in "problems". Anything unlabelled stays a problem.
    const problems = listed.filter(p => !OPTIONAL_NOTE.test(p));
    const suggestions = [...listed.filter(p => OPTIONAL_NOTE.test(p)), ...asList(o.suggestions)].slice(0, 12);
    if (!verdict) return { verdict: "hold", problems: ["critic gave no valid verdict"], suggestions };
    if (verdict === "hold") return { verdict, problems: listed.length ? listed : problems, suggestions };
    if (verdict === "pass" && problems.length) return { verdict: "revise", problems, suggestions }; // a pass with problems is not a pass
    // A revise whose every note is optional asks for nothing that must change.
    if (verdict === "revise" && !problems.length) return { verdict: suggestions.length ? "pass" : "revise", problems, suggestions };
    return { verdict, problems, suggestions };
  } catch {
    return { verdict: "hold", problems: ["critic reply was not readable JSON"] };
  }
}

async function pushAndScore(id, html, title, keyword) {
  const quality = assessEditorialDraft(html, { keyword, title, allowLeadingH1: true });
  if (!quality.pass) throw new Error(`editor unchanged: ${quality.problems.join("; ")}`);
  const resp = await nw("import-content", { project: PROJECT, query: id, html, title });
  let sc = pickScore(resp);
  if (sc === null) { await sleep(2500); sc = await readScore(id); } // let NW recompute
  return sc;
}

// -- notify + summary ---------------------------------------------------------
async function email(subject, html) {
  if (!RESEND_KEY || !NOTIFY_TO.length) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: NOTIFY_FROM, to: NOTIFY_TO, subject, html }),
    });
  } catch (e) { console.error("email failed (non-fatal):", e.message); }
}
function toSummary(md) {
  const f = process.env.GITHUB_STEP_SUMMARY;
  if (f) { try { writeFileSync(f, md, { flag: "a" }); } catch {} }
  console.log(md);
}

async function listQueries() {
  const list = await nw("list-queries", { project: PROJECT });
  const rows = Array.isArray(list) ? list : (list.queries || []);
  if (rows[0]) console.log(`[narrator] list-queries row keys: ${Object.keys(rows[0]).join(", ")}`);
  return rows;
}

// -- SCORE: show every query + score ------------------------------------------
async function runScore() {
  const queries = await listQueries();
  if (!queries.length) { toSummary("## Neuron Narrator -- no queries in project\n"); return; }
  const rows = [];
  for (const q of queries) {
    const id = q.query || q.id, keyword = q.keyword || "";
    rows.push({ keyword, score: listedScore(q) ?? await readScore(id) });
    await sleep(300); // readScore is now 2 API calls (get-content + evaluate-content)
  }
  rows.sort((a,b) => (a.score ?? -1) - (b.score ?? -1));
  let md = "## Neuron Narrator -- query scores\n\n| Keyword | Score |\n|---|---|\n";
  for (const r of rows) md += `| ${r.keyword} | ${r.score===null?"-- (empty)":r.score+"%"} |\n`;
  md += `\n**${rows.length} queries.**\n`;
  toSummary(md); await email("Neuron Narrator -- scores", md.replace(/\n/g,"<br>"));
  const best = rows.reduce((m, r) => Math.max(m, r.score ?? -1), -1);
  return `score: ${rows.length} queries checked${best >= 0 ? `, best ${best}%` : ""}`;
}

// -- FILL: write/use draft for every query, push, score, lift-if-low, rank ----
async function runFill() {
  const manifest = loadManifest();
  const batchPath = join(__dir, "knowledge/editorial-batch-36.json");
  // Reviewed hand drafts (manifest.json) go first, then the planned batch. Before
  // 2026-11-26 the manifest was not ranked, so with the 3-write limit the six
  // reviewed drafts (five city pages + builders) sorted alphabetically behind
  // every planned topic and were never reached.
  const handFirst = Object.values(manifest).map(e => e.keyword);
  const planned = existsSync(batchPath) ? JSON.parse(readFileSync(batchPath, "utf8")).posts.map(p => p.keyword) : [];
  const priorities = [...handFirst, ...planned];
  const allQueries = await listQueries();
  const selected = selectNarratorQueries(allQueries, priorities);
  // Rotation: start where earlier runs did not get to, and let editors that were
  // just tried back off. A missing or unreadable record gives the old order.
  let rotation;
  let rotationNote = "";
  try { rotation = parseState(existsSync(ROTATION_FILE) ? readFileSync(ROTATION_FILE, "utf8") : ""); }
  catch { rotation = parseState(""); }
  pruneState(rotation, selected.map(q => q.query || q.id));
  const order = orderForRun(selected, rotation, { handKeywords: handFirst });
  const queries = order.ordered;
  rotationNote = `Rotation: ${order.counts.fresh} never tried, ${order.counts.due} due again, ${order.counts.cooling} backing off${order.counts.hand ? `, ${order.counts.hand} hand drafts first` : ""}.`;
  console.log(`[narrator] ${rotationNote}`);
  const note = (id, keyword, outcome, score) => {
    recordOutcome(rotation, id, keyword, outcome, score);
    try { writeFileSync(ROTATION_FILE, serializeState(rotation)); }
    catch (e) { console.error(`[narrator] could not save the rotation record: ${e.message}`); }
  };
  const results = [];
  const maxWrites = narratorWriteLimit(process.env.NARRATOR_MAX_WRITES);
  let attempted = 0;
  let haltedReason = "";
  console.log(`[narrator] ${allQueries.length} query rows -> ${queries.length} unique keyword editors; hand drafts first, then the rotation order`);

  for (const q of queries) {
    if (attempted >= maxWrites) break;
    const id = q.query || q.id, keyword = q.keyword || "";
    if (!keyword) continue;
    // A reviewed hand draft that is KEPT (identical to the editor, or scoring
    // below it) wrote nothing, so it must not use up the write batch. Before
    // 2026-11-26 it did: every FILL run re-checked the same first three
    // manifest drafts, kept all three, hit 3/3 and never reached the rest of
    // the manifest. Hand drafts count only when they import or error; the
    // manifest is a short, reviewed list, so the extra unsaved scoring is bounded.
    let counted = false;
    try {
      const hand = manifest[norm(keyword)];
      const handFile = hand ? join(CONTENT_DIR, hand.file) : null;
      let score, source;

      // Read the current editor even with FORCE or a listed score. FORCE permits
      // replacing a protected score, never an unreadable/unknown editor.
      const hasHandDraft = Boolean(hand && handFile && existsSync(handFile));
      const existing = await readScore(id, true);
      if (!FORCE && existing !== null && existing >= PROTECT_AT) {
        results.push({ keyword, score: existing, source: `kept (already ${existing}%)` });
        note(id, keyword, "protected", existing);
        await sleep(SLEEP_MS);
        continue;
      }

      if (!hasHandDraft) { attempted++; counted = true; }
      if (hasHandDraft) {
        const html = readFileSync(handFile, "utf8");
        const title = hand.title || keyword;
        // Score the hand draft unsaved first; keep the current editor when the
        // draft scores lower (unless FORCE is set).
        const quality = assessEditorialDraft(html, { keyword, title, allowLeadingH1: true });
        if (!quality.pass) throw new Error(`editor unchanged: ${quality.problems.join("; ")}`);
        if (!FORCE && lastEditorHtml.has(id) && plainText(lastEditorHtml.get(id)) === plainText(html)) {
          results.push({ keyword, score: existing, source: "kept (editor already matches the hand draft)" });
          note(id, keyword, "hand-kept", existing);
          await sleep(SLEEP_MS);
          continue;
        }
        // A reviewed hand draft may carry compliance fixes that do not move the
        // keyword score, so a tie still imports; only a LOWER score keeps the editor.
        const proposed = await evaluateDraft(id, html, title);
        if (!FORCE && existing !== null && proposed < existing) {
          results.push({ keyword, score: existing, source: `kept (hand draft ${proposed}% vs current ${existing}%)` });
          note(id, keyword, "hand-kept", existing);
          await sleep(SLEEP_MS);
          continue;
        }
        attempted++; counted = true;
        score = await pushAndScore(id, html, title, keyword);
        source = "hand-written";
      } else {
        let terms = [];
        try { terms = pickTerms(await nw("get-query", { query: id })); } catch {}
        const title = `${keyword} | EnviroCare`;
        let html = await writeDraft(keyword, terms);
        let proposed = await evaluateDraft(id, html, title);
        source = "auto-written";
        // Evaluate a single lift BEFORE importing anything. Previously, a
        // worse second attempt overwrote the better first attempt in the editor.
        if (proposed < SCORE_FLOOR) {
          const html2 = await writeDraft(keyword, terms, true);
          const score2 = await evaluateDraft(id, html2, title);
          if (score2 > proposed) {
            html = html2;
            proposed = score2;
            source = "auto-written (lifted)";
          }
        }
        // 2026-12-24: a first draft that broke a quality-check rule was dropped
        // with no second try (runs 50908826092, 51159129221: "founded 1958",
        // "same day"). Hand the writer the check's own words and the draft,
        // once, as the review rewrite already does. It must still pass the
        // check, beat the editor and pass the review below.
        {
          const gate0 = assessEditorialDraft(html, { keyword, title, allowLeadingH1: true });
          if (!gate0.pass) {
            const gateNotes = gate0.problems.map(p => `- quality check: ${p}`).join("\n");
            const fixed = await writeDraft(keyword, terms, false, gateNotes, html);
            if (assessEditorialDraft(fixed, { keyword, title, allowLeadingH1: true }).pass) {
              html = fixed;
              proposed = await evaluateDraft(id, html, title);
              source += " (gate fixed)";
            }
          }
        }
        // A low-scoring existing editor still deserves protection: never
        // replace it with an equal or worse machine draft unless forced.
        if (!FORCE && existing !== null && proposed <= existing) {
          results.push({ keyword, score: existing, source: `kept (candidate ${proposed}% vs current ${existing}%)` });
          note(id, keyword, proposed === existing ? "tied" : "kept", existing);
          await sleep(SLEEP_MS);
          continue;
        }
        if (CRITIC_ON) {
          // Gate first, so no review is spent on a draft the gate would refuse.
          const gate = assessEditorialDraft(html, { keyword, title, allowLeadingH1: true });
          if (!gate.pass) throw new Error(`editor unchanged: ${gate.problems.join("; ")}`);
          let review = await reviewDraft({ keyword, html, terms, proposed, existing });
          let firstProblems = review.problems.slice();
          if (review.verdict === "revise") {
            const optional = (review.suggestions || []).slice(0, 5).map(p => `- (optional, only if it fits naturally) ${p}`);
            const notes = [...review.problems.map(p => `- ${p}`), ...optional].join("\n");
            let html3 = await writeDraft(keyword, terms, false, notes, html);
            let gate3 = assessEditorialDraft(html3, { keyword, title, allowLeadingH1: true });
            // One gate fix: if the revision breaks a gate rule, hand the writer
            // the gate's own words and that revision, once. Still bounded.
            if (!gate3.pass) {
              const gateNotes = gate3.problems.map(p => `- quality check: ${p}`).join("\n");
              const gateFirst = `${gateNotes}\nThe quality-check rules above override any editor note below.\n${notes}`;
              html3 = await writeDraft(keyword, terms, false, gateFirst, html3);
              gate3 = assessEditorialDraft(html3, { keyword, title, allowLeadingH1: true });
            }
            if (!gate3.pass) review = { verdict: "hold", problems: [`rewrite failed the gate: ${gate3.problems.join("; ")}`] };
            else {
              const score3 = await evaluateDraft(id, html3, title);
              if (!FORCE && existing !== null && score3 <= existing) review = { verdict: "hold", problems: [`rewrite scored ${score3}% vs current ${existing}%`] };
              else {
                review = await reviewDraft({ keyword, html: html3, terms, proposed: score3, existing });
                if (review.verdict === "pass") { html = html3; proposed = score3; source += " (reviewed, revised)"; }
                else review = { verdict: "hold", problems: review.problems.length ? review.problems : ["second review did not pass"] };
              }
            }
          } else if (review.verdict === "pass") source += " (reviewed)";
          if (review.verdict !== "pass") {
            const why = review.problems.slice(0, 3).join("; ").replace(/[\r\n|]+/g, " ").slice(0, 160);
            results.push({ keyword, score: existing, source: `kept (critic held: ${why || "no reason given"})`, held: true });
            note(id, keyword, "held", existing);
            await logFindingREST({ agent_name: "neuronwriter-narrator", category: "content", severity: "info", finding: `Critic held the auto-draft for "${keyword}" (${proposed}% vs current ${existing ?? "empty"}): ${why}. First review asked: ${firstProblems.slice(0, 4).join(" | ").slice(0, 400) || "nothing"}` }).catch(() => {});
            await sleep(SLEEP_MS);
            continue;
          }
        }
        score = await pushAndScore(id, html, title, keyword);
      }
      results.push({ keyword, score, source });
      note(id, keyword, "imported", score);
    } catch (e) {
      if (!counted) attempted++;
      const reason = String(e?.message || e);
      results.push({ keyword, score: null, source: `ERROR -- ${reason}` });
      note(id, keyword, "error", null);
      // Do not keep hammering the account after auth, quota, rate-limit or
      // malformed editor responses; these are NOT scores below the floor.
      if (/^NeuronWriter [a-z-]+ -> (401|403|429|5[0-9][0-9])\b|^Anthropic (401|403|429|5[0-9][0-9])\b|^get-content returned no valid|^evaluate-content returned no valid/.test(reason)) {
        haltedReason = reason;
        console.error(`[narrator] provider failure; stopping safely: ${reason.slice(0, 180)}`);
        break;
      }
    }
    await sleep(SLEEP_MS);
  }

  const rank = [...results].sort((a,b) => (b.score ?? -1) - (a.score ?? -1));
  const ready = rank.filter(r => typeof r.score === "number" && r.score >= SCORE_FLOOR);
  const low = rank.filter(r => typeof r.score === "number" && r.score < SCORE_FLOOR);
  const errors = rank.filter(r => r.score === null && !r.held);
  const imported = results.filter(r => r.source === "hand-written" || r.source.startsWith("auto-written")).length;
  let md = `## Neuron Narrator -- checked ${results.length} editors, imported ${imported}, unscored errors ${errors.length}\n\n`;
  md += `**Score-ready (NeuronWriter >= ${SCORE_FLOOR}%, keyword coverage only) -- NOT publication approval:**\n\n`;
  md += `| # | Keyword | Score | Source |\n|---|---|---|---|\n`;
  ready.forEach((r,i) => md += `| ${i+1} | ${r.keyword} | ${r.score}%${r.score>=SHIP_GOOD?" 💪":""} | ${r.source} |\n`);
  if (!ready.length) md += `| — | (none cleared the floor in this run) | | |\n`;
  const heldRows = results.filter(r => r.held);
  if (heldRows.length) {
    md += `\n**Held by the critic review (editor left as it was):**\n\n| Keyword | Current | Reason |\n|---|---|---|\n`;
    const cleanCell = s => String(s || "").replace(/\|/g, "/").replace(/[\r\n]+/g, " ").slice(0, 180);
    heldRows.forEach(r => md += `| ${r.keyword} | ${r.score === null ? "empty" : r.score + "%"} | ${cleanCell(r.source.replace(/^kept \(critic held: /, "").replace(/\)$/, ""))} |\n`);
  }
  if (low.length) {
    md += `\n**Measured below ${SCORE_FLOOR}% — drafts to improve:**\n\n| Keyword | Score |\n|---|---|\n`;
    low.forEach(r => md += `| ${r.keyword} | ${r.score}% |\n`);
  }
  if (errors.length) {
    md += `\n**Unscored because of errors — NOT demonstrated to be below ${SCORE_FLOOR}%:**\n\n| Keyword | Failure reason |\n|---|---|\n`;
    const clean = s => String(s || "unknown failure").replace(/\|/g, "/").replace(/[\r\n]+/g, " ").slice(0, 180);
    errors.forEach(r => md += `| ${r.keyword} | ${clean(r.source.replace(/^ERROR -- /, ""))} |\n`);
  }
  const deferred = Math.max(0, queries.length - results.length);
  md += `\nCandidate attempts: ${attempted}/${maxWrites}; ${deferred} unique editors not visited${haltedReason ? " because the run stopped on an account/provider error" : " after the batch limit"}.\n`;
  md += `${rotationNote}\n`;
  if (haltedReason) md += `**Stopped without retry:** ${haltedReason.replace(/[\r\n]+/g, " ").slice(0, 180)}\n`;
  md += `\nOnly imported drafts changed NeuronWriter; kept and error rows did not. Score-ready is not publication approval. Check originality, sources, imagery and built-page guards before merge.\n`;
  toSummary(md); await email("Neuron Narrator -- score-ready drafts (unchecked)", md.replace(/\n/g,"<br>"));

  // Surface the result in the Command Center (Recent Findings panel), not just email.
  const top = ready.slice(0, 3).map(r => `${r.keyword} ${r.score}%`).join(", ");
  await logFindingREST({
    agent_name: "neuronwriter-narrator",
    category: "content",
    severity: ready.length ? "info" : "warning",
    finding: ready.length
      ? `${ready.length} draft(s) score-ready (NeuronWriter ≥ ${SCORE_FLOOR}%, keyword coverage only — NOT compliance- or plagiarism-checked, no images). Top: ${top || "—"}. They reach the site only through the weekly content PR, which runs those gates.`
      : `Processed ${results.length} editor(s); ${errors.length} unscored error(s), ${low.length} measured below the ${SCORE_FLOOR}% floor. No publication approval.`,
  }).catch(() => {});
  const failures = errors;
  // The run summary used to carry only the failure COUNT, so an identical
  // "17 blocked/error" line every week was undiagnosable from agent_runs --
  // the reasons lived only in the emailed markdown. Carry the distinct
  // reasons (capped) so the weekly row is self-explaining.
  const reasons = [...new Set(failures.map(r => r.source.replace(/^ERROR -- /, "").slice(0, 80)))].slice(0, 5);
  const why = reasons.length ? ` [${reasons.join(" | ")}]` : "";
  const held = results.filter(r => r.held).length;
  return { status: failures.length ? (failures.length === results.length ? "error" : "partial") : "ok", summary: `fill: ${results.length} editors checked, ${imported} imported, ${held} held by critic, ${low.length} below floor, ${failures.length} unscored errors, ${queries.length - results.length} deferred (${order.counts.fresh} never tried, ${order.counts.cooling} backing off)${haltedReason ? " [stopped for provider failure]" : ""}${why}` };
}

// -- main ---------------------------------------------------------------------
const mode = (process.argv[2] || "score").toLowerCase();
// Heartbeat both outcomes to agent_runs so the watchdog's expected-run check
// can see this agent (needs SUPABASE_URL + SUPABASE_SERVICE_KEY in the workflow).
try {
  const result = (mode === "fill" || mode === "push") ? await runFill() : await runScore();
  const status = typeof result === "object" ? result.status : "ok";
  const summary = typeof result === "object" ? result.summary : result;
  await logRunREST("neuronwriter-narrator", status, summary || `mode=${mode} completed`).catch(() => {});
  if (status === "error") process.exitCode = 1;
} catch (e) {
  console.error("Narrator failed:", e.message);
  await logRunREST("neuronwriter-narrator", "error", `mode=${mode}: ${e.message}`).catch(() => {});
  await email("Neuron Narrator FAILED", `<pre>${e.message}</pre>`);
  process.exit(1);
}
