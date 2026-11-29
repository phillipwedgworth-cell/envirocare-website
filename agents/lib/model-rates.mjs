// agents/lib/model-rates.mjs
// Dependency-free USD-per-million-token rate card, shared by llm-with-logging.mjs
// (SDK agents) and run-log.mjs logCostREST (raw-fetch agents such as the
// Neuron Narrator, whose workflow runs without `npm ci`).
//
// 5.5 rates checked 2026-11-29 against Anthropic's published pricing
// (platform.claude.com/docs/en/about-claude/pricing, as reported by several
// pricing trackers): Opus 5.5 $4 in / $20 out, Sonnet 5.5 $2 in / $10 out.
// Update here when Anthropic changes pricing — there is no other copy.

export const COST_PER_MTOK = {
  'claude-opus-5-5':           { input:  4.00, output: 20.00 },
  'claude-sonnet-5-5':         { input:  2.00, output: 10.00 },
  'claude-opus-4-8':           { input: 15.00, output: 75.00 },
  'claude-opus-4-7':           { input: 15.00, output: 75.00 },
  'claude-sonnet-4-6':         { input:  3.00, output: 15.00 },
  'claude-haiku-4-5-20251001': { input:  0.80, output:  4.00 },
  'claude-haiku-4-5':          { input:  0.80, output:  4.00 },
};

// Unknown model: bill at Sonnet 4.6 rates and say so, rather than recording $0.
// A wrong-but-visible estimate gets corrected; a silent zero was invisible
// for six weeks (1,492 calls, $0.00 total, Sep 4 2026).
export const FALLBACK_RATES = { input: 3.00, output: 15.00 };

export function computeCost(model, inputTokens, outputTokens, tag = 'model-rates') {
  let rates = COST_PER_MTOK[model];
  if (!rates) {
    console.warn(`[${tag}] no rate card for model "${model}" — billing at fallback rates; add it to agents/lib/model-rates.mjs`);
    rates = FALLBACK_RATES;
  }
  return (inputTokens / 1_000_000) * rates.input +
         (outputTokens / 1_000_000) * rates.output;
}
