import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as path from 'node:path';
import * as url from 'node:url';
import vm from 'node:vm';
import { COMPLIANCE_SYSTEM, userPrompt } from '../agents/lib/compliance.mjs';
import { assessEditorialDraft, scanEditorialCopy, selectNarratorQueries, sourcePrompt, sourcesFor, narratorWriteLimit } from '../agents/lib/editorial-quality.mjs';
import * as rotationLib from '../agents/lib/narrator-rotation.mjs';

const good = `<p class="lede">A useful pest inspection identifies the insect, records where activity occurs and looks for the conditions that keep bringing it back.</p><h2>What should you check first?</h2><p>Review food, water and entry points. <a href="https://www.epa.gov/safepestcontrol/dos-and-donts-pest-control">EPA prevention guidance</a>.</p>`;
const qualifiedRepair = 'Repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement.';
const blanketRepair = 'Every agreement includes <strong>$1,000,000</strong> in damage repair coverage.';
const badRepairDraft = `${good}<p>${blanketRepair} ${qualifiedRepair}</p>`;
assert.match(scanEditorialCopy(badRepairDraft).problems.join('\n'), /Every agreement includes \$1,000,000/);
assert.deepEqual(scanEditorialCopy(`<p>${qualifiedRepair}</p><p>Fire ant treatment has a $150 minimum. Request a free termite inspection. A closing WDO letter is a paid service.</p>`).problems, []);
assert.match(scanEditorialCopy('<p>Schedule a free <strong>WDO</strong> report.</p>').problems.join('\n'), /closing WDO reports are paid/);
assert.match(scanEditorialCopy('<p>Fire ant treatment is $150 for most yards.</p>').problems.join('\n'), /typical price/);
assert.match(scanEditorialCopy('<p>Ask about our 30-day guarantee.</p>').problems.join('\n'), /guarantee/);
assert.equal(assessEditorialDraft(good, { keyword: 'pest control' }).pass, true);
// 2026-12-18, run 50362958053: the writer prompt marked "No long-term contract when you pay
// per visit; ..." APPROVED while the gate bans it, so two paid drafts were thrown away.
// Wording the prompt hands the writer to copy (an indented, quoted block) must pass the gate.
const promptWording = [...COMPLIANCE_SYSTEM.matchAll(/^ {6,}"([^"]+)"/gm)].map(m => m[1].replace(/\s+/g, ' '));
assert.ok(promptWording.length >= 3, 'the prompt still hands the writer wording to copy');
for (const line of promptWording) assert.deepEqual(scanEditorialCopy(`<p>${line}</p>`).problems, [], `prompt wording must pass the gate: ${line}`);
// Dec 17 runs 50047513179 and 50131058734: three drafts lost to "same technician" lines the
// prompt never mentioned. The gate rejects the phrase even as a question or a denial.
for (const ask of [COMPLIANCE_SYSTEM, userPrompt('pest control', [])]) assert.match(ask, /same\s+technician/i, 'the writer is told not to write "same technician"');
// 2026-12-24: two imported drafts (Helena, Hoover termite inspection) implied new customers
// can get liquid treatment, because the prompt never stated the rule (AGENTS.md section 3).
assert.match(COMPLIANCE_SYSTEM, /liquid[^.]*existing\s+liquid\s+customers\s+only/i, 'the writer is told liquid termite treatment is for existing customers only');
// 2026-12-25 run 51837516040: Mountain Brook ("our core termite system") and Meridianville
// ("our main approach", "primarily the Sentricon ... system") said the same thing in new words.
for (const word of ['core', 'main', 'primary', 'primarily']) assert.match(COMPLIANCE_SYSTEM, new RegExp(`"${word}"`), `the writer is told not to call Sentricon our "${word}" system`);
assert.doesNotMatch(COMPLIANCE_SYSTEM, /carpenter bees are offered/i, 'carpenter bee service is existing customers only');
assert.doesNotMatch(COMPLIANCE_SYSTEM, /crawlspace is unresolved/i, 'crawlspace service is retired, not unresolved');
for (const [label, html] of [
  ['missing citation', good.replace(/<a[\s\S]*?<\/a>/, '')],
  ['deceptive domain', good.replace('www.epa.gov/', 'www.epa.gov.attacker.example/')],
  ['unverified page', good.replace('dos-and-donts-pest-control','invented-claim')],
  ['missing answer',good.replace(/<p class="lede">[\s\S]*?<\/p>/,'<p>Hello.</p>')],
  ['missing question',good.replace('What should you check first?','Inspection')],
  ['compliance regression',good.replace('A useful pest inspection','Our pet-safe pest inspection')],
  ['script',good+'<script>alert(1)</script>'],
  ['unsafe link scheme',good+'<a href="javascript:alert(1)">click</a>'],
  ['protocol relative',good+'<a href="//attacker.example">click</a>'],
  ['unquoted link',good+'<a href=javascript:alert(1)>click</a>'],
]) assert.equal(assessEditorialDraft(html, { keyword: 'pest control' }).pass, false, label);
for(const visibleClaim of ['pet&nbsp;safe','pet&#32;safe','pet&#x20;safe','p&#101;t-safe','pet&nbspsafe','pet&hyphen;safe','pet&ZeroWidthSpace;-safe','pet-<strong>safe</strong>','pet-<strong title="more > less">safe</strong>']) {
 assert.equal(assessEditorialDraft(good.replace('useful',visibleClaim),{keyword:'pest control'}).pass,false,`visible safety claim cannot hide in HTML: ${visibleClaim}`);
}
for(const field of ['title','metaTitle','metaDescription']) {
 assert.equal(assessEditorialDraft(good,{keyword:'pest control',[field]:'Pet-safe pest control'}).pass,false,`${field} is scanned for prohibited claims`);
 assert.equal(assessEditorialDraft(good,{keyword:'pest control',[field]:'Pet&#45;safe pest control'}).pass,false,`${field} entities cannot hide prohibited claims`);
}
assert.equal(assessEditorialDraft(good.replace('food, water','food &amp; water'),{keyword:'pest control'}).pass,true,'ordinary escaped editorial text remains valid');
assert.equal(assessEditorialDraft(good+'<p>&UnsupportedReference;</p>',{keyword:'pest control'}).pass,false,'unhandled named entities fail closed rather than disappearing from the compliance scan');
// Truncated body (2026-11-29, NeuronWriter a33b8b0ec561ea64 ended "...IPM in Buildings</a>").
assert.equal(assessEditorialDraft(good.replace(/<\/p>$/,''),{keyword:'pest control'}).pass,false,'a draft cut off mid-paragraph fails');
assert.equal(assessEditorialDraft(good+'<p>Then the',{keyword:'pest control'}).pass,false,'an unclosed trailing paragraph fails');
assert.equal(assessEditorialDraft(good+'<ul><li>One</li></ul>',{keyword:'pest control'}).pass,true,'a body ending on a closed list passes');
assert.equal(assessEditorialDraft(good,{keyword:'mosquito control'}).pass,false,'topic-specific sources are required when available');
assert.equal(assessEditorialDraft(good,{keyword:'silverfish'}).pass,false,'a citation must be in the relevant topic list');
assert.ok(sourcePrompt('data center ipm').includes('not EPA certification'));
assert.ok(sourcesFor('rodents').some(s=>s.id==='cdc-rodents'));

