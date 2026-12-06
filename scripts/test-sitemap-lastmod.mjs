/**
 * Guard against false site-wide sitemap lastmod dates.
 * Google uses lastmod only when consistently and verifiably accurate.
 * Unknown static dates are omitted; blog dates come from each post.
 */
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const src = readFileSync("app/sitemap.ts", "utf8");
assert.doesNotMatch(src, /STATIC_LASTMOD|lastModified:\s*(?:now\b|new Date\(\s*\))/,
  "Do not stamp unrelated URLs with a shared or build-time modification date.");
const values = [...src.matchAll(/lastModified\s*:\s*([^,\n}]+)/g)].map(m => m[1].trim());
assert.deepEqual(values, ["new Date(post.updatedAt ?? post.publishedAt)"],
  "Only reliable per-post lastmod is currently supported; add explicit coverage for any new per-page date source.");
console.log("Sitemap lastmod uses only known per-post dates.");
