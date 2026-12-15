-- 0011 — register spyfu-api-pull (2026-12-15)
--
-- Weekly SpyFu API pull (agents/spyfu-api-pull.mjs, Mondays 11:17 UTC). The row
-- makes agent_registry.status a working kill switch for it (lib/agent-gate.mjs)
-- and tells the watchdog what cadence to expect: 7 days + 1 day of slack.
-- No table change: rows go to the existing spyfu_keywords (0009).
--
-- Additive, safe to re-run. Undo: delete from public.agent_registry where agent_name='spyfu-api-pull';
insert into public.agent_registry (agent_name, description, status, expected_cadence_hours)
values ('spyfu-api-pull', 'Weekly SpyFu API pull: our keywords + tracked competitors -> spyfu_keywords. Spend-capped. Read by keyword-opportunity.', 'active', 192)
on conflict (agent_name) do nothing;
