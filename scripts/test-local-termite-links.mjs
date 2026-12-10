// scripts/test-local-termite-links.mjs — `npm run test:local-termite`
//
// Guards the 2026-12-09 internal-linking and schema fix (lib/termite-pages.ts,
// components/ComboPage.tsx). Reads the BUILT HTML, because that is what Google
// and AI crawlers fetch. With no build it says so and is reported as SKIP.
//
// 1. City pages link termite to the right local page, not the generic one:
//    Huntsville-office cities → /huntsville-termite-control, Jefferson cities →
//    /birmingham-termite-control, cities with their own page → that page.
// 2. /services/sentricon and /termite-protection-alabama link every office's
//    termite destination.
// 3. Every combo page's LocalBusiness has a structured PostalAddress
//    (streetAddress + addressLocality + postalCode) and an @id. Until this fix
//    the whole one-line address sat in streetAddress with no @id.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const APP = join(".next", "server", "app");
if (!existsSync(APP)) {
  console.log("local-termite-links: no build output at .next — SKIPPED. Run `next build` first.");
  process.exit(0);
}
const html = (route) => {
  const f = join(APP, `${route}.html`);
  return existsSync(f) ? readFileSync(f, "utf8") : null;
};
const fails = [];
// Body copy only: the sitewide nav and footer already link both regional termite
// pages from every URL, so a check on the whole document passes even when the
// page itself never mentions its local termite service.
const body = (h) => h.replace(/<header[\s\S]*?<\/header>|<nav[\s\S]*?<\/nav>|<footer[\s\S]*?<\/footer>/g, "");
const has = (route, href, why) => {
  const h = html(route);
  if (h === null) return fails.push(`/${route}: not in build output`);
  if (!body(h).includes(`href="${href}"`)) fails.push(`/${route}: no body link to ${href} (${why})`);
};

// 1. City termite destinations.
for (const r of ["athens", "hartselle", "harvest", "hampton-cove", "meridianville"]) has(r, "/huntsville-termite-control", "Huntsville-office city");
for (const r of ["mountain-brook", "hoover", "homewood", "trussville"]) has(r, "/birmingham-termite-control", "Jefferson County city");
has("vestavia-hills", "/vestavia-hills-termite-control", "city with its own termite page");
has("huntsville", "/huntsville-termite-control", "own page");
has("birmingham", "/birmingham-termite-control", "own page");
has("decatur", "/decatur-termite-control", "own page");

// 2. Statewide termite pages link each office's termite destination.
const OFFICE_DEST = ["/birmingham-termite-control", "/huntsville-termite-control", "/alabaster", "/lake-martin"];
for (const r of ["services/sentricon", "termite-protection-alabama"]) for (const d of OFFICE_DEST) has(r, d, "office termite destination");

// 3. Structured LocalBusiness address on every combo page.
let combos = 0;
const walk = (o, out) => {
  if (Array.isArray(o)) o.forEach((x) => walk(x, out));
  else if (o && typeof o === "object") {
    if (o["@type"] === "LocalBusiness" && typeof o.url === "string" && o.address) out.push(o);
    Object.values(o).forEach((x) => walk(x, out));
  }
};
for (const f of readdirSync(APP).filter((n) => /-(termite-control|exterminator|mosquito-control|pest-control|commercial-pest-control)\.html$/.test(n))) {
  const h = readFileSync(join(APP, f), "utf8");
  if (!h.includes("#localbusiness")) continue; // not a ComboPage
  combos++;
  const nodes = [];
  for (const m of h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) walk(JSON.parse(m[1]), nodes);
  for (const n of nodes.filter((x) => String(x["@id"] || "").endsWith("#localbusiness"))) {
    const a = n.address || {};
    if (!a.addressLocality || !a.postalCode || /,\s*AL\s+\d{5}/.test(a.streetAddress || "")) {
      fails.push(`/${f.replace(/\.html$/, "")}: LocalBusiness address not structured: ${JSON.stringify(a)}`);
    }
  }
}
if (combos === 0) fails.push("found no ComboPage output (no '#localbusiness' node) — check the selector");

if (fails.length) {
  console.error(`local-termite-links: FAIL (${fails.length})\n  ` + fails.join("\n  "));
  process.exit(1);
}
console.log(`✓ local-termite-links: city termite links, office termite links and ${combos} combo-page addresses verified in build output`);