const rows=[
 {id:'old',keyword:'Pest control Birmingham AL',updated:'2026-01-01'},
 {id:'new',keyword:' pest   control Birmingham AL ',updated:'2026-10-20'},
 {id:'pending',keyword:'pest control Birmingham AL',status:'pending',updated:'2026-10-25'},
 {id:'ready',keyword:'pest control Birmingham AL',status:'ready',updated:'2026-09-01'},
 {id:'dc',keyword:'data center ipm plan',updated:'2026-01-01'},
 {id:'no-keyword'},
];
const picked=selectNarratorQueries(rows,['data center ipm plan']);
assert.deepEqual(picked.map(q=>q.id),['dc','ready']);
assert.deepEqual(selectNarratorQueries(rows.slice(0,2)).map(q=>q.id),['new']);
assert.deepEqual(selectNarratorQueries([...rows].reverse(),['data center ipm plan']).map(q=>q.id),['dc','ready']);
// NARRATOR-SKIP (2026-12-01): a tagged editor is never selected, whatever its status,
// recency or priority; an untagged editor for the same keyword may still be.
const skipRows=[
 {id:'parked',keyword:'mosquito control mountain brook al',status:'ready',updated:'2026-12-01',tags:['narrator-skip']},
 {id:'other',keyword:'mosquito control mountain brook al',status:'waiting',updated:'2026-01-01',tags:[]},
 {id:'solo',keyword:'best termite control company birmingham al',status:'ready',updated:'2026-12-01',tags:['Optimize','NARRATOR-SKIP']},
];
assert.deepEqual(selectNarratorQueries(skipRows,['best termite control company birmingham al']).map(q=>q.id),['other'],'NARRATOR-SKIP editors are never selected');

// Load only the writer's pure token/matching functions. Importing the module
// itself would execute live agents and is deliberately avoided in this test.
const writerSource=fs.readFileSync('agents/blog-from-drafts.mjs','utf8');
const matcherStart=writerSource.indexOf('const STOP = '),matcherEnd=writerSource.indexOf('const slugify = ',matcherStart);
assert.ok(matcherStart>=0&&matcherEnd>matcherStart,'writer topic matcher region exists');
const {coveredBy}=vm.runInNewContext(`${writerSource.slice(matcherStart,matcherEnd)}\n({coveredBy});`);
const existingTopics=[
 {slug:'emergency-pest-control-alabama',title:'Emergency Pest Control in Alabama'},
 {slug:'termite-treatment-cost-alabama',title:'Termite Treatment Cost in Alabama'},
 {slug:'birmingham-termite-treatment-inspection-cost',title:'Birmingham Termite Treatment: Inspection and Cost'},
];
assert.equal(coveredBy('pest control sylacauga al',existingTopics),null,'Sylacauga city intent cannot rewrite the emergency article on generic pest/control terms');
assert.equal(coveredBy('emergency pest control alabama',existingTopics),'emergency-pest-control-alabama','legitimate emergency intent still matches');
assert.equal(coveredBy('termite treatment alabama',existingTopics),'termite-treatment-cost-alabama','termite treatment remains a meaningful topic match');
assert.equal(coveredBy('termite treatment inspection cost birmingham',existingTopics),'birmingham-termite-treatment-inspection-cost','a specific full match wins over an earlier 60% match');

// replacePost (2026-12-02, PR #374): an existing DOUBLE-quoted updatedAt was not
// matched, so a second updatedAt was inserted and the old date won at runtime.
{
  const rpStart=writerSource.indexOf('function replacePost('),rpEnd=writerSource.indexOf('\n}\n',rpStart)+3;
  assert.ok(rpStart>=0&&rpEnd>rpStart,'replacePost exists in the writer');
  const rec=(upd,body='<p class="lede">x</p>')=>`export const BLOG_POSTS = [\n  {\n    slug: 'a',\n    excerpt: 'old',\n    publishedAt: '2026-05-20',\n${upd}    author: 'EnviroCare Pest Services',\n    metaDescription: "old",\n    body: \`\n${body}\n\`,\n  },\n];\n`;
  const runRp=(src,p)=>{const files={posts:src};const fakeFs={readFileSync:()=>files.posts,writeFileSync:(_,t)=>{files.posts=t;}};
    vm.runInNewContext(`${writerSource.slice(rpStart,rpEnd)}\nreplacePost('a',p);`,{fs:fakeFs,POSTS:'posts',q1:(s)=>String(s),today:()=>'2026-12-02',p});return files.posts;};
  const p={excerpt:'new',metaDescription:'new',body:'<p class="lede">y</p>'};
  for (const upd of ['    updatedAt: "2026-10-29",\n',"    updatedAt: '2026-10-29',\n",'']) {
    const out=runRp(rec(upd),p);
    assert.equal((out.match(/updatedAt:/g)||[]).length,1,`exactly one updatedAt after an upgrade (existing: ${JSON.stringify(upd.trim())})`);
    assert.ok(out.includes("updatedAt: '2026-12-02'"),'the upgrade date is the one kept');
  }
  assert.throws(()=>runRp(rec(''),{...p,body:'<p class="lede">y</p><h1>Title again</h1>'}),/<h1>/,'an upgrade whose body carries an <h1> is refused');
}

