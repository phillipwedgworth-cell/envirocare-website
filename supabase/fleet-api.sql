-- supabase/fleet-api.sql — tables/columns the Chrome-free fleet pull needs.
-- Apply once (Phillip's go-ahead) in project dyoujmyleihcpqgeifre before merging
-- the cron in vercel.json. Additive only: nothing existing is dropped or changed.

-- Ford Pro's API has no breadcrumb/stop endpoint (probed 2026-12-01: only
-- /v3/vehicles, /v3/vehicles/{id}/trips, /v2/vehicles/{id}/status). We build our
-- own trail by polling /status every 2 minutes, so engine-on customer stops show.
create table if not exists public.fleet_positions (
  truck_key  text        not null,
  at         timestamptz not null,
  lat        double precision not null,
  lon        double precision not null,
  ignition   text,
  odometer_km numeric,
  pulled_at  timestamptz not null default now(),
  primary key (truck_key, at)
);
alter table public.fleet_positions enable row level security; -- service role only
create index if not exists fleet_positions_at on public.fleet_positions (at);

-- Fieldster detail the report shows for every job (from the Fieldster API).
alter table public.fleet_jobs add column if not exists customer_number  text;
alter table public.fleet_jobs add column if not exists route            text;
alter table public.fleet_jobs add column if not exists appt_time        text;
alter table public.fleet_jobs add column if not exists production_value numeric;
alter table public.fleet_jobs add column if not exists lat              double precision;
alter table public.fleet_jobs add column if not exists lon              double precision;
alter table public.fleet_jobs add column if not exists source           text;
alter table public.fleet_jobs add column if not exists mobile_time_in   text;  -- tech's own check-in (Fieldster mobile)
alter table public.fleet_jobs add column if not exists mobile_time_out  text;
alter table public.fleet_jobs add column if not exists detail_error     integer; -- HTTP status when Fieldster's job detail failed
alter table public.fleet_jobs add column if not exists rule_flags       text[];  -- RED/CHECK reasons from lib/fleet/rules.ts
