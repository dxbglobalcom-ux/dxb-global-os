-- Piece 7b, after Sol's B2: the company's database, SELECT only — the bench's 22 by their exact signatures.
with the22(sig) as (values
  ('public.broadcast_approvals()'::regprocedure),
  ('public.broadcast_chat_messages()'::regprocedure),
  ('public.broadcast_cost_ledger()'::regprocedure),
  ('public.broadcast_opslive_agent_runs()'::regprocedure),
  ('public.broadcast_opslive_decisions()'::regprocedure),
  ('public.broadcast_opslive_task_events()'::regprocedure),
  ('public.broadcast_opslive_workflow_runs()'::regprocedure),
  ('public.broadcast_task_events()'::regprocedure),
  ('public.fn_agents_brain_follows_routing()'::regprocedure),
  ('public.fn_alert_on_budget_stop()'::regprocedure),
  ('public.fn_alert_on_cost_threshold()'::regprocedure),
  ('public.fn_alert_on_run_failed()'::regprocedure),
  ('public.fn_alert_supersede_on_task_done()'::regprocedure),
  ('public.fn_alerts_broadcast()'::regprocedure),
  ('public.fn_hook_violation_alert()'::regprocedure),
  ('public.fn_hook_violation_delete_resolve_alerts()'::regprocedure),
  ('public.fn_library_usage()'::regprocedure),
  ('public.fn_org_actor()'::regprocedure),
  ('public.fn_project_milestone_reached()'::regprocedure),
  ('public.fn_setting_numeric(text,numeric)'::regprocedure),
  ('public.fn_task_awaiting_approval_bridge()'::regprocedure),
  ('public.fn_workflow_delete_resolve_alerts()'::regprocedure)
)
select t.sig, p.prosecdef, (select string_agg(case when a.grantee = 0 then 'PUBLIC' else pg_get_userbyid(a.grantee) end || '/' || pg_get_userbyid(a.grantor) || case when a.is_grantable then '*' else '' end, ',' order by 1) from aclexplode(p.proacl) a where a.privilege_type = 'EXECUTE') from the22 t join pg_proc p on p.oid = t.sig order by 1::text;