// Execute the actual narrator in a VM with fake editor/LLM endpoints. This verifies
// the gate sits before import-content for hand drafts, auto drafts and FORCE;
// none of these tests uses credentials, sends email or changes an editor.
async function runNarrator({critic=['{"verdict":"pass","problems":[]}'],criticStops=[],criticEnv,rewriteHtml,html=good,stopReason='end_turn',force=false,protectAt,existingScore=null,hand=true,readFails=false,multi=false,maxWrites,getContent,getContentAll,getQuery,currentScoreResponse,listedScore,handPages,rotation,netFailOnce=[],editorScores,evalScores}={}) {
 const calls=[];const findings=[];const logs=[];const costs=[];
 let criticCalls=0,rewriteCalls=0;const env={NEURONWRITER_API_KEY:'test-only',ANTHROPIC_API_KEY:'test-only',NARRATOR_SLEEP_MS:'0',...(criticEnv?{NARRATOR_CRITIC:criticEnv}:{}),...(maxWrites?{NARRATOR_MAX_WRITES:maxWrites}:{}),...(force?{NARRATOR_FORCE:'1'}:{}),...(protectAt?{NARRATOR_PROTECT_AT:protectAt}:{})};
 const context=vm.createContext({console:{log(){},warn(){},error(){}},process:{env,argv:['node','narrator','fill'],exit(code){throw Error(`exit ${code}`);}},setTimeout(cb){cb();},URL,fetch:async (target,opts)=>{
  const method=String(target).split('/').pop();const req=JSON.parse(opts.body);calls.push({method,req});
  const nf=netFailOnce.indexOf(method);if(nf>=0){netFailOnce.splice(nf,1);throw new TypeError('fetch failed');}
  let out;
  if(String(target).includes('anthropic.com')){const msg=req.messages?.[0]?.content||'';if(msg.startsWith('CRITIC REVIEW')){out={content:[{type:'text',text:critic[Math.min(criticCalls,critic.length-1)]}],stop_reason:criticStops[criticCalls]||'end_turn'};criticCalls++;}else{const isRewrite=msg.includes('AN EDITOR REVIEWED')||msg.includes('REVISION. Below is your earlier draft');const rw=Array.isArray(rewriteHtml)?rewriteHtml[Math.min(rewriteCalls,rewriteHtml.length-1)]:rewriteHtml;if(isRewrite)rewriteCalls++;out={content:[{type:'text',text:(rewriteHtml&&isRewrite)?rw:html}],stop_reason:stopReason};}}
  else if(method==='list-queries')out=[{id:'q',keyword:'pest control',updated:'2026-10-20',...(listedScore!==undefined?{content_score:listedScore}:{})},{id:'older',keyword:' pest  control ',updated:'2026-01-01'},...(multi||handPages?[{id:'second',keyword:'general pest control',updated:'2026-10-20'}]:[])];
  else if(method==='get-content'){
    if(readFails)return {ok:false,status:503,text:async()=>'{"error":"unavailable"}'};
    const es=editorScores&&req.query in editorScores?editorScores[req.query]:existingScore;
    out=req.revision_type==='all'&&getContentAll!==undefined?getContentAll:getContent!==undefined?getContent:es===null?{content:''}:{content:good,score:es};
  }
  else if(method==='get-query')out=getQuery!==undefined?getQuery:{};
  else if(method==='evaluate-content')out=currentScoreResponse!==undefined&&calls.at(-2)?.method==='get-content'?currentScoreResponse:{content_score:evalScores&&req.query in evalScores?evalScores[req.query]:75};
  else if(method==='import-content')out={content_score:75};
  else throw Error(`unexpected fetch ${target}`);
  return {ok:true,status:200,text:async()=>JSON.stringify(out),json:async()=>out};
 }});
 const asModule=(key,exports)=>new vm.SyntheticModule(Object.keys(exports),function(){for(const [k,v]of Object.entries(exports))this.setExport(k,v);},{context,identifier:key});
 const modules={
  'node:fs':asModule('fs',{readFileSync(p){if(String(p).endsWith('.narrator-rotation.json')){if(rotation?.text==null)throw Error('ENOENT');return rotation.text;}if(handPages){const hit=handPages.find(x=>String(p).endsWith(x.file));if(String(p).endsWith('manifest.json'))return JSON.stringify({pages:handPages.map(({keyword,file})=>({keyword,file,title:keyword}))});if(hit)return hit.html;}if(String(p).endsWith('manifest.json'))return JSON.stringify({pages:hand?[{keyword:'pest control',file:'hand.html',title:'Pest Control'}]:[]});if(String(p).endsWith('editorial-batch-36.json'))return '{"posts":[]}';return html;},existsSync(p){if(String(p).endsWith('.narrator-rotation.json'))return rotation?.text!=null;return true;},writeFileSync(p,t){if(String(p).endsWith('.narrator-rotation.json')&&rotation)rotation.text=t;}}),
  'node:path':asModule('path',{dirname:path.dirname,join:path.join}),
  'node:url':asModule('url',{fileURLToPath:url.fileURLToPath}),
  './lib/compliance.mjs':asModule('compliance',{COMPLIANCE_SYSTEM:'',userPrompt(){return 'Write a draft.';}}),
  './lib/run-log.mjs':asModule('run-log',{async logRunREST(...args){logs.push(args);},async logFindingREST(f){findings.push(f);},async logCostREST(...args){costs.push(args);}}),
  './lib/knowledge.mjs':asModule('knowledge',{knowledgeBlock(){return '';}}),
  './lib/editorial-quality.mjs':asModule('quality',{assessEditorialDraft,sourcePrompt,selectNarratorQueries,narratorWriteLimit}),
  './lib/narrator-rotation.mjs':asModule('rotation',{...rotationLib}),
 };
 const mod=new vm.SourceTextModule(fs.readFileSync('agents/neuronwriter-narrator.mjs','utf8'),{context,identifier:new URL('../agents/neuronwriter-narrator.mjs',import.meta.url).href,initializeImportMeta(meta){meta.url=new URL('../agents/neuronwriter-narrator.mjs',import.meta.url).href;}});
 await mod.link(key=>{if(!modules[key])throw Error(`unexpected import ${key}`);return modules[key];});await mod.evaluate();return {calls,findings,logs,costs};
}
const valid=await runNarrator();
assert.equal(valid.calls.filter(c=>c.method==='import-content').length,1,'duplicate keywords produce only one import');
assert.equal(valid.calls.find(c=>c.method==='import-content').req.query,'q');
for(const settings of [{html:good.replace('useful','pet-safe')},{html:good.replace('useful','pet-safe'),force:true},{html:good.replace('useful','pet-safe'),hand:false},{html:good.replace('useful','pet&nbsp;safe'),force:true},{html:good.replace('useful','pet-<strong>safe</strong>'),hand:false},{html:badRepairDraft,force:true},{html:badRepairDraft,hand:false}]){
 const r=await runNarrator(settings);assert.equal(r.calls.filter(c=>c.method==='import-content').length,0,'failed gate never imports');
}

