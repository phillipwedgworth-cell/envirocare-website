// Builds public/seasonal.css from scripts/seasonal/seasonal.template.css, and
// lib/seasonal-css-version.ts (a content hash, so a changed file is never served stale).
//
// public/seasonal.css is fetched ONLY in season: the inline <head> script from
// lib/season.ts adds it as a render-blocking stylesheet when a season is active,
// so visitors the rest of the year download none of this artwork. The few rules
// that must apply year-round (hide decorations, show the standard caption) live
// in app/seasonal-base.css.
//
// All seasonal artwork (light strings, star garland, evergreen bough, bow,
// star clusters) is original vector art drawn here as SVG and embedded in the
// stylesheet as data URIs. Keeping it in the CSS means it is downloaded once
// and cached, instead of being repeated in every page's HTML.
//
// Run after editing the art or the template:
//   node scripts/seasonal/gen-seasonal-css.mjs
// test:season fails if public/seasonal.css is out of date with this script.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
// Minimal escaping (only what a quoted CSS url() and a data URI need), which
// keeps the embedded SVG about half the size of encodeURIComponent output.
const uri = (svg) =>
  `url("data:image/svg+xml,${svg.replace(/\s+/g, " ").trim().replace(/[%#<>{}"\\]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())}")`;
const svgOpen = (w, h) => `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>`;

// ── Light string tile (Christmas) ────────────────────────────────────────────
const W = 240, troughs = [30, 90, 150, 210];
const colors = ["#F5B529", "#D23B45", "#2FA35A", "#FFE3A0"];
const tilts = [-8, 6, -4, 9];
const wire = `<path d='M0 3 ${troughs.map((x) => `Q${x} 19 ${x + 30} 3`).join(" ")}' fill='none' stroke='#1F3B28' stroke-width='1.7' stroke-linecap='round'/>`;
const bulb = (x, c, tilt) =>
  `<g transform='translate(${x} 10.5) rotate(${tilt}) scale(1.22)'><rect x='-2.6' y='0' width='5.2' height='4.6' rx='1' fill='#173022'/>` +
  `<path d='M0 4.2c3.6 0 4.6 4.2 4 7.4-.6 3-2.4 5.4-4 5.4s-3.4-2.4-4-5.4c-.6-3.2.4-7.4 4-7.4z' fill='${c}'/>` +
  `<ellipse cx='-1.4' cy='8.6' rx='1' ry='2' fill='#fff' opacity='.55'/></g>`;
const lights = `${svgOpen(W, 36)}${wire}${troughs.map((x, i) => bulb(x, colors[i], tilts[i])).join("")}</svg>`;
const blur = (sd) => `<defs><filter id='b' x='-1' y='-1' width='3' height='3'><feGaussianBlur stdDeviation='${sd}'/></filter></defs>`;
const glow = (idx) =>
  `${svgOpen(W, 36)}${blur(3.2)}${idx.map((i) => `<circle cx='${troughs[i] + (tilts[i] > 0 ? -1 : 1)}' cy='26' r='8.5' fill='${colors[i]}' filter='url(#b)'/>`).join("")}</svg>`;

// ── Star garland tile (New Year) ─────────────────────────────────────────────
const STAR = "M0-10 2.9-4 9.5-3.1 4.7 1.5 5.9 8.1 0 5-5.9 8.1-4.7 1.5-9.5-3.1-2.9-4Z";
const star = (x, y, s, c) =>
  `<path transform='translate(${x} ${y}) scale(${s})' d='${STAR}' fill='${c}' stroke='#9C7420' stroke-width='${(0.9 / s).toFixed(2)}'/>`;
const garland =
  `${svgOpen(W, 36)}<path d='M0 3 ${troughs.map((x) => `Q${x} 17 ${x + 30} 3`).join(" ")}' fill='none' stroke='#C9A24A' stroke-width='1.5'/>` +
  troughs.map((x, i) => `<path d='M${x} 10v${i % 2 ? 6 : 10}' stroke='#C9A24A' stroke-width='1'/>`).join("") +
  troughs.map((x, i) => star(x, i % 2 ? 21 : 25, i % 2 ? 0.62 : 0.82, i % 2 ? "#FFE08A" : "#F5B529")).join("") +
  [12, 48, 72, 108, 132, 168, 192, 228].map((x, i) => `<circle cx='${x}' cy='${6 + (i % 2 ? 2.5 : 2)}' r='${i % 2 ? 1.8 : 2.3}' fill='${i % 3 ? "#F5B529" : "#FFF3C4"}'/>`).join("") +
  `</svg>`;
