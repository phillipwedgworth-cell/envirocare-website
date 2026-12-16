// scripts/test-service-guides.mjs — `npm run test:service-guides`
//
// data/service-guides.ts carries static hrefs (ServicePage is a client component
// and must not import the blog archive). A static href rots silently when a post
// is merged, renamed or unpublished — /blog/formosan-termites-alabama was merged
// away the same day this file was written. This guard fails if any guide link
// points at a blog post that is not in BLOG_POSTS, is scheduled in the future, or
// at a pest-library slug that is not in PESTS, or at a service slug with no page.
import { readFileSync, existsSync } from "node:fs";

const guides = readFileSync("data/service-guides.ts", "utf8");
const blog = readFileSync("data/blog-posts.ts", "utf8");
const pests = readFileSync("data/pest-library.ts", "utf8");

const today = new Date().toISOString().slice(0, 10);
const posts = new Map();
for (const m of blog.matchAll(/slug: '([^']+)',[\s\S]*?publishedAt: '([^']+)'/g)) {
  if (!posts.has(m[1])) posts.set(m[1], m[2]);
}
const pestSlugs = new Set([...pests.matchAll(/^\s{4}slug: '([^']+)'/gm)].map((m) => m[1]));

const fails = [];
let checked = 0;
for (const m of guides.matchAll(/href: '([^']+)'/g)) {
  checked++;
  const href = m[1];
  let mm;
  if ((mm = href.match(/^\/blog\/([^/]+)$/))) {
    const pub = posts.get(mm[1]);
    if (!pub) fails.push(`${href}: no such post in data/blog-posts.ts`);
    else if (pub > today) fails.push(`${href}: not published until ${pub}`);
  } else if ((mm = href.match(/^\/pest-library\/([^/]+)$/))) {
    if (!pestSlugs.has(mm[1])) fails.push(`${href}: no such entry in data/pest-library.ts`);
  } else {
    fails.push(`${href}: guide links must point at /blog/<slug> or /pest-library/<slug>`);
  }
}

for (const m of guides.matchAll(/^\s{2}'?([a-z-]+)'?: \{$/gm)) {
  if (!existsSync(`app/services/${m[1]}/page.tsx`)) fails.push(`service '${m[1]}': no app/services/${m[1]}/page.tsx`);
}

if (checked < 10) fails.push(`only ${checked} links parsed from data/service-guides.ts — the parser is broken, not the data`);

if (fails.length) {
  console.log(`FAIL: ${fails.length} problem(s) in data/service-guides.ts`);
  for (const f of fails) console.log("  - " + f);
  process.exit(1);
}
console.log(`service-guides: PASS — ${checked} links, all resolve to live posts or pest-library entries`);