// Run the actual pull agent with in-memory I/O for city and custom targets.
const pullEntries = [
 { slug: 'blocked-city', type: 'city', query: 'city', target: '/blocked-city', html: badRepairDraft },
 { slug: 'blocked-service', type: 'custom', query: 'service', target: '/blocked-service', html: `${good}<p>Schedule a free <strong>WDO</strong> report.</p>` },
 { slug: 'blocked-metadata', type: 'custom', query: 'metadata', target: '/blocked-metadata', html: good, description: 'Our 30-day guarantee' },
 { slug: 'valid-service', type: 'custom', query: 'valid', target: '/valid-service', html: `${good}<p>${qualifiedRepair}</p>` },
];
const pullFiles = [], pullState = [], pullFindings = [];
const pullContext = vm.createContext({
 process: { cwd: () => process.cwd(), env: { NEURONWRITER_API_KEY: 'test-only' }, argv: ['node', 'test'] },
 console: { log() {} },
 async fetch(_url, options) {
  const item = pullEntries.find(x => x.query === JSON.parse(options.body).query);
  return { ok: true, async json() { return { html: item.html + good.repeat(12), description: item.description }; } };
 },
});
const pullMocks = {
 'node:url': { pathToFileURL: url.pathToFileURL },
 'node:path': { default: path },
 'node:fs': { default: { readFileSync: () => JSON.stringify({ entries: pullEntries }), mkdirSync() {}, writeFileSync: (file) => pullFiles.push(path.basename(file)) } },
 './lib/supabase.mjs': { logAgentRun() {}, writeFinding: (...args) => pullFindings.push(args) },
 './lib/kv.mjs': { stateGet: () => false, stateSet: (key) => pullState.push(key) },
 './lib/agent-gate.mjs': { gateOrSkip: () => ({ allowed: true }) },
 './lib/editorial-quality.mjs': { scanEditorialCopy },
};
const pullAgent = new vm.SourceTextModule(fs.readFileSync('agents/neuronwriter-pull.mjs', 'utf8'), { context: pullContext });
await pullAgent.link(key => {
 const exports = pullMocks[key];
 return new vm.SyntheticModule(Object.keys(exports), function () {
  for (const [name, value] of Object.entries(exports)) this.setExport(name, value);
 }, { context: pullContext });
});
await pullAgent.evaluate();
await pullAgent.namespace.run();
assert.deepEqual(pullFiles, ['valid-service.scrubbed.html']);
assert.deepEqual(pullState, ['neuronwriter:pulled:valid-service']);
assert.match(pullFindings[0][4], /blocked-city.*Every agreement includes \$1,000,000/);
assert.match(pullFindings[1][4], /blocked-service.*free WDO report/);
assert.match(pullFindings[2][4], /blocked-metadata.*guarantee/);
const limited=await runNarrator({multi:true,maxWrites:'1'});
assert.equal(limited.calls.filter(c=>c.method==='import-content').length,1,'candidate limit applies in the real narrator');
assert.ok(!sourcesFor('temperature planning').some(s=>s.id==='uc-ants'),'partial word ant does not match unrelated terms');
const protectedDraft=await runNarrator({existingScore:80});
assert.equal(protectedDraft.calls.filter(c=>c.method==='import-content').length,0,'good editor protected even if a hand draft exists');
const forcedDraft=await runNarrator({existingScore:80,force:true});
assert.equal(forcedDraft.calls.filter(c=>c.method==='import-content').length,1,'FORCE still permits a validated replacement of a readable protected editor');
const readError=await runNarrator({readFails:true});
assert.equal(readError.calls.filter(c=>c.method==='import-content'||c.method==='evaluate-content').length,0,'failed current-editor read does not authorize replacement');
assert.equal(readError.calls.filter(c=>c.method==='messages').length,0,'failed editor read spends no drafting tokens');
// HTTP 200 does not prove a successful editor read. Exercise the actual narrator
// on malformed bodies and failed current-editor scoring, including FORCE and a
// listed score that must not bypass the current-content read.
for(const force of [false,true]) {
 for(const getContent of [null,{},[],{error:'unavailable'},{content:null},{content:42},{score:80},{content:'',error:'unavailable'},{content:'',status:'error'}]) {
  const r=await runNarrator({getContent,force,hand:false,listedScore:85});
  assert.equal(r.calls.filter(c=>c.method==='import-content'||c.method==='messages').length,0,'unknown editor content prevents both drafting and import, even with FORCE or a listed score');
  assert.equal(r.logs[0][1],'error','malformed current-editor reads are reported as failures');
 }
 for(const currentScoreResponse of [{},{error:'unavailable'},{content_score:null},{content_score:'80'},{content_score:-1},{content_score:101},{status:'error',content_score:80}]) {
  const r=await runNarrator({getContent:{content:good},currentScoreResponse,force});
  assert.equal(r.calls.filter(c=>c.method==='import-content'||c.method==='messages').length,0,'an unreadable score for a nonempty current editor prevents replacement, including FORCE');
  assert.equal(r.logs[0][1],'error','failed current-editor scoring is reported as an error');
 }
 const forcedReadError=await runNarrator({readFails:true,force});
 assert.equal(forcedReadError.calls.filter(c=>c.method==='import-content'||c.method==='messages').length,0,'FORCE cannot bypass an HTTP editor-read failure');
}
// A never-saved editor answers get-content with a bare {} (verified 2026-11-25
// through the NeuronWriter MCP connector). It is a verified EMPTY editor only
// when the autosave-inclusive read is also {} and get-query says READY in this
// project; otherwise it stays unknown and blocks drafting and import.
const readyHere={status:'ready',project:'9d0bec3a70f4743c'};
const neverSaved=await runNarrator({getContent:{},getQuery:readyHere,hand:false});
assert.equal(neverSaved.calls.filter(c=>c.method==='import-content').length,1,'a verified never-saved editor gets one validated first draft');
assert.ok(neverSaved.calls.some(c=>c.method==='get-content'&&c.req.revision_type==='all'),'never-saved check reads autosaves before treating {} as empty');
assert.notEqual(neverSaved.logs[0][1],'error','a never-saved editor is not reported as a provider failure');
assert.ok(neverSaved.costs.length>=1&&neverSaved.costs[0][0]==='neuronwriter-narrator','every auto-written draft logs its model spend to agent_costs (was unlogged before 2026-11-29)');
// 2026-11-29: run 46264105212 imported "data center pest control service report"
// cut off mid-sentence because the writer never read stop_reason. A max_tokens
// draft must not reach import-content, and its spend is still logged.
const truncatedRun=await runNarrator({getContent:{},getQuery:readyHere,hand:false,stopReason:'max_tokens'});
assert.equal(truncatedRun.calls.filter(c=>c.method==='import-content').length,0,'a max_tokens draft is never imported');
assert.ok(truncatedRun.costs.length>=1,'a truncated call still logs its spend');
for(const settings of [{getContentAll:{content:good}},{getContentAll:{content:''}},{getQuery:{status:'ready',project:'someone-else'}},{getQuery:{status:'in progress',project:'9d0bec3a70f4743c'}},{getQuery:{}}]){
 const r=await runNarrator({getContent:{},getQuery:readyHere,hand:false,...settings});
 assert.equal(r.calls.filter(c=>c.method==='import-content'||c.method==='messages').length,0,'{} with an autosave, another project, or a not-ready analysis stays an unknown read');
 assert.equal(r.logs[0][1],'error','an unconfirmed {} read is still reported as a failure');
}
// One never-saved editor must not halt the run for the rest of the batch.
const twoNeverSaved=await runNarrator({getContent:{},getQuery:readyHere,hand:false,multi:true,maxWrites:'2'});
assert.equal(twoNeverSaved.calls.filter(c=>c.method==='import-content').length,2,'the run continues past a never-saved editor');
const zeroScore=await runNarrator({getContent:{content:good},currentScoreResponse:{content_score:0},html:good.replace('useful','helpful')});
assert.equal(zeroScore.calls.filter(c=>c.method==='import-content').length,1,'a verified zero score is valid and does not make the editor unreadable');
// NeuronWriter editor drafts start with their own <h1> (the narrator's system
// prompt requires it). Only that caller may put one H1 before the lede; blog
// bodies may not, because the page already renders its H1 from the title.
const withH1=`<h1>Pest Control</h1>${good}`;
assert.equal(assessEditorialDraft(withH1,{keyword:'pest control',allowLeadingH1:true}).pass,true,'one leading H1 then the lede passes for editor drafts');
assert.equal(assessEditorialDraft(withH1,{keyword:'pest control'}).pass,false,'blog bodies still must open with the lede');
assert.equal(assessEditorialDraft(`<h1>A</h1><h1>B</h1>${good}`,{keyword:'pest control',allowLeadingH1:true}).pass,false,'only one leading H1 is skipped');
assert.equal(assessEditorialDraft(`<h1>Pest Control</h1><p>${'word '.repeat(20)}</p>`+good.replace(/^<p class="lede">[\s\S]*?<\/p>/,''),{keyword:'pest control',allowLeadingH1:true}).pass,false,'the paragraph after the H1 must be marked as the lede');
// 2026-12-02 (PR #374): an <h1> AFTER the lede doubled the page H1 and passed,
// because only the start of the body was checked.
const midH1=good.replace('<h2>','<h1>Pest Control Guide</h1><h2>');
assert.equal(assessEditorialDraft(midH1,{keyword:'pest control'}).pass,false,'a blog body with an <h1> after the lede fails');
assert.ok(assessEditorialDraft(midH1,{keyword:'pest control'}).problems.some(p=>/no <h1> in the body/.test(p)),'the failure names the body H1');
assert.equal(assessEditorialDraft(`<h1>Pest Control</h1>${midH1}`,{keyword:'pest control',allowLeadingH1:true}).pass,false,'an editor draft with a second H1 later in the body fails');
const h1Auto=await runNarrator({html:withH1,hand:false});
assert.equal(h1Auto.calls.filter(c=>c.method==='import-content').length,1,'an auto draft that follows the H1-first system prompt is not blocked by the lede gate');
// A reviewed hand draft replaces an unprotected editor unless it scores lower
// (candidate evaluate-content returns 75 in this harness), and is not
// re-imported when the editor already holds the same text.
const handBetter=await runNarrator({existingScore:60,html:good.replace('useful','helpful')});
assert.equal(handBetter.calls.filter(c=>c.method==='import-content').length,1,'a higher-scoring hand draft is imported');
const handWorse=await runNarrator({existingScore:80,protectAt:'90',html:good.replace('useful','helpful')});
assert.equal(handWorse.calls.filter(c=>c.method==='import-content').length,0,'a hand draft that does not beat the current editor is not imported');
assert.ok(handWorse.calls.some(c=>c.method==='evaluate-content'),'the hand draft is scored unsaved before any import');
const handTie=await runNarrator({existingScore:75,protectAt:'90',html:good.replace('useful','helpful')});
assert.equal(handTie.calls.filter(c=>c.method==='import-content').length,1,'a tie still imports a reviewed hand draft (compliance fixes may not move the score)');
const handSame=await runNarrator({existingScore:60,html:good});
assert.equal(handSame.calls.filter(c=>c.method==='import-content').length,0,'a hand draft identical to the saved editor is not re-imported');
// A kept hand draft wrote nothing, so it must not use up the write batch:
// with a batch of 1, an identical first draft is skipped and the second is
// still imported (2026-11-26: kept drafts burned 3/3 every run).
const keptThenNext=await runNarrator({existingScore:60,maxWrites:'1',handPages:[{keyword:'pest control',file:'a.html',html:good},{keyword:'general pest control',file:'b.html',html:good.replace('useful','helpful')}]});
assert.deepEqual(keptThenNext.calls.filter(c=>c.method==='import-content').map(c=>c.req.query),['second'],'a kept hand draft does not consume the write batch');

