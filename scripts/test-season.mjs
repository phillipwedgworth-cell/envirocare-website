// Guard for lib/season.ts — the holiday decoration calendar (2026-12-10).
// Checks the exact Central Time boundaries (including across the DST change
// and the UTC/Central date split), checks that the inline <head> script agrees
// with seasonFor() on every day of two years, and checks the overrides.
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { seasonFor, seasonMode, seasonScript } from "../lib/season.ts";
import { buildCss, versionModule } from "./seasonal/gen-seasonal-css.mjs";

// Central Time is UTC-6 in December/January (CST).
const ct = (iso) => new Date(`${iso}-06:00`);

// Boundaries, to the minute.
assert.equal(seasonFor(ct("2026-12-09T23:59")), null, "Dec 9 23:59 CT is standard");
assert.equal(seasonFor(ct("2026-12-10T00:00")), "christmas", "Christmas starts Dec 10 00:00 CT");
assert.equal(seasonFor(ct("2026-12-26T23:59")), "christmas", "Christmas runs through Dec 26");
assert.equal(seasonFor(ct("2026-12-27T00:00")), "newyear", "New Year starts Dec 27 00:00 CT");
assert.equal(seasonFor(ct("2027-01-05T23:59")), "newyear", "New Year runs through Jan 5");
assert.equal(seasonFor(ct("2027-01-06T00:00")), null, "standard site returns Jan 6 00:00 CT");

// The date is Central, not UTC: 11pm CT on Jan 5 is already Jan 6 in UTC.
assert.equal(new Date(ct("2027-01-05T23:00")).getUTCDate(), 6);
assert.equal(seasonFor(ct("2027-01-05T23:00")), "newyear", "uses the Central date, not the UTC date");
// …and 7pm CT on Dec 9 is Dec 10 in UTC — must still be standard.
assert.equal(seasonFor(ct("2026-12-09T19:00")), null);

// Summer (CDT, UTC-5) days are standard; DST never moves a boundary.
assert.equal(seasonFor(new Date("2026-07-04T12:00:00-05:00")), null);
assert.equal(seasonFor(new Date("2026-11-01T01:30:00-06:00")), null, "the DST fall-back hour");

// It repeats every year.
assert.equal(seasonFor(ct("2027-12-15T12:00")), "christmas");
assert.equal(seasonFor(ct("2028-01-01T12:00")), "newyear");

// Overrides.
assert.equal(seasonMode(undefined), "auto");
assert.equal(seasonMode(" OFF "), "off");
assert.equal(seasonMode("newyear"), "newyear");
assert.equal(seasonMode("halloween"), "auto", "unknown values fall back to auto");

// The inline script must agree with seasonFor() on every day — run it in a VM.
function runScript(mode, now, search = "") {
  const attrs = {};
  const RealDate = Date;
  class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [now.getTime()])); } }
  const ctx = {
    location: { search },
    document: { documentElement: { setAttribute: (k, v) => { attrs[k] = v; } }, createElement: () => ({ setAttribute() {} }), head: { appendChild() {} } },
    Intl, Date: FakeDate,
  };
  vm.runInNewContext(seasonScript(mode), ctx);
  return attrs["data-season"] ?? null;
}
let checked = 0;
for (let t = ct("2026-01-01T12:00").getTime(); t < ct("2028-01-01T12:00").getTime(); t += 86400000) {
  for (const h of [0, 11 * 3600000, 23.5 * 3600000]) {
    const now = new Date(t - 12 * 3600000 + h);
    assert.equal(runScript("auto", now), seasonFor(now), `script disagrees on ${now.toISOString()}`);
    checked++;
  }
}
assert.equal(runScript("off", ct("2026-12-20T12:00")), null, "build-time off wins");
assert.equal(runScript("christmas", ct("2026-07-04T12:00")), "christmas", "build-time force");
assert.equal(runScript("auto", ct("2026-07-04T12:00"), "?season=newyear"), "newyear", "?season preview");
assert.equal(runScript("auto", ct("2026-12-20T12:00"), "?x=1&season=off"), null, "?season=off preview");
assert.equal(runScript("auto", ct("2026-12-20T12:00"), "?season=bogus"), "christmas", "unknown ?season is ignored");
assert.ok(seasonScript("auto", "/seasonal.css?v=0123456789").length < 1400, "inline script stays small");

// public/seasonal.css must be the generator's output, and the version the
// layout uses to bust caches must match it (edit the template, then regenerate).
const css = buildCss();
assert.equal(readFileSync(new URL("../public/seasonal.css", import.meta.url), "utf8"), css,
  "public/seasonal.css is stale — run: node scripts/seasonal/gen-seasonal-css.mjs");
assert.equal(readFileSync(new URL("../lib/seasonal-css-version.ts", import.meta.url), "utf8"), versionModule(css),
  "lib/seasonal-css-version.ts is stale — run: node scripts/seasonal/gen-seasonal-css.mjs");
// The year-round base keeps everything hidden without the in-season file.
const base = readFileSync(new URL("../app/seasonal-base.css", import.meta.url), "utf8");
assert.match(base, /^\.ec-season \{ display: none; \}$/m, "decorations hidden by default");

// The script loads the stylesheet in season, never out of season.
function linksAdded(mode, now, search = "") {
  const added = [];
  const RealDate = Date;
  class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [now.getTime()])); } }
  const el = () => { const o = { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }; return o; };
  vm.runInNewContext(seasonScript(mode, "/seasonal.css?v=x"), {
    location: { search }, Intl, Date: FakeDate,
    document: { documentElement: { setAttribute() {} }, createElement: el, head: { appendChild: (l) => added.push(l) } },
  });
  return added;
}
const [xmasLink] = linksAdded("auto", ct("2026-12-20T12:00"));
assert.equal(xmasLink.href, "/seasonal.css?v=x"); assert.equal(xmasLink.rel, "stylesheet");
assert.equal(xmasLink.attrs.blocking, "render", "render-blocking in season: no half-decorated paint");
assert.equal(linksAdded("auto", ct("2026-07-04T12:00")).length, 0, "nothing downloaded out of season");
assert.equal(linksAdded("off", ct("2026-12-20T12:00")).length, 0, "nothing downloaded when switched off");

console.log(`✓ season: CT boundaries, DST/UTC split, overrides, script matches seasonFor on ${checked} instants, stylesheet current`);
