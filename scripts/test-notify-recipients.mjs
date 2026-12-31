// Guards agents/lib/notify.mjs recipient handling. Caught case: on 2026-12-28 a
// malformed ALERT_EMAIL on Vercel made Resend reject every send with 422, so
// review-responder logged "destination did not acknowledge delivery".
import { resolveRecipients } from '../agents/lib/notify.mjs';

const BASE = ['phillipwedgworth@gmail.com', 'service@envirocarellc.com'];
const cases = [
  // [label, raw env, expected extra recipients, expected invalid count]
  ['empty env -> base only', '', [], 0],
  ['one valid extra (must pass)', 'kevin@envirocarellc.com', ['kevin@envirocarellc.com'], 0],
  ['comma list with spaces (must pass)', ' a@x.com , b@y.org ', ['a@x.com', 'b@y.org'], 0],
  ['Name <address> form (must pass)', 'Office <office@envirocarellc.com>', ['Office <office@envirocarellc.com>'], 0],
  ['semicolon separator', 'a@x.com; b@y.org', ['a@x.com', 'b@y.org'], 0],
  ['duplicate of a base inbox is deduped', 'service@envirocarellc.com', [], 0],
  ['bare name dropped', 'Phillip', [], 1],
  ['missing domain dot dropped', 'a@localhost', [], 1],
  ['quoted value dropped, valid one kept', '"a@x.com",b@y.org', ['b@y.org'], 1],
  ['two @ dropped', 'a@@x.com', [], 1],
  ['trailing comma ignored', 'a@x.com,', ['a@x.com'], 0],
];

let bad = 0;
for (const [label, raw, extras, invalid] of cases) {
  const { to, invalidCount } = resolveRecipients(raw);
  const want = [...BASE, ...extras];
  const ok = JSON.stringify(to) === JSON.stringify(want) && invalidCount === invalid;
  if (!ok) { bad++; console.log(`FAIL ${label}: got ${JSON.stringify({ to, invalidCount })}`); }
  else console.log(`  ok  ${label}`);
}
// The original defect: the pre-fix code passed every entry through untouched.
const old = raw => Array.from(new Set([...BASE, ...raw.split(',').map(s => s.trim()).filter(Boolean)]));
if (!old('Phillip').includes('Phillip')) { bad++; console.log('FAIL regression probe: old logic no longer reproduces the defect'); }
else console.log('  ok  regression probe: old logic would have sent "Phillip" to Resend');
console.log(bad ? `${bad} failing` : `${cases.length + 1}/${cases.length + 1} correct`);
process.exit(bad ? 1 : 0);
