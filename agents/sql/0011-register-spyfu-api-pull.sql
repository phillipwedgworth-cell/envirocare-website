-- 0011 — register spyfu-api-pull, PAUSED (2026-12-15)
--
-- Weekly SpyFu API pull (agents/spyfu-api-pull.mjs, Mondays 11:17 UTC). This job
-- spends money, so unlike other agents its switch fails CLOSED: the agent runs
-- only when this row exists AND status = 'active'. This file registers it
-- PAUSED on purpose — merging the code and running this file enable nothing.
--
-- To turn it on (Phillip's decision):
--   update public.agent_registry set status = 'active' where agent_name = 'spyfu-api-pull';
-- To turn it off again: set status = 'paused'.
--
-- No table change: rows go to the existing spyfu_keywords (0009).
-- Additive, safe to re-run. Undo: delete from public.agent_registry where agent_name='spyfu-api-pull';
insert into public.agent_registry (agent_name, description, status, expected_cadence_hours)
values ('spyfu-api-pull', 'Weekly SpyFu API pull: our keywords + tracked competitors -> spyfu_keywords. Spend-capped; runs only while status is active.', 'paused', 192)
on conflict (agent_name) do nothing;