const gglow = (idx) =>
  `${svgOpen(W, 36)}${blur(3.4)}${idx.map((i) => `<circle cx='${troughs[i]}' cy='${i % 2 ? 21 : 25}' r='8' fill='#FFD25A' filter='url(#b)'/>`).join("")}</svg>`;

// ── Evergreen bough (drawn for the top-left corner; CSS mirrors it) ─────────
function bough() {
  const main = [[8, 7], [22, 12], [36, 17], [50, 22], [64, 26], [78, 30], [92, 34], [106, 38], [120, 41], [134, 44], [148, 47], [162, 49], [176, 51]];
  const twigs = [[60, 36], [66, 48], [70, 60], [120, 52], [124, 63]];
  const all = [...main.map((p, i) => [p, i, 1]), ...twigs.map((p, i) => [p, i + 3, 0.75])];
  const fan = (x, y, i, len, count, spin) => {
    let d = "";
    for (let k = 0; k < count; k++) {
      const a = ((-150 + (300 * k) / (count - 1) + spin + (i % 3) * 7) * Math.PI) / 180;
      const l = len * (k % 3 === 0 ? 1 : k % 3 === 1 ? 0.78 : 0.9);
      d += `M${x} ${y}l${Math.round(Math.cos(a) * l)} ${Math.round(Math.sin(a) * l + 2)}`;
    }
    return d;
  };
  const layer = (len, count, spin, dx = 0, dy = 0) =>
    all.map(([[x, y], i, s]) => fan(x + dx, y + dy, i, len * s * (1 - i * 0.012), count, spin)).join("");
  const cone = (t, fill, lines) => `<g transform='${t}'><ellipse rx='6.5' ry='11.5' fill='${fill}'/><path d='${lines}' stroke='#4E331B' stroke-width='1.4'/></g>`;
  return `${svgOpen(200, 92)}` +
    `<path d='M-2 4C40 18 96 36 196 52' fill='none' stroke='#5E3F1F' stroke-width='4' stroke-linecap='round'/>` +
    `<path d='M58 25C64 38 68 50 71 64M118 41C122 52 124 60 125 68' fill='none' stroke='#5E3F1F' stroke-width='2.2' stroke-linecap='round'/>` +
    `<g fill='none' stroke-linecap='round'>` +
    `<path d='${layer(19, 15, 0, 0, 1)}' stroke='#123F25' stroke-width='2.4'/>` +
    `<path d='${layer(16, 13, 9, 2, 0)}' stroke='#1E6338' stroke-width='1.9'/>` +
    `<path d='${layer(12, 11, -7, 3, -1)}' stroke='#3B8F55' stroke-width='1.4'/>` +
    `<path d='${layer(7, 7, 15, 4, -2)}' stroke='#7FBF7F' stroke-width='1' opacity='.55'/></g>` +
    cone("translate(92 50) rotate(18)", "#7A5230", "M-5.5-6h11M-6.5 0h13M-5.5 6h11M-3.5 10.5h7") +
    cone("translate(164 60) rotate(-12) scale(.75)", "#86603A", "M-5.5-6h11M-6.5 0h13M-5.5 6h11") +
    `<g fill='#1B6B3A' stroke='#0F4425' stroke-width='.8'><path d='M44 36c-6-6-15-6-20-2 3 0 4 3 2 4 4 0 5 3 3 4 5 1 11-1 15-6z'/><path d='M48 36c3-8 11-12 17-11-2 2-1 4 1 5-3 1-3 4-1 5-4 3-12 4-17 1z'/></g>` +
    `<g fill='#C3242F'><circle cx='45' cy='37' r='4.8'/><circle cx='52.5' cy='40' r='4.4'/><circle cx='44' cy='44.5' r='4.2'/><circle cx='146' cy='57' r='4'/><circle cx='152.5' cy='54' r='3.6'/></g>` +
    `<g fill='#fff' opacity='.6'><circle cx='43.5' cy='35.5' r='1.4'/><circle cx='51.2' cy='38.6' r='1.2'/><circle cx='42.6' cy='43' r='1.1'/><circle cx='144.8' cy='55.6' r='1'/></g>` +
    `<path d='M71 64v8' stroke='#B8892E' stroke-width='1.2'/><rect x='67.5' y='70.5' width='7' height='4' rx='1' fill='#B8892E'/>` +
    `<circle cx='71' cy='82.5' r='9' fill='#E9B23A'/><path d='M62.4 81.5h17.2M63.5 85.5h15' stroke='#C48A1E' stroke-width='1.3'/><circle cx='68' cy='79' r='2.6' fill='#FFF3C4' opacity='.85'/>` +
    `<path d='M125 68v5' stroke='#8E6A2A' stroke-width='1'/><circle cx='125' cy='79' r='6.5' fill='#B71F2B'/><circle cx='123' cy='77' r='1.8' fill='#FFD0D3' opacity='.7'/>` +
    `</svg>`;
}

