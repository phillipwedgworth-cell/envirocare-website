import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const A = 'http://localhost:3001', B = 'http://localhost:3002';
const P = (k, v) => console.log(`RES ${k} ${JSON.stringify(v)}`);
const guard = async (k, f) => { try { await f(); } catch (e) { P(`ERROR.${k}`, String(e.stack || e).slice(0, 600)); } };
const strip = h => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<!--.*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const mainOf = h => (h.match(/<main[\s\S]*<\/main>/) || [''])[0];
const links = h => [...h.matchAll(/<a\b[^>]*\shref="([^"]+)"[^>]*>/g)].map(m => m[1].replace(/&amp;/g, '&'));
const get = async (base, p) => { const r = await fetch(base + p, { redirect: 'manual' }); return { s: r.status, loc: r.headers.get('location'), xr: r.headers.get('x-robots-tag'), h: await r.text() }; };

// 1. Raw HTML: head, structured data, text facts
const raw = {}; for (const [k, b] of [['A', A], ['B', B]]) raw[k] = await get(b, '/');
const head = h => ({ title: h.match(/<title>(.*?)<\/title>/)?.[1], desc: h.match(/name="description" content="(.*?)"/)?.[1], canon: h.match(/rel="canonical" href="(.*?)"/)?.[1], robots: h.match(/name="robots" content="(.*?)"/)?.[1], gbot: h.match(/name="googlebot" content="(.*?)"/)?.[1], og: [...h.matchAll(/<meta property="og:[^>]+>/g)].map(m => m[0]).join('') });
const ld = h => [...h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
await guard('head', async () => {
  P('status', { A: raw.A.s, B: raw.B.s, xrA: raw.A.xr, xrB: raw.B.xr });
  P('headSame', JSON.stringify(head(raw.A.h)) === JSON.stringify(head(raw.B.h))); P('head', { ...head(raw.B.h), og: undefined });
  const la = ld(raw.A.h), lb = ld(raw.B.h); P('ldSame', JSON.stringify(la) === JSON.stringify(lb)); P('ldIds', lb.map(x => [x['@type'], x['@id']]));
  const digits = strip(raw.B.h).replace(/\D/g, ' '), text = strip(raw.B.h);
  P('ldVsVisible', lb.filter(x => x.address).map(x => { const a = x.address, t = x.telephone.replace('+1-', ''), [x1, x2, x3] = t.split('-'); return { id: x['@id'], street: text.includes(a.streetAddress), city: text.includes(`${a.addressLocality}, ${a.addressRegion} ${a.postalCode}`), phone: text.includes(`(${x1}) ${x2}-${x3}`), url: raw.B.h.includes(`href="${new URL(x.url).pathname}"`) }; }));
  const sp = lb.find(x => x.cssSelector); P('speakable', sp?.cssSelector);
  P('mainTextA', strip(mainOf(raw.A.h))); P('mainTextB', strip(mainOf(raw.B.h)));
  P('htmlKB', { A: raw.A.h.length / 1024, B: raw.B.h.length / 1024 });
  P('h', { A: [...raw.A.h.matchAll(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/g)].map(m => m[1] + ' ' + strip(m[2])), B: [...raw.B.h.matchAll(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/g)].map(m => m[1] + ' ' + strip(m[2])) });
});
await guard('robots', async () => { for (const f of ['/robots.txt', '/sitemap.xml', '/llms.txt']) { const a = await get(A, f), b = await get(B, f); const la = a.h.split('\n'), lb = b.h.split('\n'); const locs = h => [...h.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]); P(`file ${f}`, { a: a.s, b: b.s, same: a.h === b.h, diff: lb.filter((x, i) => x !== la[i]).slice(0, 6), urls: locs(b.h).length, sameUrls: JSON.stringify(locs(a.h)) === JSON.stringify(locs(b.h)) }); } });

// 2. Links: homepage body diff and crawl
await guard('links', async () => {
  const la = links(mainOf(raw.A.h)), lb = links(mainOf(raw.B.h)), sa = new Set(la), sb = new Set(lb);
  P('bodyLinks', { A: la.length, B: lb.length, uniqueA: sa.size, uniqueB: sb.size, lost: [...sa].filter(x => !sb.has(x)), added: [...sb].filter(x => !sa.has(x)) });
  P('chromeSame', JSON.stringify(links(raw.A.h.replace(mainOf(raw.A.h), ''))) === JSON.stringify(links(raw.B.h.replace(mainOf(raw.B.h), ''))));
});
const targets = [...readFileSync('../B/data/local-service-links.ts', 'utf8').matchAll(/href: '([^']+)'/g)].map(m => m[1]);
const crawl = async (base, bodyOnly) => {
  const depth = new Map([['/', 0]]), from = {}, status = {}; let q = ['/'];
  while (q.length) {
    const next = []; let i = 0;
    await Promise.all(Array.from({ length: 12 }, async () => { while (i < q.length) { const p = q[i++]; const r = await get(base, p); status[p] = r.s; if (r.s >= 300) { status[p] = `${r.s} ${r.loc || ''}`; continue; }
      if (!/^\s*<!DOCTYPE/i.test(r.h)) continue; const src = bodyOnly ? mainOf(r.h) || r.h.replace(/<header[\s\S]*?<\/header>|<footer[\s\S]*?<\/footer>/g, '') : r.h;
      for (const l of links(src)) { let u; try { u = new URL(l, 'https://www.envirocarellc.com' + p); } catch { continue; } if (!/(^|\.)envirocarellc\.com$/.test(u.hostname) || !/^https?:$/.test(u.protocol)) continue; const t = u.pathname.replace(/(.)\/$/, '$1'); if (/^\/(api|approve|command-center)/.test(t) || /\.(jpg|png|webp|pdf|svg)$/.test(t)) continue; if (!depth.has(t)) { depth.set(t, depth.get(p) + 1); from[t] = p; next.push(t); } } } }));
    q = next;
  } return { depth, from, status };
};
await guard('crawl', async () => {
  const [ba, bb, fa, fb] = [await crawl(A, true), await crawl(B, true), await crawl(A, false), await crawl(B, false)];
  for (const [n, a, b] of [['body', ba, bb], ['all', fa, fb]]) {
    P(`crawl.${n}`, { pagesA: a.depth.size, pagesB: b.depth.size, lost: [...a.depth.keys()].filter(x => !b.depth.has(x)), gained: [...b.depth.keys()].filter(x => !a.depth.has(x)), deeper: [...b.depth].filter(([k, d]) => a.depth.has(k) && d > a.depth.get(k)).map(([k, d]) => [k, a.depth.get(k), d]), shallower: [...b.depth].filter(([k, d]) => a.depth.has(k) && d < a.depth.get(k)).map(([k, d]) => [k, a.depth.get(k), d]), non200A: Object.entries(a.status).filter(([, s]) => s !== 200), non200B: Object.entries(b.status).filter(([, s]) => s !== 200) });
  }
  P('targets', [...new Set([...targets, '/birmingham', '/huntsville', '/alabaster', '/alexander-city', '/madison', '/decatur', '/vestavia-hills', '/hoover', '/service-areas', '/services/commercial'])].map(t => ({ to: t, from: bb.from[t] ?? '(home)', status: bb.status[t], bodyA: ba.depth.get(t), bodyB: bb.depth.get(t) })));
  const sm = [...(await get(B, '/sitemap.xml')).h.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname.replace(/(.)\/$/, '$1'));
  P('sitemapNotReachedByAnyLink', { A: sm.filter(x => !fa.depth.has(x)), B: sm.filter(x => !fb.depth.has(x)) });
});

// 3. Browser
const browser = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] });
const open = async (base, w, h = 900, extra = {}) => { const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 600, hasTouch: w < 600, ...extra }); await c.route(u => !/^(localhost|www\.envirocarellc\.com)$/.test(u.hostname) , r => r.abort()); const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push('page: ' + e.message.slice(0, 200))); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && p.errs.push(m.text().slice(0, 200))); return p; };
const settle = async p => { await p.evaluate(async () => { await document.fonts.ready; for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); }))); }); await p.waitForTimeout(300); };
const shots = [];
for (const w of [375, 768, 1440]) for (const [k, b] of [['before', A], ['after', B]]) await guard(`layout.${w}.${k}`, async () => {
  const p = await open(b, w, w === 375 ? 812 : 900); await p.goto(b + '/', { waitUntil: 'networkidle' }); await settle(p);
  P(`layout.${w}.${k}`, await p.evaluate(() => { const d = document.documentElement, vis = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0 && r.height > 0; };
    const m = document.querySelector('main'), ids = [...document.querySelectorAll('[id]')].map(e => e.id), foc = [...m.querySelectorAll('a[href],button,input,summary')];
    const small = [...m.querySelectorAll('a,button')].filter(vis).map(e => [e.textContent.trim().slice(0, 30), Math.round(e.getBoundingClientRect().height)]).filter(x => x[1] < 24);
    const sizes = {}; for (const e of m.querySelectorAll('p,li,span,address,a,blockquote')) if (vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) { const f = getComputedStyle(e).fontSize; sizes[f] = (sizes[f] || 0) + 1; }
    return { pageHeight: d.scrollHeight, mainHeight: Math.round(m.getBoundingClientRect().height), sections: [...m.children].map(e => [e.id || e.getAttribute('aria-labelledby') || e.tagName, Math.round(e.getBoundingClientRect().height)]), overflowX: d.scrollWidth - d.clientWidth, dupIds: ids.filter((x, i) => ids.indexOf(x) !== i), focusables: foc.length, hiddenFocusables: foc.filter(e => !vis(e) && !e.closest('details:not([open])')).length, inDetails: m.querySelectorAll('details').length, small, sizes, imgs: [...m.querySelectorAll('img')].map(i => [decodeURIComponent(i.currentSrc).replace(/.*url=/, ''), i.loading, i.getAttribute('width'), i.getAttribute('height'), i.fetchPriority, i.naturalWidth, i.alt]), season: d.dataset.season ?? null }; }));
  P(`errs.${w}.${k}`, p.errs);
  shots.push([`${k}-${w}`, await p.screenshot({ fullPage: true, type: 'jpeg', quality: w === 1440 ? 45 : 50 })]); await p.context().close();
});
await guard('season', async () => { for (const [n, t] of [['Dec 26 23:30 CT', '2026-12-27T05:30:00Z'], ['Jan 5 23:30 CT', '2027-01-06T05:30:00Z'], ['Jan 6 00:30 CT', '2027-01-06T06:30:00Z']]) { const p = await open(B, 375, 812); await p.clock.setFixedTime(new Date(t)); await p.goto(B + '/'); await p.waitForTimeout(800); P(`season ${n}`, await p.evaluate(() => ({ season: document.documentElement.dataset.season ?? null, caption: [...document.querySelectorAll('.ec-cap')].filter(e => e.offsetHeight).map(e => e.textContent), hero: Math.round(document.querySelector('main > section').getBoundingClientRect().height) }))); await p.context().close(); } });
await guard('toggle', async () => { for (const w of [375, 1440]) { const p = await open(B, w); await p.goto(B + '/', { waitUntil: 'networkidle' }); const cards = () => p.$$eval('#services-pricing article', a => a.map(e => e.innerText.split('\n').filter(Boolean).slice(0, 4).join(' | '))); const pr = () => p.$$eval('#services-pricing button', b => b.map(x => [x.innerText, x.getAttribute('aria-pressed')])); const o = { default: [await pr(), await cards()] }; await p.getByRole('button', { name: 'Monthly ACH' }).focus(); await p.keyboard.press('Space'); o.afterSpaceOnMonthly = [await pr(), await cards()]; await p.getByRole('button', { name: 'Per Service' }).click(); o.back = [await pr(), (await cards())[0]]; P(`toggle.${w}`, o); await p.context().close(); } });
await guard('quote', async () => { const p = await open(B, 375, 812); await p.goto(B + '/', { waitUntil: 'networkidle' }); const hrefs = await p.$$eval('main a[href^="/quote"]', a => a.map(e => [e.innerText.trim(), e.getAttribute('href')])); P('quoteLinks', hrefs); for (const [t, h] of hrefs.filter(x => x[1].includes('?'))) { await p.goto(B + '/', { waitUntil: 'networkidle' }); await p.locator(`main a[href="${h}"]`).first().click(); await p.waitForURL('**/quote?*'); await p.waitForTimeout(900); P(`quoteRoute ${h}`, { url: p.url().replace(B, ''), ticked: await p.$$eval('button[aria-pressed="true"]', b => b.map(x => x.innerText)), canon: await p.$eval('link[rel=canonical]', l => l.href) }); } });
await guard('zip', async () => { for (const w of [375, 1440]) { const p = await open(B, w); await p.goto(B + '/', { waitUntil: 'networkidle' }); const r = {}; for (const z of ['35205', '35007', '35806', '35010', '35242', '35244', '123', '', '90210', '30301']) { const i = p.locator('main input[name=zip]'); await i.fill(z); await i.press('Enter'); await p.waitForTimeout(120); r[z || '(empty)'] = [await p.locator('main [aria-live=polite]').innerText(), await p.locator('main [aria-live=polite] a').evaluateAll(a => a.map(e => e.getAttribute('href')).join()), await i.evaluate(e => [document.activeElement === e, e.getAttribute('aria-invalid')])]; } P(`zip.${w}`, r); P('zipLabels', await p.$$eval('main form label', l => l.map(e => e.innerText))); await p.context().close(); } });
await guard('keyboard', async () => { const p = await open(B, 1440); await p.goto(B + '/', { waitUntil: 'networkidle' }); await p.evaluate(() => { const h = document.querySelector('main h1'); h.tabIndex = -1; h.focus(); }); const seq = []; for (let i = 0; i < 62; i++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e), r = e.getBoundingClientRect(); if (!e.closest('main')) return null; return [(e.getAttribute('aria-label') || e.innerText || e.name || '').trim().replace(/\s+/g, ' ').slice(0, 40), s.outlineStyle !== 'none' || s.boxShadow !== 'none' ? 1 : 0, r.width > 0 && r.bottom > 0 && r.top < innerHeight ? 1 : 0]; })); if (seq.at(-1) === null) break; } P('keyboard', { n: seq.length, noOutline: seq.filter(x => x && !x[1]), offscreen: seq.filter(x => x && !x[2]), order: seq.map(x => x?.[0]) }); });
await guard('phones', async () => { for (const [k, b] of [['A', A], ['B', B]]) { const p = await open(b, 1440); await p.goto(b + '/'); P(`tel.${k}`, await p.$$eval('main a[href^="tel:"]', a => a.map(e => [e.innerText.trim(), e.getAttribute('href')]))); P(`paybill.${k}`, await p.$$eval('a[href="/pay"]', a => a.length)); await p.context().close(); } const pay = await get(B, '/pay'), payA = await get(A, '/pay'); P('pay', { A: [payA.s, payA.loc], B: [pay.s, pay.loc] }); });
await browser.close();
// Production-host mode: the tracking code only runs on envirocarellc.com, so map that name to
// the local build. Every outside request is still blocked, so nothing reaches real analytics.
for (const [k, port] of [['A', 3001], ['B', 3002]]) await guard(`track.${k}`, async () => { const br = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox', `--host-resolver-rules=MAP www.envirocarellc.com 127.0.0.1`, '--disable-features=HttpsUpgrades,HttpsFirstBalancedModeAutoEnable'] }); for (const w of [375, 1440]) { const c = await br.newContext({ viewport: { width: w, height: 812 } }); const seen = new Set(); await c.route(u => u.hostname !== 'www.envirocarellc.com', r => { seen.add(new URL(r.request().url()).hostname); return r.abort(); }); const p = await c.newPage(); await p.goto(`http://www.envirocarellc.com:${port}/`); await p.mouse.move(50, 300); await p.mouse.wheel(0, 200); await p.waitForTimeout(6000); await p.evaluate(() => document.addEventListener('click', e => e.preventDefault(), true)); const n = await p.locator('main a[href^="tel:"]').count(); for (let i = 0; i < n; i++) await p.locator('main a[href^="tel:"]').nth(i).evaluate(e => e.click()); await p.evaluate(() => document.querySelectorAll('[class*=mab-quote],[class*=mab-call],[class*=mab-pay]').forEach(e => e.click())); P(`track.${k}.${w}`, { host: await p.evaluate(() => location.host), telLinks: n, events: await p.evaluate(() => (window.dataLayer || []).map(a => [...a].slice(0, 2).join(':') + (a[2]?.event_label ? '=' + a[2].event_label : ''))), blocked: [...seen] }); await c.close(); } await br.close(); });
for (const [n, b] of shots) { const s = b.toString('base64'); const c = 60000; for (let i = 0; i * c < s.length; i++) console.log(`IMG ${n} ${i} ${s.slice(i * c, (i + 1) * c)}`); }
