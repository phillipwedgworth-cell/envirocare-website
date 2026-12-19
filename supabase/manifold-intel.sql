-- ═══════════════════════════════════════════════════════════════
-- Manifold marketing intelligence (project dyoujmyleihcpqgeifre).
-- DRAFT — NOT APPLIED. Phillip approves before this runs on production.
--
-- Adds only what the existing tables don't hold. Already covered, do not
-- duplicate: gsc_queries / gsc_pages / gsc_daily (Search Console),
-- ga4_weekly, aiv_runs (BrightLocal AI Visibility), lf_visibility (Local
-- Falcon), seo_metrics, spyfu_keywords, content_refresh_ledger, site_fixes,
-- leads / lead_events, agent_costs (LLM spend).
--
-- Written by Claude after each Manifold pull; read by Claude, ChatGPT and
-- the morning brief so no agent pays twice for the same data.
-- Same conventions as supabase/site-fixes.sql. RLS on, no policies: only the
-- service key reads or writes, like every other agent table.
-- ═══════════════════════════════════════════════════════════════

-- One row per AI answer (prompt × engine × sample) from aeo_run_ai_answers.
create table if not exists public.manifold_aeo_runs (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  run_date        date not null,                       -- America/Chicago day of the run
  task_id         text not null,                       -- Manifold task id
  benchmark       text,                                -- set name from agents/knowledge/aeo-benchmark.json, null = ad hoc
  market          text check (market in ('birmingham','alabaster','huntsville','alex-city','statewide')),
  prompt          text not null,
  engine          text not null,                       -- chatgpt | gemini | ai_overview | ai_mode | perplexity | claude
  location        text,
  envirocare_named boolean not null default false,
  envirocare_cited boolean not null default false,
  envirocare_position integer,                         -- 1 = first brand named; null = not named
  named_brands    text[] not null default '{}',
  answer_excerpt  text,                                -- first ~500 chars, for audit
  credits         numeric
);
create index if not exists manifold_aeo_runs_prompt_idx on public.manifold_aeo_runs (prompt, engine, run_date);

-- Sources AI answers cited (from aeo_run_ai_answers search_results or aeo_get_cited_sources).
create table if not exists public.ai_citation_sources (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  run_date        date not null,
  source_tool     text not null,                       -- aeo_run_ai_answers | aeo_get_cited_sources
  aeo_run_id      uuid references public.manifold_aeo_runs(id) on delete cascade,
  prompt          text,
  engine          text,
  domain          text not null,
  url             text,
  envirocare_listed text check (envirocare_listed in ('yes','no','wrong_nap','unknown')) default 'unknown'
);
create index if not exists ai_citation_sources_domain_idx on public.ai_citation_sources (domain, run_date);

-- Competitor snapshots: AI share, rankings, review counts, ads — one row per competitor per measure per date.
create table if not exists public.competitor_snapshots (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  snapshot_date   date not null,
  market          text not null,
  competitor      text not null,                       -- as AI answers write the name
  domain          text,
  measure         text not null,                       -- ai_mention_rate | ai_cited_rate | google_rank | review_count | rating | active_ads
  value           numeric,
  detail          jsonb,
  source_tool     text not null,
  unique (snapshot_date, market, competitor, measure, source_tool)
);

-- Directory / citation status per office (feeds work order WO-4).
create table if not exists public.directory_listings (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  directory       text not null,                       -- homeadvisor | angi | bbb | threebestrated | expertise | birdeye | bestprosintown | ...
  office          text not null check (office in ('alabaster','birmingham','alex-city','huntsville')),
  status          text not null default 'unchecked'
                    check (status in ('unchecked','missing','listed','wrong_nap','claimed','submitted','not_eligible')),
  listing_url     text,
  nap_ok          boolean,
  reviews         integer,                             -- internal tracking only; never published (AGENTS.md §2)
  cited_by_ai     boolean not null default false,      -- seen in an AI answer's sources
  last_checked    date,
  checked_by      text,                                -- claude | chatgpt | office
  notes           text,
  unique (directory, office)
);

-- Paid tool credits (Manifold, Local Falcon, BrightLocal, NeuronWriter). agent_costs keeps LLM spend.
create table if not exists public.tool_credit_usage (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  used_on         date not null,
  tool            text not null,                       -- manifold | local_falcon | brightlocal | neuronwriter
  call            text not null,                       -- e.g. aeo_run_ai_answers
  credits         numeric not null,
  balance_after   numeric,
  agent           text not null,                       -- claude | chatgpt | workflow name
  purpose         text,
  request_id      text
);
create index if not exists tool_credit_usage_tool_idx on public.tool_credit_usage (tool, used_on);

alter table public.manifold_aeo_runs     enable row level security;
alter table public.ai_citation_sources   enable row level security;
alter table public.competitor_snapshots  enable row level security;
alter table public.directory_listings    enable row level security;
alter table public.tool_credit_usage     enable row level security;
