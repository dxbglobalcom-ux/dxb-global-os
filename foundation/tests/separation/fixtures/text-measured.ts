// SPEC §3 fact 4, as it was measured before any code existed — copied here by hand from piece 7's evidence, so that
// §6 B.3 holds the real text to the measurement and not to itself. Nothing here is read from the real text. Piece 7b
// took 22 of the items away — the chain's third file closes the old application's definer functions to PUBLIC — and
// they are taken from the counts here by its own measurement (its SPEC §3 facts 3 and 4, `the-22.txt`).

/**
 * PUBLIC's items outside the new side, types left out, counted by the grant line's kind and the object's schema
 * (`m3.out`, "compact counts"): a table, a view and a sequence are one kind, `relation` — in net 8 privileges on each
 * of two tables and 3 on the queue's sequence; in public 141 invoker functions, and no definer function: the 22 it
 * counted there are PUBLIC's no longer (piece 7b).
 */
export const PUBLIC_OUTSIDE = {
  database: 6,
  language: 4,
  schema: 2,
  "function auth": 4,
  "function extensions": 54,
  "function graphql_public": 1,
  "function net": 10,
  "function pgboss": 5,
  "function public": 141,
  "function realtime": 15,
  "relation extensions": 2,
  "relation net": 19,
} as const;

/** Their sum: §3 fact 4's 285, less the 22 of piece 7b. */
export const PUBLIC_OUTSIDE_TOTAL = 263;

/**
 * The 22 definer functions of the old application PUBLIC could execute (`m3.out` lines 43-64; piece 7b's `the-22.txt`),
 * as a grant line spelled them, until the chain's third file closed them: no line of the real text names one.
 */
export const DEFINERS_OF_THE_OLD_APPLICATION = [
  "public.broadcast_approvals()",
  "public.broadcast_chat_messages()",
  "public.broadcast_cost_ledger()",
  "public.broadcast_opslive_agent_runs()",
  "public.broadcast_opslive_decisions()",
  "public.broadcast_opslive_task_events()",
  "public.broadcast_opslive_workflow_runs()",
  "public.broadcast_task_events()",
  "public.fn_agents_brain_follows_routing()",
  "public.fn_alert_on_budget_stop()",
  "public.fn_alert_on_cost_threshold()",
  "public.fn_alert_on_run_failed()",
  "public.fn_alert_supersede_on_task_done()",
  "public.fn_alerts_broadcast()",
  "public.fn_hook_violation_alert()",
  "public.fn_hook_violation_delete_resolve_alerts()",
  "public.fn_library_usage()",
  "public.fn_org_actor()",
  "public.fn_project_milestone_reached()",
  "public.fn_setting_numeric(text,numeric)",
  "public.fn_task_awaiting_approval_bridge()",
  "public.fn_workflow_delete_resolve_alerts()",
] as const;

/** The 23 invoker functions of the old application PUBLIC may execute (`m3def.out`, its list), as a grant line spells them. */
export const INVOKERS_OF_THE_OLD_APPLICATION = [
  "public.claim_next_task(text,text[],integer)",
  "public.enforce_model_fallback_acyclic()",
  "public.enforce_persona_gate_on_activation()",
  "public.enforce_persona_id_passed()",
  "public.enforce_task_dependency_acyclic()",
  "public.enqueue_outbox_on_approve()",
  "public.fn_chat_touch_session()",
  "public.fn_default_brain()",
  "public.fn_default_company_id()",
  "public.fn_effective_tier(text,uuid)",
  "public.fn_gate_challengers_check()",
  "public.fn_halal_screen_hit(text)",
  "public.fn_is_money_out(text,text)",
  "public.fn_org_manager_cycle_guard()",
  "public.fn_plan_step_contract()",
  "public.fn_revenue_capital_limit()",
  "public.fn_risk_rank(text)",
  "public.fn_routing_mechanical_slots()",
  "public.fn_routing_slots()",
  "public.fn_tier_rank(text)",
  "public.guard_approval_transition()",
  "public.guard_locked_approval_rule()",
  "public.reap_expired_leases()",
] as const;

/** How many more functions of public PUBLIC may execute: the `vector` extension's, owned by the platform's superuser (`m2.out`). */
export const VECTOR_FUNCTIONS = 118;

/** The ten functions of net PUBLIC may execute (`m3.out`, "net functions executable"); `http_get` and `http_post` are closed to it (`m3def.out`). */
export const NET_FUNCTIONS = [
  "net._await_response(bigint)",
  "net._encode_url_with_params_array(text,text[])",
  "net._http_collect_response(bigint,boolean)",
  "net._urlencode_string(character varying)",
  "net.check_worker_is_up()",
  "net.http_collect_response(bigint,boolean)",
  "net.http_delete(text,jsonb,jsonb,integer,jsonb)",
  "net.wait_until_running()",
  "net.wake()",
  "net.worker_restart()",
] as const;

/**
 * §3 fact 1, counted in `m1.out`: the roles of the cluster and the rows of `pg_auth_members` — 36 and 29 — and the
 * chain's fifth file's (piece 9): its role os_broadcaster, and its three rows, a member of anon and the installer's two.
 */
export const ROLES = 37;
export const MEMBERSHIPS = 32;

/** The roles `m1.out` shows with the attribute REPLICATION (its column `repl`): the one superuser, and four more. */
export const THE_SUPERUSER = "supabase_admin";
export const HOLD_REPLICATION = ["dashboard_user", "postgres", "supabase_admin", "supabase_etl_admin", "supabase_replication_admin"] as const;

/**
 * The six event triggers of the bench (`m7g.out`: name, event, function, owner, each enabled `O`), as an
 * `event-trigger` line spells them — every function stands in the schema `extensions` (`m7g2.out`).
 */
export const EVENT_TRIGGERS = [
  "event-trigger issue_graphql_placeholder on sql_drop enabled O executes extensions.set_graphql_placeholder() owner supabase_admin",
  "event-trigger issue_pg_cron_access on ddl_command_end enabled O executes extensions.grant_pg_cron_access() owner supabase_admin",
  "event-trigger issue_pg_graphql_access on ddl_command_end enabled O executes extensions.grant_pg_graphql_access() owner supabase_admin",
  "event-trigger issue_pg_net_access on ddl_command_end enabled O executes extensions.grant_pg_net_access() owner supabase_admin",
  "event-trigger pgrst_ddl_watch on ddl_command_end enabled O executes extensions.pgrst_ddl_watch() owner supabase_admin",
  "event-trigger pgrst_drop_watch on sql_drop enabled O executes extensions.pgrst_drop_watch() owner supabase_admin",
] as const;
