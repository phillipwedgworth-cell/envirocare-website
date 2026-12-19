-- ═══════════════════════════════════════════════════════════════
-- Site fixes — the website manager's memory (project dyoujmyleihcpqgeifre).
-- One row per AI-visibility fix the daily check ships. GitHub (the PR) and
-- Vercel (the deploy) are the record of the change; this row ties them to
-- the gap it targeted, the score before, the score after, and the verdict,
-- so every run and agent reads the same history and nothing repeats.
-- Written by the "EnviroCare website manager" daily and weekly routines.
-- ═══════════════════════════════════════════════════════════════

create table if not exists public.site_fixes (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  run_date        date not null,                       -- America/Chicago day the daily check picked it
  office          text check (office in ('alabaster','birmingham','alex-city','huntsville','all')),
  page            text not null,                       -- site path, e.g. /hampton-cove
  files           text[] not null default '{}',
  kind            text,                                -- faq | entity-fact | llms | internal-link | title-meta | copy
  gap             text not null,                       -- what the AI answer lacked, in plain words
  prompt          text,                                -- the AI prompt or keyword targeted
  source          text not null,                       -- tool that found it, e.g. 'BrightLocal AIV'
  source_ref      text,                                -- report id / campaign key
  source_date     date,                                -- date of the run that showed the gap
  pr_number       integer,
  branch          text,
  status          text not null default 'opened'
                    check (status in ('opened','merged','left_for_person','reverted','closed')),
  merged_at       timestamptz,
  deploy_id       text,                                -- Vercel production deployment that carried it
  live_checked_at timestamptz,                         -- page fetched on production with the new text
  baseline        jsonb,                               -- {visibility_score, mention_rate, prompt_mention_rate, saiv}
  latest          jsonb,                               -- same keys, newest measurement
  measured_at     timestamptz,
  verdict         text check (verdict in ('moved','flat','worse','too_early')),
  notes           text
);

create unique index if not exists site_fixes_pr_idx on public.site_fixes (pr_number) where pr_number is not null;
create index if not exists site_fixes_office_idx on public.site_fixes (office, created_at desc);
create index if not exists site_fixes_page_idx on public.site_fixes (page, created_at desc);

create or replace function public.touch_site_fixes()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists site_fixes_touch on public.site_fixes;
create trigger site_fixes_touch before update on public.site_fixes
  for each row execute function public.touch_site_fixes();

-- service role only (no anon access)
alter table public.site_fixes enable row level security;