// Critic review (2026-12-17): an auto-written draft imports only after a second
// model pass says "pass"; "revise" gets one rewrite that must clear the gate,
// beat the editor and pass a second review; anything else is held.
const imports=r=>r.calls.filter(c=>c.method==='import-content');
const criticN=r=>r.calls.filter(c=>String(c.req?.messages?.[0]?.content||'').startsWith('CRITIC REVIEW')).length;
const PASS='{"verdict":"pass","problems":[]}', HOLD='{"verdict":"hold","problems":["office not in knowledge"]}', REVISE='{"verdict":"revise","problems":["add the Alabaster office line"]}';
const rewritten=good.replace('useful','helpful');
const cPass=await runNarrator({hand:false,existingScore:40,critic:[PASS]});
assert.equal(imports(cPass).length,1,'critic pass imports');assert.equal(criticN(cPass),1,'one review per auto draft');
const cHold=await runNarrator({hand:false,existingScore:40,critic:[HOLD]});
assert.equal(imports(cHold).length,0,'critic hold never imports');
assert.ok(cHold.findings.some(f=>/Critic held/.test(f.finding)),'a held draft is logged as a finding');
assert.ok(/1 held by critic/.test(cHold.logs.at(-1)?.[2]||''),'run summary counts held drafts');
const cRevise=await runNarrator({hand:false,existingScore:40,critic:[REVISE,PASS],rewriteHtml:rewritten});
assert.equal(imports(cRevise).length,1,'revise then pass imports');assert.equal(imports(cRevise)[0].req.html,rewritten,'the rewrite is what gets imported');assert.equal(criticN(cRevise),2);
assert.ok(cRevise.calls.some(c=>String(c.req?.messages?.[0]?.content||'').includes('add the Alabaster office line')),'critic notes reach the rewrite');
const cReviseGate=await runNarrator({hand:false,existingScore:40,critic:[REVISE,PASS],rewriteHtml:good.replace('useful','pet-safe')});
assert.equal(imports(cReviseGate).length,0,'a rewrite that fails the gate is held');
const cReviseTwice=await runNarrator({hand:false,existingScore:40,critic:[REVISE,REVISE],rewriteHtml:rewritten});
assert.equal(imports(cReviseTwice).length,0,'only one rewrite: a second revise is held');
const cJunk=await runNarrator({hand:false,existingScore:40,critic:['looks fine to me']});
assert.equal(imports(cJunk).length,0,'an unreadable review fails closed');
const cPassWithProblems=await runNarrator({hand:false,existingScore:40,critic:['{"verdict":"pass","problems":["x"]}','{"verdict":"pass","problems":["y"]}'],rewriteHtml:rewritten});
assert.equal(imports(cPassWithProblems).length,0,'a pass that lists problems is not a pass');
const cOff=await runNarrator({hand:false,existingScore:40,critic:[HOLD],criticEnv:'off'});
assert.equal(imports(cOff).length,1,'NARRATOR_CRITIC=off skips the review');assert.equal(criticN(cOff),0);
const cHand=await runNarrator({existingScore:40,critic:[HOLD],html:rewritten});
assert.equal(criticN(cHand),0,'hand drafts are not re-reviewed');assert.equal(imports(cHand).length,1);