// ── Red bow with gold edge ───────────────────────────────────────────────────
const bow = `${svgOpen(80, 52)}` +
  `<path d='M40 18C30 4 8 2 6 14c-2 11 18 14 34 6M40 18C50 4 72 2 74 14c2 11-18 14-34 6' fill='#B71F2B' stroke='#E2B04A' stroke-width='1.6'/>` +
  `<path d='M36 22 24 48l9-4 5 7 2-27M44 22l12 26-9-4-5 7-2-27' fill='#9E1A25' stroke='#E2B04A' stroke-width='1.4'/>` +
  `<rect x='33' y='13' width='14' height='12' rx='4' fill='#C8303B' stroke='#E2B04A' stroke-width='1.6'/>` +
  `<path d='M14 10c6 0 14 4 18 8M66 10c-6 0-14 4-18 8' fill='none' stroke='#E25560' stroke-width='1.6' opacity='.7'/></svg>`;

// ── Gold star cluster with confetti (New Year corners) ───────────────────────
const stars = `${svgOpen(160, 92)}` +
  `<path d='M26 0v12M64 0v4M96 0v20M128 0v4' fill='none' stroke='#C9A24A' stroke-width='1.1' opacity='.75'/>` +
  [[26, 22, 1.5, "#F5B529"], [64, 14, 0.9, "#FFE08A"], [48, 46, 1.1, "#E3A21A"], [96, 30, 0.7, "#F5B529"], [128, 12, 0.55, "#FFE08A"], [16, 60, 0.6, "#FFE08A"], [82, 62, 0.5, "#F5B529"]]
    .map(([x, y, s, c]) => star(x, y, s, c)).join("") +
  [[110, 50, "#FFE08A"], [140, 34, "#F5B529"], [40, 76, "#E3A21A"], [150, 60, "#C9A24A"], [8, 36, "#F5B529"], [70, 82, "#FFE08A"]]
    .map(([x, y, c], i) => `<circle cx='${x}' cy='${y}' r='${i % 2 ? 2.2 : 3}' fill='${c}'/>`).join("") +
  `<path d='M118 70l4-8M134 80l7-3M30 88l5-6' stroke='#E3A21A' stroke-width='2.2' stroke-linecap='round'/></svg>`;

export const ART = {
  LIGHTS: uri(lights), GLOWA: uri(glow([0, 2])), GLOWB: uri(glow([1, 3])),
  GARLAND: uri(garland), GGLOWA: uri(gglow([0, 2])), GGLOWB: uri(gglow([1, 3])),
  BOUGH: uri(bough()), BOW: uri(bow), STARS: uri(stars),
};

export function buildCss() {
  let css = readFileSync(here("./seasonal.template.css"), "utf8");
  for (const [k, v] of Object.entries(ART)) css = css.replaceAll(`__${k}__`, v);
  if (/__[A-Z]+__/.test(css)) throw new Error("unfilled placeholder in seasonal.template.css");
  return "/* GENERATED by scripts/seasonal/gen-seasonal-css.mjs from seasonal.template.css — edit those, not this file. */\n" + css;
}

export const cssVersion = (css) => createHash("sha256").update(css).digest("hex").slice(0, 10);
export const versionModule = (css) =>
  `// GENERATED by scripts/seasonal/gen-seasonal-css.mjs — content hash of public/seasonal.css.\nexport const SEASONAL_CSS_VERSION = '${cssVersion(css)}';\n`;

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const css = buildCss();
  writeFileSync(here("../../public/seasonal.css"), css);
  writeFileSync(here("../../lib/seasonal-css-version.ts"), versionModule(css));
  console.log(`wrote public/seasonal.css (${css.length} bytes) and lib/seasonal-css-version.ts (${cssVersion(css)})`);
}
