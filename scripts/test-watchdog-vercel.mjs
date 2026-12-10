// Guard for agents/watchdog.mjs summarizeDeploys(): production vs preview, and
// superseded failures. Regression case is the Dec 9-10 2026 false alarm: a failed
// PR preview build stayed "Vercel deploy ERROR" after production was READY, and
// the 24h count was the API page size (20), not the real number of deploys.
import assert from 'node:assert/strict';
import { summarizeDeploys, pickRuntimeDeploy, mergeDeploys } from '../agents/watchdog.mjs';

const NOW = Date.parse('2026-12-10T10:00:00Z');
const h = (n) => NOW - n * 3.6e6;
const d = (o) => ({ uid: o.uid, url: `${o.uid}.vercel.app`, created: o.t, state: o.state, target: o.prod ? 'production' : null, meta: { githubCommitRef: o.branch ?? 'main' } });

// 1. Failed preview later replaced on the same branch, production READY → no open errors.
let s = summarizeDeploys([
  d({ uid: 'p1', t: h(1), state: 'READY', prod: true }),
  d({ uid: 'v2', t: h(2), state: 'READY', branch: 'review/x' }),
  d({ uid: 'v1', t: h(5), state: 'ERROR', branch: 'review/x' }),
], NOW);
assert.equal(s.openProdError, null);
assert.deepEqual(s.openPreviewErrors, []);
assert.equal(s.supersededErrors24, 1);
assert.equal(s.prod24, 1); assert.equal(s.preview24, 2); assert.equal(s.latestProdState, 'ready');

// 2. Newest production deploy failed → open production error (real alert kept).
s = summarizeDeploys([
  d({ uid: 'p2', t: h(1), state: 'ERROR', prod: true }),
  d({ uid: 'p1', t: h(3), state: 'READY', prod: true }),
], NOW);
assert.equal(s.openProdError?.uid, 'p2');

// 3. Older production failure replaced by a READY one → not open.
s = summarizeDeploys([
  d({ uid: 'p2', t: h(1), state: 'READY', prod: true }),
  d({ uid: 'p1', t: h(3), state: 'ERROR', prod: true }),
], NOW);
assert.equal(s.openProdError, null);
assert.equal(s.supersededErrors24, 1);

// 4. Preview still failing on its branch → reported as a preview error, never production.
s = summarizeDeploys([
  d({ uid: 'p1', t: h(1), state: 'READY', prod: true }),
  d({ uid: 'v1', t: h(2), state: 'ERROR', branch: 'review/y' }),
], NOW);
assert.equal(s.openProdError, null);
assert.deepEqual(s.openPreviewErrors.map((e) => e.branch), ['review/y']);

// 5. Counts only cover 24h; older deploys still decide production state.
s = summarizeDeploys([
  d({ uid: 'p0', t: h(30), state: 'READY', prod: true }),
  d({ uid: 'v1', t: h(2), state: 'READY', branch: 'b' }),
], NOW);
assert.equal(s.total24, 1); assert.equal(s.prod24, 0); assert.equal(s.latestProdState, 'ready');

// 6. A failed production build inside 24h must not hide the older READY deploy that
//    is serving the site (Vercel Agent review on PR #393): the runtime check needs it.
{
  const window24 = [d({ uid: 'p2', t: h(2), state: 'ERROR', prod: true })];
  assert.equal(pickRuntimeDeploy(window24), null, 'no READY production in the 24h window → fallback must fetch');
  const lane = mergeDeploys(window24, [
    d({ uid: 'p2', t: h(2), state: 'ERROR', prod: true }),
    d({ uid: 'p1', t: h(40), state: 'READY', prod: true }),
    d({ uid: 'p0', t: h(60), state: 'READY', prod: true }),
  ]);
  assert.equal(lane.length, 3, 'the fallback page overlapping the window is not double-counted');
  assert.equal(pickRuntimeDeploy(lane).uid, 'p1', 'newest READY production deploy');
  const s6 = summarizeDeploys(lane, NOW);
  assert.equal(s6.prod24, 1);
  assert.equal(s6.openProdError?.uid, 'p2', 'the failed production build is still the open alarm');
}

console.log('watchdog-vercel: PASS — production/preview split, superseded failures, 24h counts, runtime picks newest READY production');
