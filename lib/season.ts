/**
 * lib/season.ts — the seasonal-decoration calendar (added 2026-12-10).
 *
 * WHAT IT DOES
 * Decides which holiday look, if any, the site wears on a given day, by the
 * calendar date in America/Chicago. A tiny inline script in <head> (built from
 * this file by `seasonScript()`) sets <html data-season="…"> before first paint,
 * and loads public/seasonal.css, which shows the matching decorations. Out of
 * season that stylesheet is never requested. Nothing else changes:
 * the HTML, headings, metadata, links and the quote flow are identical in and
 * out of season.
 *
 * WHY CLIENT-SIDE
 * Every page is statically generated. Deciding the season at build time would
 * leave Christmas lights up until somebody happens to deploy, and making the
 * whole site dynamic for a decoration would cost speed. The script runs on
 * every page view, so the switch happens at local midnight with no deploy and
 * no cron, and a stale cached page still shows the right season.
 *
 * WITHOUT JAVASCRIPT the attribute is never set, so the visitor sees the
 * standard site. Decorations never take up space of their own (they are
 * overlays inside boxes that already exist), so switching them on or off moves
 * nothing on the page.
 *
 * CALENDAR (repeats every year, Central Time, inclusive):
 *   christmas  Dec 10 – Dec 26
 *   newyear    Dec 27 – Jan 5
 *   (none)     Jan 6 onward — the standard site
 *
 * OVERRIDES
 *   NEXT_PUBLIC_SEASON_THEME  build-time switch: "auto" (default) | "off" |
 *                             "christmas" | "newyear"
 *   ?season=christmas|newyear|off   one page view only — for previews and
 *                             screenshots. Not stored anywhere.
 */

export type Season = 'christmas' | 'newyear';

/** Month/day ranges, inclusive. A range whose `to` is earlier than `from` wraps the new year. */
export const SEASON_CALENDAR: readonly { season: Season; from: [number, number]; to: [number, number] }[] = [
  { season: 'christmas', from: [12, 10], to: [12, 26] },
  { season: 'newyear', from: [12, 27], to: [1, 5] },
];

export const SEASON_TIME_ZONE = 'America/Chicago';

/** Calendar month and day of `date` in Central Time (DST-correct via Intl). */
export function centralMonthDay(date: Date): [number, number] {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: SEASON_TIME_ZONE, month: 'numeric', day: 'numeric' }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return [get('month'), get('day')];
}

/** The season in effect on `date`, or null for the standard site. */
export function seasonFor(date: Date): Season | null {
  const [m, d] = centralMonthDay(date);
  const md = m * 100 + d;
  for (const r of SEASON_CALENDAR) {
    const from = r.from[0] * 100 + r.from[1];
    const to = r.to[0] * 100 + r.to[1];
    if (from <= to ? md >= from && md <= to : md >= from || md <= to) return r.season;
  }
  return null;
}

/** The build-time override, normalised. Anything unrecognised means "auto". */
export function seasonMode(raw: string | undefined): 'auto' | 'off' | Season {
  const v = (raw ?? '').trim().toLowerCase();
  return v === 'off' || v === 'christmas' || v === 'newyear' ? v : 'auto';
}

/**
 * The inline <head> script. It repeats seasonFor() in plain ES5 so it can run
 * before anything else loads; scripts/test-season.mjs runs it against
 * seasonFor() for every day of the year so the two cannot drift apart.
 */
export function seasonScript(mode: 'auto' | 'off' | Season = 'auto', cssHref = ''): string {
  const cal = JSON.stringify(SEASON_CALENDAR.map((r) => [r.season, r.from[0] * 100 + r.from[1], r.to[0] * 100 + r.to[1]]));
  return `(function(){try{var q=/[?&]season=(christmas|newyear|off)\\b/.exec(location.search),m=q?q[1]:${JSON.stringify(mode)},s=null;` +
    `if(m==='christmas'||m==='newyear')s=m;else if(m!=='off'){var p=new Intl.DateTimeFormat('en-US',{timeZone:${JSON.stringify(SEASON_TIME_ZONE)},month:'numeric',day:'numeric'}).formatToParts(new Date()),mo=0,da=0;` +
    `for(var i=0;i<p.length;i++){if(p[i].type==='month')mo=+p[i].value;if(p[i].type==='day')da=+p[i].value;}var md=mo*100+da,c=${cal};` +
    `for(var j=0;j<c.length;j++){var f=c[j][1],t=c[j][2];if(f<=t?(md>=f&&md<=t):(md>=f||md<=t)){s=c[j][0];break;}}}` +
    `if(s){document.documentElement.setAttribute('data-season',s);var h=${JSON.stringify(cssHref)};` +
    // In season only: add the decorations stylesheet, render-blocking so the
    // page never paints half-decorated. Out of season nothing is downloaded.
    `if(h){var l=document.createElement('link');l.rel='stylesheet';l.href=h;l.setAttribute('blocking','render');document.head.appendChild(l);}}}catch(e){}})();`;
}
