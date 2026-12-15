// The /service-areas directory must list every city and neighborhood page in the
// sitemap. On 2026-12-15 nine sitemap pages (Inverness, Ross Bridge, Chelsea Park,
// Ballantrae, Cahaba Heights, Crestline, English Village, Mountain Brook Village,
// Cherokee Bend) were missing from it: added to the sitemap in July, never added
// here, so the site's central hub linked to none of them. Nothing checked the two
// lists against each other. This does.
import fs from "node:fs";
import assert from "node:assert/strict";

const sitemap = fs.readFileSync("app/sitemap.ts", "utf8");
const start = sitemap.indexOf("const CITY_SLUGS");
assert.ok(start >= 0, "app/sitemap.ts no longer declares CITY_SLUGS — update this guard");
const slugs = [...sitemap.slice(start, sitemap.indexOf("];", start)).matchAll(/['"]([a-z0-9-]+)['"]/g)].map((m) => m[1]);
assert.ok(slugs.length >= 50, `expected the full city list, parsed only ${slugs.length} — the parser is broken, not the site`);

const page = fs.readFileSync("app/service-areas/page.tsx", "utf8");
const gStart = page.indexOf("const GROUPS");
assert.ok(gStart >= 0, "app/service-areas/page.tsx no longer declares GROUPS — update this guard");
const listed = [...page.slice(gStart).matchAll(/\[\s*['"][^'"]+['"]\s*,\s*['"]\/([a-z0-9-]+)['"]\s*\]/g)].map((m) => m[1]);
assert.ok(listed.length >= 50, `parsed only ${listed.length} directory links — the parser is broken, not the site`);

const missing = slugs.filter((s) => !listed.includes(s));
assert.deepEqual(missing, [], `in the sitemap but not linked from /service-areas: ${missing.join(", ")}`);

const dead = listed.filter((s) => !fs.existsSync(`app/${s}/page.tsx`));
assert.deepEqual(dead, [], `/service-areas links to pages that do not exist: ${dead.join(", ")}`);

const dupes = listed.filter((s, i) => listed.indexOf(s) !== i);
assert.deepEqual(dupes, [], `listed twice on /service-areas: ${dupes.join(", ")}`);

console.log(`✓ service-area directory: all ${slugs.length} sitemap city pages are linked; ${listed.length} links, none dead, none duplicated`);
