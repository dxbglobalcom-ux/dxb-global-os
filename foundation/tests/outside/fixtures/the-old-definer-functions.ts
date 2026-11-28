// What piece 7b's cases judge the real chain's third file with (its SPEC §3 facts 2–5, §5 T1.4–T1.8): the 22 old
// SECURITY DEFINER functions the file closes to PUBLIC and the 16 roles it hands each to — written here by hand from
// the piece's measurements, never read from the database — the file's own text, the real chain as it stood before
// the file, and the ACL of every routine outside the new side read by a query of the test's own (piece 6c §7: a line
// of real.outside.txt is accepted with a case that reads the thing's final state itself, not the product's lines).
import { chainRoot } from "../../chain/fixtures/chain-on-disk.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { schemaFileOfTheFixture } from "../../snapshot/fixtures/the-chains.ts";
import { sortedByBytes } from "../../snapshot/fixtures/the-check.ts";

/** The real chain's third file: the first that changes anything outside os. */
export const THIRD_FILE = "0003-old-definer-functions-closed.sql";

/** Its text, read from db/schema when a case runs it by hand — as the wrong role, or a second time. */
export const thirdFileText = (): string => schemaFileOfTheFixture(THIRD_FILE).toString("utf8");

/** A root holding the real chain as it stood before its third file: 0001 and 0002, byte for byte, and no pass. */
export const rootBeforeTheThirdFile = (): string =>
  chainRoot(Object.fromEntries(["0001-roles.sql", "0002-os.sql"].map((name) => [name, schemaFileOfTheFixture(name)])));

/**
 * The 22 definer functions of the old application PUBLIC could execute on a fresh instance (SPEC §3 fact 3), each
 * by the identity pg_identify_object gives it — as a line of the outside text names it — in the order of their bytes.
 */
export const THE_22 = [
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
  "public.fn_setting_numeric(pg_catalog.text,numeric)",
  "public.fn_task_awaiting_approval_bridge()",
  "public.fn_workflow_delete_resolve_alerts()",
] as const;

/** The 16 roles that held EXECUTE on each of them through PUBLIC and are handed it by name (SPEC §3 fact 2), in the order of their bytes. */
export const THE_16 = [
  "anon",
  "authenticated",
  "authenticator",
  "dashboard_user",
  "pgbouncer",
  "postgres",
  "service_role",
  "supabase_admin",
  "supabase_auth_admin",
  "supabase_etl_admin",
  "supabase_functions_admin",
  "supabase_privileged_role",
  "supabase_read_only_user",
  "supabase_realtime_admin",
  "supabase_replication_admin",
  "supabase_storage_admin",
] as const;

/** The owner of the 22: its item stood in each function's default ACL before the file, so no line of the outside text adds it. */
export const THEIR_OWNER = "postgres";

/** The 15 whose item is new: an `added acl` line each, for each of the 22. */
export const THE_15 = THE_16.filter((role) => role !== THEIR_OWNER);

/**
 * A routine's ACL as the test reads it: whether pg_proc stores one, and the items of the stored one — or of the
 * owner's default where none is stored — each `<grantee> <privilege> option <t|f> by <grantor>`, sorted by bytes.
 */
export type RoutineAcl = { stored: boolean; items: string[] };

/** By the identity pg_identify_object gives each routine. */
export type RoutineAcls = Map<string, RoutineAcl>;

/** One of the 22 before the file: nothing stored, and the owner's default — PUBLIC and the owner may execute. */
export const OPEN_TO_PUBLIC: RoutineAcl = { stored: false, items: ["PUBLIC EXECUTE option f by postgres", "postgres EXECUTE option f by postgres"] };

/** One of the 22 after it: a stored ACL of exactly the 16, each EXECUTE alone, no grant option, granted by postgres — no item of PUBLIC. */
export const HANDED_TO_THE_16: RoutineAcl = { stored: true, items: THE_16.map((role) => `${role} EXECUTE option f by postgres`) };

// Every routine whose schema is neither os, os_chain nor one os_owner owns — the snapshot's own reading of the new
// side — one row an item; a routine whose stored ACL holds no item answers one row with no item.
const ROUTINE_ACLS = `
  select (pg_catalog.pg_identify_object('pg_catalog.pg_proc'::pg_catalog.regclass, p.oid, 0)).identity,
         p.proacl is not null,
         case when item.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(item.grantee)::text end
           || ' ' || item.privilege_type || ' option ' || (case when item.is_grantable then 't' else 'f' end)
           || ' by ' || pg_catalog.pg_get_userbyid(item.grantor)::text
    from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    left join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) item on true
   where n.nspname not in ('os', 'os_chain') and n.nspowner is distinct from pg_catalog.to_regrole('os_owner')`;

/** The ACL of every routine outside the new side, as the installer reads it from pg_proc now. */
export async function routineAclsOutside(): Promise<RoutineAcls> {
  const rows = await onTheInstance(async (client) => (await client.query({ text: ROUTINE_ACLS, rowMode: "array" })).rows as [string, boolean, string | null][]);
  const acls: RoutineAcls = new Map();
  for (const [routine, stored, item] of rows) {
    const acl = acls.get(routine) ?? { stored, items: [] };
    if (item !== null) acl.items.push(item);
    acls.set(routine, acl);
  }
  for (const acl of acls.values()) acl.items = sortedByBytes(acl.items);
  return acls;
}

const spelled = (acl: RoutineAcl | undefined): string => (acl === undefined ? "no such routine" : `${acl.stored ? "stored" : "default"} ${acl.items.join(", ")}`);

/** The routines whose ACL is not the same in the two readings — stored or not, and item for item — or that stand in one alone; sorted by bytes. */
export const differing = (before: RoutineAcls, after: RoutineAcls): string[] =>
  sortedByBytes([...new Set([...before.keys(), ...after.keys()])].filter((routine) => spelled(before.get(routine)) !== spelled(after.get(routine))));

/**
 * This text said as the owner of os, in a transaction that is rolled back however it ends: the message the server
 * refused it with, or "not refused".
 */
export const refusalToTheOwner = (sql: string): Promise<string> =>
  onTheInstance(async (client) => {
    await client.query("begin");
    try {
      await client.query("set local role os_owner");
      await client.query(sql);
      return "not refused";
    } catch (failure) {
      return failure instanceof Error ? failure.message : String(failure);
    } finally {
      await client.query("rollback");
    }
  });
