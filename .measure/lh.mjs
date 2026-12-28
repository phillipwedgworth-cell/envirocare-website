import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const [form, path] = process.argv.slice(2);
const N = 5, med = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const run = (port, tag) => {
  const args = ['lighthouse', `http://localhost:${port}${path}`, '--quiet', '--output=json', `--output-path=${tag}.json`, '--only-categories=performance', '--chrome-flags=--headless=new --no-sandbox'];
  if (form === 'desktop') args.push('--preset=desktop');
  execFileSync('npx', args, { stdio: ['ignore', 'ignore', 'inherit'] });
  const r = JSON.parse(readFileSync(`${tag}.json`)); const a = r.audits;
  return { v: r.lighthouseVersion, err: r.runtimeError?.code ?? null, url: r.finalDisplayedUrl, score: Math.round(r.categories.performance.score * 100), fcp: a['first-contentful-paint'].numericValue, lcp: a['largest-contentful-paint'].numericValue, cls: a['cumulative-layout-shift'].numericValue, tbt: a['total-blocking-time'].numericValue, si: a['speed-index'].numericValue, kb: a['total-byte-weight'].numericValue / 1024, dom: a['dom-size-insight']?.details?.debugData?.totalElements ?? a['dom-size']?.numericValue, throttling: r.configSettings.throttling };
};
run(3001, 'warmA'); run(3002, 'warmB');
const out = { A: [], B: [] };
for (let i = 0; i < N; i++) for (const [k, p] of i % 2 ? [['B', 3002], ['A', 3001]] : [['A', 3001], ['B', 3002]]) out[k].push(run(p, `${k}${i}`));
for (const k of ['A', 'B']) { console.log(`LHRUNS ${form} ${path} ${k} ${JSON.stringify(out[k].map(({ v, throttling, url, ...r }) => r))}`); }
const m = k => Object.fromEntries(['score', 'fcp', 'lcp', 'cls', 'tbt', 'si', 'kb', 'dom'].map(f => [f, +med(out[k].map(r => r[f])).toFixed(3)]));
console.log(`LHMED ${JSON.stringify({ form, path, n: N, v: out.A[0].v, throttling: out.A[0].throttling, url: out.B[0].url, control: m('A'), candidate: m('B') })}`);