// 2026-12-21: the rewrite revises the earlier draft (run 50504848428 lost every
// citation because each rewrite started from scratch), and one gate failure is
// handed back to the writer once.
const rewriteMsgs=r=>r.calls.filter(c=>String(c.req?.messages?.[0]?.content||'').includes('REVISION. Below is your earlier draft')).map(c=>c.req.messages[0].content);
const cRevSees=await runNarrator({hand:false,existingScore:40,critic:[REVISE,PASS],rewriteHtml:rewritten});
assert.equal(rewriteMsgs(cRevSees).length,1,'the rewrite is a revision of the earlier draft');
assert.ok(rewriteMsgs(cRevSees)[0].includes(good),'the revision prompt carries the earlier draft');
assert.ok(rewriteMsgs(cRevSees)[0].includes('add the Alabaster office line'),'the revision prompt carries the critic notes');
const cGateFix=await runNarrator({hand:false,existingScore:40,critic:[REVISE,PASS],rewriteHtml:[good.replace('useful','pet-safe'),rewritten]});
assert.equal(imports(cGateFix).length,1,'a revision that fails the gate gets one gate fix, which can import');
assert.equal(imports(cGateFix)[0].req.html,rewritten);
assert.equal(rewriteMsgs(cGateFix).length,2);
assert.ok(rewriteMsgs(cGateFix)[1].includes('quality check:'),'the gate fix carries the gate problems');
assert.ok(rewriteMsgs(cGateFix)[1].includes(good.replace('useful','pet-safe')),'the gate fix revises the failed revision');
assert.equal(imports(cReviseGate).length,0,'two gate failures in a row still hold');
const criticMsgs=r=>r.calls.filter(c=>String(c.req?.messages?.[0]?.content||'').startsWith('CRITIC REVIEW')).map(c=>c.req.messages[0].content);
assert.ok(criticMsgs(cPass)[0].includes('VERIFIED SOURCES')&&criticMsgs(cPass)[0].includes('https://'),'the critic sees the verified source list');
assert.ok(rewriteMsgs(cGateFix)[1].indexOf('quality check:')<rewriteMsgs(cGateFix)[1].indexOf('add the Alabaster office line'),'gate problems come before the editor notes in the gate fix');
assert.ok(cReviseGate.findings.some(f=>/First review asked: add the Alabaster office line/.test(f.finding)),'a held draft logs what the first review asked for');
const cStringProblem=await runNarrator({hand:false,existingScore:40,critic:['{"verdict":"pass","problems":"invented office"}','{"verdict":"pass","problems":"still there"}'],rewriteHtml:rewritten});
assert.equal(imports(cStringProblem).length,0,'a pass whose problems is a string is not a pass');
// 2026-12-17, run 50131058734: both live reviews hit the old 1500-token cap,
// the JSON was cut off and both drafts were held as "not readable JSON".
const criticReq=r=>r.calls.filter(c=>String(c.req?.messages?.[0]?.content||'').startsWith('CRITIC REVIEW'));
assert.ok(criticReq(cPass)[0].req.max_tokens>=4000,'the critic has room for a full verdict (1500 truncated both live reviews)');
const cTruncRevise=await runNarrator({hand:false,existingScore:40,critic:['{"verdict":"revise","problems":["add the Alabaster office line","fix the second thing and also the thi',PASS],criticStops:['max_tokens'],rewriteHtml:rewritten});
assert.equal(imports(cTruncRevise).length,1,'a truncated revise still drives one rewrite, which a complete second review passes');
assert.ok(cTruncRevise.calls.some(c=>String(c.req?.messages?.[0]?.content||'').includes('add the Alabaster office line')),'complete problem strings from a truncated review reach the rewrite');
assert.ok(!cTruncRevise.calls.some(c=>String(c.req?.messages?.[0]?.content||'').includes('also the thi')),'the cut-off problem string is dropped');
const cTruncPass=await runNarrator({hand:false,existingScore:40,critic:['{"verdict":"pass","problems":["x'],criticStops:['max_tokens']});
assert.equal(imports(cTruncPass).length,0,'a truncated pass is never a pass');
assert.ok(cTruncPass.findings.some(f=>/truncated at max_tokens/.test(f.finding)),'a truncated review is held with a reason that says so');
const cTruncAgain=await runNarrator({hand:false,existingScore:40,critic:['{"verdict":"revise","problems":["add the Alabaster office line"]',PASS.slice(0,10)],criticStops:['max_tokens','max_tokens'],rewriteHtml:rewritten});
assert.equal(imports(cTruncAgain).length,0,'a truncated second review fails closed');
const cTruncEmpty=await runNarrator({hand:false,existingScore:40,critic:['{"verd'],criticStops:['max_tokens']});
assert.equal(imports(cTruncEmpty).length,0,'a truncated reply with no verdict is held');
const cHeldEmpty=await runNarrator({hand:false,existingScore:null,critic:[HOLD]});
assert.equal(imports(cHeldEmpty).length,0);
assert.equal(cHeldEmpty.logs.at(-1)?.[1],'ok','a held empty editor is not an error');

