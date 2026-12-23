// ── ONE rule source for every compliance scan ─────────────────────────────────
// WHY THIS EXISTS, 2026-08-18.
//
// scripts/proposer.mjs carried its own "compact form of data/compliance.ts
// BANNED_PATTERNS" — a HAND-COPIED subset. It held 9 rules against 30 in
// data/compliance.ts, and the 21 it never copied included every shape that
// actually leaked into approval_queue:
//
//   - the retired name "EnviroCare Pest & Termite Services"
//   - $1,000,000 with no "subject to the terms of the agreement"
//   - the possessive-guarantee shape (EnviroCare's own ... guarantee)
//   - 1958 / 68 years attached to the ENTITY rather than the family
//
// Six queued items carry those claims, and every one was written with
// compliance_clean = true — because the scan that set the flag genuinely ran. It
// simply could not see rules that were never transcribed into it. A second,
// drifted copy of a rule set is worse than no copy at all, because it reports
// PASS with authority.
//
// So nobody hand-copies rules again. The repo guard and the proposer both import
// from here, and compileRules below is the SAME function the repo guard uses,
// moved rather than retyped.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// A URL object at module scope (build-safe: `next build` collects routes that
// import this and must not run fs or fileURLToPath at module load). Keep the
// read LAZY, inside compileRules.
const COMPLIANCE_URL = new URL('../../data/compliance.ts', import.meta.url);

export function compileRules() {
  // Pass a filesystem path STRING to readFileSync, not a URL object. readFileSync(URL)
  // throws "The 'path' argument ... Received an instance of URL" in the bundled Vercel
  // serverless runtime, because the bundle's URL constructor is not the native URL that
  // fs checks `instanceof` against. fileURLToPath is immune in plain Node and bundled.
  // (review-responder hit this at runtime once the retired-Notion gate stopped
  // short-circuiting before compileRules — fixed 2026-12-23. Done here, at call time,
  // NOT at module load, so `next build` route-collection never executes it.)
  const src = readFileSync(fileURLToPath(COMPLIANCE_URL), 'utf8');
  const body = src.slice(src.indexOf('BANNED_PATTERNS'), src.indexOf('SOFT_RULES'));
  const rules = [];

  // Rules are found per PATTERN LINE, but a rule's prose sits on the lines AFTER it:
  // this file's own convention is "keep pattern, notIf and requires on ONE line",
  // which pushes `reason` and `approvedInstead` onto following lines. Parsing a single
  // line therefore found the pattern and missed the reason, so `reason` fell back to
  // `raw` -- the regex source itself.
  //
  // Measured before this fix: 13 of 30 rules reported a raw regex as their reason.
  // (Re-measured 2026-08-19 by running the pre-fix single-line parser against this
  // repo own data/compliance.ts: 13 of 30. An earlier draft of this comment said
  // 8 of 29 -- that came from a regex-SHAPED heuristic over the parsed reasons
  // rather than counting rules whose reason failed to parse at all, so it
  // undercounted. Using a proxy where a direct measurement was available is the
  // same class of error this whole file is about.)
  // Those strings are what a HUMAN reads, and since the proposer was wired to this
  // module they flow into approval_queue.compliance_notes. A blocked row was about to
  // tell Phillip a lookahead-laden regex instead of "coverage asserted as a
  // guarantee". A guard nobody can read is a guard nobody acts on -- the same
  // mechanism by which a drifted 9-rule hand-copy sat unnoticed self-certifying
  // violations as clean.
  //
  // Fix: give each pattern line a WINDOW running to the end of its object literal and
  // read the prose out of that. Additive only -- single-line rules parse identically,
  // because the window starts with the pattern line itself.
  const lines = body.split('\n');
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (!line.includes('pattern:')) continue;
    for (let j = i + 1; j < lines.length && j <= i + 8; j++) {
      if (lines[j].includes('pattern:')) break;
      line += '\n' + lines[j];
      if (/\}\s*,?\s*$/.test(lines[j])) break;
    }
    const dq = line.match(/pattern:\s*"((?:\\.|[^"\\])*)"/);
    const sq = line.match(/pattern:\s*'((?:\\.|[^'\\])*)'/);
    if (!dq && !sq) continue;

    // TS string literal -> real string. The single-quote path MUST unescape
    // backslashes too, or every \\b-anchored rule compiles to a literal backslash
    // and silently never matches.
    //
    // This applies to notIf EXACTLY as much as to pattern, and forgetting it there
    // is not a theoretical bug: on the first run of this script every one of the
    // 163 "unlimited" hits was a false positive, because the carve-out
    // 'unlimited\\s+(free|...)' had compiled to "backslash, s" and matched nothing.
    // A carve-out that silently never fires turns a working rule into noise, which
    // is how a guard gets ignored.
    const unesc = (m, isDouble) =>
      JSON.parse(`"${isDouble ? m : m.replace(/\\'/g, "'").replace(/"/g, '\\"')}"`);

    const raw = unesc(dq ? dq[1] : sq[1], Boolean(dq));

    const nm = line.match(/notIf:\s*'((?:\\.|[^'\\])*)'/);
    const sv = line.match(/severity:\s*'(block|warn)'/);
    const sc = line.match(/scope:\s*'(content|chat)'/);
    const rs = line.match(/reason:\s*'((?:\\.|[^'\\])*)'/);
    const gr = line.match(/granularity:\s*'(line|file)'/);
    const rq = line.match(/requires:\s*'((?:\\.|[^'\\])*)'/);

    rules.push({
      re: new RegExp(raw, 'gi'),
      notIf: nm ? new RegExp(unesc(nm[1], false), 'i') : null,
      severity: sv ? sv[1] : 'block',
      scope: sc ? sc[1] : 'content',
      reason: rs ? rs[1] : raw,
      granularity: gr ? gr[1] : 'line',
      requires: rq ? new RegExp(unesc(rq[1], false), 'i') : null,
    });
  }
  return rules;
}

