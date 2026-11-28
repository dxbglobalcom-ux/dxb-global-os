-- @ stored ACL of the 22: spelled | proacl | grantees(sorted) | grantors | n_grantees
select format('%I.%I(%s)', n.nspname, p.proname, pg_get_function_identity_arguments(p.oid)), p.proacl::text,
       (select string_agg(distinct case when a.grantee=0 then 'PUBLIC' else pg_get_userbyid(a.grantee) end, ',' ) from aclexplode(p.proacl) a),
       (select string_agg(distinct pg_get_userbyid(a.grantor), ',') from aclexplode(p.proacl) a),
       (select count(distinct a.grantee) from aclexplode(p.proacl) a)
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.prosecdef and p.proacl is not null and p.proname in (
 'broadcast_approvals','broadcast_chat_messages','broadcast_cost_ledger','broadcast_opslive_agent_runs','broadcast_opslive_decisions','broadcast_opslive_task_events','broadcast_opslive_workflow_runs','broadcast_task_events','fn_agents_brain_follows_routing','fn_alert_on_budget_stop','fn_alert_on_cost_threshold','fn_alert_on_run_failed','fn_alert_supersede_on_task_done','fn_alerts_broadcast','fn_hook_violation_alert','fn_hook_violation_delete_resolve_alerts','fn_library_usage','fn_org_actor','fn_project_milestone_reached','fn_setting_numeric','fn_task_awaiting_approval_bridge','fn_workflow_delete_resolve_alerts')
 order by 1;
-- @ distinct grantee sets across the 22
select g, count(*) from (select (select string_agg(distinct case when a.grantee=0 then 'PUBLIC' else pg_get_userbyid(a.grantee) end, ',') from aclexplode(p.proacl) a) g
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prosecdef and p.proname in (
 'broadcast_approvals','broadcast_chat_messages','broadcast_cost_ledger','broadcast_opslive_agent_runs','broadcast_opslive_decisions','broadcast_opslive_task_events','broadcast_opslive_workflow_runs','broadcast_task_events','fn_agents_brain_follows_routing','fn_alert_on_budget_stop','fn_alert_on_cost_threshold','fn_alert_on_run_failed','fn_alert_supersede_on_task_done','fn_alerts_broadcast','fn_hook_violation_alert','fn_hook_violation_delete_resolve_alerts','fn_library_usage','fn_org_actor','fn_project_milestone_reached','fn_setting_numeric','fn_task_awaiting_approval_bridge','fn_workflow_delete_resolve_alerts')) s group by 1;
-- @ roles not pg_ (name | login | super)
select rolname, rolcanlogin, rolsuper from pg_roles where rolname not like 'pg\_%' order by 1;