// 2026-12-21: rotation. Runs 50504848428, 50706489047 and 50709809443 each tried
// the same five editors near the line and never read 162-164 others.
{
 const R=rotationLib, now=Date.parse('2026-12-21T14:00:00Z'), day=864e5;
 const qs=['a','b','c','d','e'].map(k=>({id:k,keyword:`kw ${k}`}));
 const at=(d)=>new Date(now-d*day).toISOString();
 assert.deepEqual(R.orderForRun(qs,R.emptyState(),{now}).ordered.map(q=>q.id),['a','b','c','d','e'],'an empty record keeps the old order');
 const st={version:1,editors:{a:{keyword:'kw a',outcome:'tied',score:66,at:at(1)},b:{keyword:'kw b',outcome:'kept',score:60,at:at(8)},c:{keyword:'kw c',outcome:'error',score:null,at:at(2)},d:{keyword:'kw d',outcome:'protected',score:90,at:at(3)}}};
 const o=R.orderForRun(qs,R.parseState(JSON.stringify(st)),{now});
 assert.deepEqual(o.ordered.map(q=>q.id),['e','c','b','a','d'],'never tried first, then due (empty before low score), then backing off by due date');
 assert.deepEqual(o.counts,{hand:0,fresh:1,due:2,cooling:2});
 assert.deepEqual(R.orderForRun(qs,R.parseState(JSON.stringify(st)),{now,handKeywords:['KW  A']}).ordered[0].id,'a','hand drafts stay first');
 for(const bad of ['', 'not json', '[]', '{"version":2,"editors":{}}', '{"version":1,"editors":[]}', null]) assert.deepEqual(R.parseState(bad),R.emptyState(),'an unreadable record is empty');
 assert.deepEqual(Object.keys(R.parseState(JSON.stringify({version:1,editors:{x:{outcome:'nonsense',at:at(1)},y:{outcome:'kept',at:'never'},z:{outcome:'kept',score:'61',at:at(1)}}})).editors),['z'],'bad rows are dropped');
 assert.equal(R.parseState(JSON.stringify({version:1,editors:{z:{outcome:'kept',score:'61',at:at(1)}}})).editors.z.score,null,'a non-number score is not trusted');
 const pr=R.pruneState(R.parseState(JSON.stringify(st)),['a','e']);assert.deepEqual(Object.keys(pr.editors),['a'],'editors gone from the project are pruned');
 assert.equal(R.recordOutcome(R.emptyState(),'q','k','bogus',1).editors.q,undefined,'unknown outcomes are not recorded');
}
{
 const rot={text:null};
 const two={hand:false,multi:true,maxWrites:'1',existingScore:50,rotation:rot};
 const r1=await runNarrator(two);
 assert.equal(imports(r1).length,1);
 const first=imports(r1)[0].req.query;
 assert.equal(JSON.parse(rot.text).editors[first].outcome,'imported','the attempt is recorded');
 const r2=await runNarrator(two);
 assert.equal(imports(r2).length,1);
 assert.notEqual(imports(r2)[0].req.query,first,'the next run starts with the editor the last run did not reach');
 assert.match(r2.logs.at(-1)?.[2]||'',/1 never tried, 1 backing off/,'the run summary carries the rotation counts');
 const tie={text:null};
 await runNarrator({hand:false,existingScore:66,protectAt:'70',evalScores:{q:66},rotation:tie});
 assert.equal(JSON.parse(tie.text).editors.q.outcome,'tied','a draft that only ties the editor backs off as tied');
 const held={text:null};
 await runNarrator({hand:false,existingScore:40,critic:[HOLD],rotation:held});
 assert.equal(JSON.parse(held.text).editors.q.outcome,'held','a held draft backs off as held');
 const prot={text:null};
 const rp=await runNarrator({hand:false,multi:true,maxWrites:'1',existingScore:50,editorScores:{second:90},rotation:prot});
 assert.equal(JSON.parse(prot.text).editors.second.outcome,'protected','an editor at the protect line is recorded so later runs read it last');
 assert.equal(imports(rp).length,1);
 const junk={text:'{oops'};
 const rj=await runNarrator({hand:false,existingScore:40,rotation:junk});
 assert.equal(imports(rj).length,1,'an unreadable record does not stop the run');
}
{
 const n1=await runNarrator({hand:false,existingScore:40,netFailOnce:['get-content']});
 assert.equal(imports(n1).length,1,'one network failure on a read is retried');
 const n2=await runNarrator({hand:false,existingScore:40,netFailOnce:['import-content']});
 assert.equal(imports(n2).length,1,'import-content is called once and never retried');
 assert.match(n2.logs.at(-1)?.[2]||'',/fetch failed/,'a lost write is reported, not retried');
}