// Scan ONE blob of generated text — a proposal, a post, a draft — as a unit.
//
// A proposal is a single self-contained piece of copy, so file-granularity is the
// right reading of `requires`: a $1M figure anywhere in the blob is qualified if
// the blob states the terms anywhere. That is how the obligation works on a
// rendered page.
//
// scope 'chat' rules are skipped — they govern the chatbot's own output, not
// marketing copy.
//
// Returns { clean, blocking, warnings, notes }. `notes` is null when clean, so a
// clean row is written exactly as it is today.
export function scanText(text, rules = compileRules()) {
  const blocking = [];
  const warnings = [];
  const body = String(text || '');

  for (const rule of rules) {
    if (rule.scope === 'chat') continue;
    if (rule.requires && rule.requires.test(body)) continue;

    // notIf IS TESTED AGAINST THE ENCLOSING LINE, not the matched words. 2026-08-20.
    // This previously tested rule.notIf against m[0] -- the match itself -- which made
    // every context carve-out in data/compliance.ts silently dead here, because a
    // carve-out describes the SURROUNDING sentence, never the banned phrase. e.g. the
    // wildlife rule carves out 'not offer', but m[0] is only "wildlife removal", so the
    // carve-out could never fire and an honest "we do not offer wildlife removal" was
    // reported as a violation. scan-source-compliance.mjs:286 always tested the whole
    // line; this module diverged from it the day it was extracted (724317f). Same
    // semantics now, so the generator and the repo guard agree -- which was the entire
    // point of having one rule source.
    let hit = null;
    for (const line of body.split(String.fromCharCode(10))) {
      rule.re.lastIndex = 0;
      if (!rule.re.test(line)) continue;
      if (rule.notIf && rule.notIf.test(line)) continue;
      rule.re.lastIndex = 0;
      const m = rule.re.exec(line);
      hit = m ? m[0] : line.trim();
      break;
    }
    if (!hit) continue;

    const entry = { reason: rule.reason, match: hit.slice(0, 80) };
    if (rule.severity === 'warn') warnings.push(entry);
    else blocking.push(entry);
  }

  const parts = [];
  if (blocking.length) parts.push('BLOCKING: ' + blocking.map((b) => b.reason + ' ("' + b.match + '")').join('; '));
  if (warnings.length) parts.push('WARN: ' + warnings.map((w) => w.reason + ' ("' + w.match + '")').join('; '));

  return {
    clean: blocking.length === 0,
    blocking,
    warnings,
    notes: parts.length ? parts.join(' | ') : null,
  };
}
