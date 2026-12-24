// Guard for the do-not-contact hold in scripts/build_collections.py (2026-12-24).
// No network, no Fieldster, no Supabase, no workbook file.
//  1. The rebuild's DO_NOT_CONTACT_RE is the same pattern the cloud sync
//     (agents/captivated-suppress-sync.mjs) uses, so the two can't drift.
//  2. Run the real Python functions (openpyxl/requests stubbed) and check that
//     a flagged customer, a Supabase hold and a workbook-tab hold each keep an
//     account off the call list, and that nothing else is dropped.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const py = readFileSync(new URL("./build_collections.py", import.meta.url), "utf8");
const js = readFileSync(new URL("../agents/captivated-suppress-sync.mjs", import.meta.url), "utf8");
const pyRe = (py.match(/DO_NOT_CONTACT_RE = re\.compile\(r"([^"]+)", re\.I\)/) || [])[1];
const jsRe = (js.match(/const DO_NOT_CONTACT_RE =\s*\/(.+)\/i;/) || [])[1];
assert.ok(pyRe && jsRe, "both do-not-contact patterns were found");
assert.equal(pyRe, jsRe, "build_collections.py and captivated-suppress-sync.mjs use the same do-not-contact pattern");

const script = String.raw`
import sys, types, importlib.util
sys.modules["requests"] = types.SimpleNamespace(RequestException=Exception, Session=object)
sys.modules["openpyxl"] = types.SimpleNamespace(load_workbook=None)
spec = importlib.util.spec_from_file_location("bc", sys.argv[1])
bc = importlib.util.module_from_spec(spec); spec.loader.exec_module(bc)

for note, want in [("HAS BEEN SENT TO COLLECTIONS. DO NOT CALL.", True), ("collections do not call", True),
                   ("Don't text after 5", True), ("gate code 1234, dog in yard", False), ("", False), (None, False)]:
    assert bc.notes_say_do_not_contact(note) is want, (note, want)

def acct(n, pd30, bal, dnc=False):
    return {"account": n, "pd30": pd30, "balance": bal, "dnc": dnc}
accts = [acct("232-00000001", 50, 500), acct("232-00000002", 80, 900, dnc=True),
         acct("232-00000003", 0, 300), acct("232-00000004", 20, 200), acct("232-00000005", 10, 100)]
keep, held = bc.call_targets(accts, {"232-00000004"})
assert [a["account"] for a in keep] == ["232-00000001", "232-00000005"], keep
assert sorted(a["account"] for a in held) == ["232-00000002", "232-00000004"], held
keep, held = bc.call_targets(accts)
assert [a["account"] for a in keep] == ["232-00000001", "232-00000004", "232-00000005"]
assert [a["account"] for a in held] == ["232-00000002"]

class WS:
    def __init__(self, rows): self.rows = rows
    def iter_rows(self, values_only=True): return iter(self.rows)
class WB:
    def __init__(self, tabs): self.tabs = tabs; self.sheetnames = list(tabs)
    def __getitem__(self, k): return self.tabs[k]
wb = WB({"Call List": WS([("232-00000009",)]), "Do Not Contact": WS([("Account", "Why"), ("232-00000004", "asked"), (None, "see 232-00000007 too")])})
assert bc.workbook_dnc_accounts(wb) == {"232-00000004", "232-00000007"}
assert bc.workbook_dnc_accounts(WB({"Call List": WS([("232-00000009",)])})) == set()
print("ok")
`;
const r = spawnSync("python3", ["-c", script, new URL("./build_collections.py", import.meta.url).pathname], { encoding: "utf8" });
assert.equal(r.status, 0, `python check failed:\n${r.stdout}\n${r.stderr}`);
assert.match(r.stdout, /ok/);
console.log("✓ collections do-not-contact: rebuild uses the sync's pattern; flagged, Supabase-held and tab-held accounts stay off the call list");
