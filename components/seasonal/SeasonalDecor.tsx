/**
 * Seasonal decorations (added 2026-12-10). Empty, aria-hidden spans only: the
 * artwork itself is SVG embedded once in app/seasonal.css (drawn in
 * scripts/seasonal/gen-seasonal-css.mjs), so pages carry a few bytes of markup
 * instead of repeating the art. Every span is hidden unless <html data-season>
 * names its season (set before paint by the inline script from lib/season.ts),
 * is absolutely positioned inside a box that already exists, and has
 * pointer-events:none — so it never moves layout, takes a tap, or reaches a
 * screen reader.
 */

/** Hanging lights (Christmas) / gold star garland (New Year) under the sitewide header. */
export function SeasonHeaderDecor() {
  return (
    <>
      <span className="ec-season ec-xmas ec-lights" aria-hidden="true" />
      <span className="ec-season ec-ny ec-garland" aria-hidden="true" />
    </>
  );
}

/** Evergreen boughs / gold stars at the ends of the trust banner (wide screens only). */
export function SeasonBannerDecor() {
  return (
    <>
      <span className="ec-season ec-xmas ec-art ec-art-bough ec-banner-art ec-banner-left" aria-hidden="true" />
      <span className="ec-season ec-xmas ec-art ec-art-bough ec-banner-art ec-banner-right" aria-hidden="true" />
      <span className="ec-season ec-ny ec-art ec-art-stars ec-banner-art ec-banner-left" aria-hidden="true" />
      <span className="ec-season ec-ny ec-art ec-art-stars ec-banner-art ec-banner-right" aria-hidden="true" />
    </>
  );
}

/** Frame, falling snow, a passing Santa sleigh, corner boughs and bow (Christmas) / gold frame and stars (New Year) over the homepage photo. */
export function SeasonHeroFrame() {
  return (
    <>
      <span className="ec-season ec-xmas ec-hero-frame" aria-hidden="true">
        <span className="ec-snow" />
        <span className="ec-santa" />
        <span className="ec-art ec-art-bough ec-hero-corner ec-hero-corner-left" />
        <span className="ec-art ec-art-bough ec-hero-corner ec-hero-corner-right" />
        <span className="ec-art ec-art-bow ec-hero-bow" />
      </span>
      <span className="ec-season ec-ny ec-hero-frame" aria-hidden="true">
        <span className="ec-art ec-art-stars ec-hero-corner ec-hero-corner-left" />
        <span className="ec-art ec-art-stars ec-hero-corner ec-hero-corner-right" />
      </span>
    </>
  );
}