// 2026-12-24: a pass that carried only optional notes was turned into a fail.
// Runs 50908826092, 51159129221 and 51422962896 held drafts whose only reasons
// began "Optional:" or "Minor:".
{
 const sug=await runNarrator({hand:false,existingScore:40,critic:['{"verdict":"pass","problems":[],"suggestions":["work in pest management naturally"]}']});
 assert.equal(imports(sug).length,1,'a pass with suggestions imports');assert.equal(criticN(sug),1,'and needs no rewrite or second review');
 const optP=await runNarrator({hand:false,existingScore:40,critic:['{"verdict":"pass","problems":["Optional: mention ZIP 35023 once","Minor: vary the closing line"]}']});
 assert.equal(imports(optP).length,1,'a pass whose notes are all labelled optional or minor imports');assert.equal(criticN(optP),1);
 const optR=await runNarrator({hand:false,existingScore:40,critic:['{"verdict":"revise","problems":["Nit: tighten the lede"]}']});
 assert.equal(imports(optR).length,1,'a revise that asks only for optional changes imports');assert.equal(criticN(optR),1);
 const mixed=await runNarrator({hand:false,existingScore:40,critic:['{"verdict":"pass","problems":["Optional: add rats","the Calera office does not exist"]}','{"verdict":"revise","problems":["still invents an office"]}'],rewriteHtml:rewritten});
 assert.equal(imports(mixed).length,0,'an unlabelled problem still blocks the import');
 assert.ok(mixed.calls.some(c=>String(c.req?.messages?.[0]?.content||'').includes('(optional, only if it fits naturally) Optional: add rats')),'suggestions reach the rewrite marked optional');
 const holdOpt=await runNarrator({hand:false,existingScore:40,critic:['{"verdict":"hold","problems":["Optional: topic not supported"]}']});
 assert.equal(imports(holdOpt).length,0,'a hold is a hold whatever its notes say');
 const askAll=criticMsgs(sug)[0];
 assert.ok(askAll.includes('"suggestions"')&&askAll.includes('MUST change'),'the critic is asked to keep must-fix and optional notes apart');
 const gateFix0=await runNarrator({hand:false,existingScore:40,html:good.replace('useful','pet-safe'),rewriteHtml:rewritten});
 assert.equal(imports(gateFix0).length,1,'a first draft that fails the gate gets one fix');assert.equal(imports(gateFix0)[0].req.html,rewritten);
 assert.ok(rewriteMsgs(gateFix0)[0].includes('quality check:'),'the fix carries the gate problems');
 const gateFix0Bad=await runNarrator({hand:false,existingScore:40,html:good.replace('useful','pet-safe'),rewriteHtml:good.replace('useful','pet-safe')});
 assert.equal(imports(gateFix0Bad).length,0,'a fix that still fails the gate never imports');
 const gateFix0Off=await runNarrator({hand:false,existingScore:40,criticEnv:'off',html:good.replace('useful','pet-safe'),rewriteHtml:rewritten});
 assert.equal(imports(gateFix0Off).length,1,'the first gate fix also works with the critic off');
}
const handWorseForced=await runNarrator({existingScore:80,protectAt:'90',force:true});
assert.equal(handWorseForced.calls.filter(c=>c.method==='import-content').length,1,'FORCE still allows replacing with a hand draft');
for (const bad of ['0', '-1', '41', 'NaN', '1.5']) assert.throws(()=>narratorWriteLimit(bad));
assert.equal(narratorWriteLimit(),3);
assert.equal(narratorWriteLimit('36'),36);
assert.equal(assessEditorialDraft(good,{keyword:'pest control',metaTitle:'x'.repeat(61)}).pass,false);
assert.equal(readError.logs[0][1],'error','a run with only failures is not reported as ok');
console.log('PASS: citation scope, visible-text/metadata compliance, topic protection, deterministic query dedupe and real narrator no-write behavior (hand/auto/FORCE/unknown editor).');
