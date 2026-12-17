import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";

// Piece 14's SPEC §6.3 item 3 (Sol A2, Fable B4): every function of os keeps the house form of BUILD.md's rule for every
// door of os — read from the catalogue, none by name, so a door a later stage adds is held as the current ones are:
//   SECURITY DEFINER; its search_path setting exactly search_path=pg_catalog, pg_temp — another setting beside it is a
//   door's own (the rule: "a setting its work depends on is fixed by the door, by name"); no EXECUTE for PUBLIC — an ACL
//   never written stands for the built-in default, PUBLIC's EXECUTE among it; no grant option on it; and, where a role
//   that can log in holds EXECUTE (has_function_privilege — the superuser excepted, who holds every one), no argument
//   whose type is a pseudo-type (pg_type.typtype 'p', the polymorphic ones among them), a reg* type or refcursor — a
//   domain read to its base and an array to its element, so neither hides one.
// Who may call a door is a committed line of the snapshot, written by hand; a call and its refusal per door stays its
// piece's. Measured before it was written: piece 14's evidence/14fix-N-measured.out (M11, M12) and -2.out (M15).

const THE_JUDGEMENT = `
with recursive
doors as (
  select p.oid, p.oid::pg_catalog.regprocedure::pg_catalog.text as door, p.prosecdef as definer,
         (select pg_catalog.array_agg(setting) from pg_catalog.unnest(p.proconfig) setting where setting like 'search\\_path=%') as paths,
         coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner)) as acl,
         exists (select from pg_catalog.pg_roles r
                  where r.rolcanlogin and not r.rolsuper and pg_catalog.has_function_privilege(r.oid, p.oid, 'EXECUTE')) as a_login_calls,
         p.proargtypes::pg_catalog.oid[] as arguments
    from pg_catalog.pg_proc p
   where p.pronamespace = pg_catalog.to_regnamespace('os')
),
walked as (
  select d.oid, a.at, a.type as given, a.type as type
    from doors d cross join lateral pg_catalog.unnest(d.arguments) with ordinality a(type, at)
   where d.a_login_calls
  union all
  select w.oid, w.at, w.given, case when t.typtype = 'd' then t.typbasetype else t.typelem end
    from walked w join pg_catalog.pg_type t on t.oid = w.type
   where t.typtype = 'd' or (t.typcategory = 'A' and t.typelem <> 0)
),
offences as (
  select d.door, 'it is not SECURITY DEFINER' as offence from doors d where not d.definer
  union all
  select d.door, case when d.paths is null then 'no setting fixes its search_path'
                      else 'its setting ' || pg_catalog.array_to_string(d.paths, ' ') || ' is not search_path=pg_catalog, pg_temp' end
    from doors d where d.paths is distinct from array['search_path=pg_catalog, pg_temp']
  union all
  select d.door, 'PUBLIC may execute it' from doors d where exists (select from pg_catalog.aclexplode(d.acl) i where i.grantee = 0)
  union all
  select d.door, case when i.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(i.grantee)::pg_catalog.text end
                 || ' holds a grant option, given by ' || pg_catalog.pg_get_userbyid(i.grantor)::pg_catalog.text
    from doors d cross join lateral pg_catalog.aclexplode(d.acl) i where i.is_grantable
  union all
  select d.door, 'a login may call it, and argument ' || w.at::pg_catalog.text || ' is ' || pg_catalog.format_type(w.given, null)
                 || case when w.type = w.given then '' else ' (over ' || pg_catalog.format_type(w.type, null) || ')' end
    from walked w join doors d on d.oid = w.oid join pg_catalog.pg_type t on t.oid = w.type
   where t.typtype = 'p'
      or (t.typnamespace = pg_catalog.to_regnamespace('pg_catalog') and t.typname::pg_catalog.text like 'reg%')
      or t.oid = pg_catalog.to_regtype('pg_catalog.refcursor')
)
select d.door || ': ' || coalesce(o.offence, 'in the house form') as verdict
  from doors d left join offences o on o.door = d.door
 order by d.door collate "C", o.offence collate "C"`;

/**
 * The one judgement both cases share: for every function of os, `<function>: in the house form`, or one line for each
 * clause it breaks — by the function's text, then the clause's.
 */
export const doorsJudged = (client: Client): Promise<string[]> => columnOf(client, THE_JUDGEMENT);

/**
 * The house rule covers the fifty-seven doors and all five trigger functions of os.
 */
const THE_REAL_CHAINS_DOORS = [
  "os.artifact_ask(uuid,text,text,integer[]): in the house form",
  "os.artifact_check(uuid,integer,boolean,text): in the house form",
  "os.artifact_open(uuid,integer): in the house form",
  "os.artifact_put(uuid,text,integer,text,text): in the house form",
  "os.artifacts_read(uuid): in the house form",
  "os.attempt_end(uuid,text,text,bigint,bigint,bigint,bigint,numeric,text): in the house form",
  "os.attempt_start(uuid,uuid,uuid): in the house form",
  "os.broadcast(text,text,jsonb): in the house form",
  "os.call_end(uuid,text,text): in the house form",
  "os.call_start(uuid,uuid,integer): in the house form",
  "os.choice_decide(uuid,integer,text): in the house form",
  "os.desk_headlines(uuid,text,integer): in the house form",
  "os.desk_open(uuid,integer): in the house form",
  "os.desk_read(uuid,integer): in the house form",
  "os.desk_write(uuid,uuid,text,uuid,text,text,integer,boolean,integer[],text[],text[],integer[]): in the house form",
  "os.engine_start(): in the house form",
  "os.engine_sweep(bigint): in the house form",
  "os.fn_actor(): in the house form",
  "os.fn_answers(uuid): in the house form",
  "os.fn_answers_write(uuid,uuid): in the house form",
  "os.fn_approval_give(uuid,integer,uuid,boolean,text,uuid,uuid,uuid,text,text,timestamp with time zone): in the house form",
  "os.fn_artifacts(uuid): in the house form",
  "os.fn_book_signed(): in the house form",
  "os.fn_client_card(uuid,uuid): in the house form",
  "os.fn_desk_write(uuid,uuid,uuid,uuid,uuid,text,uuid,text,text,integer,boolean,integer[],text[],text[],integer[]): in the house form",
  "os.fn_event(text,uuid,uuid,uuid,uuid,uuid,uuid,jsonb,boolean): in the house form",
  "os.fn_first_parts(uuid,uuid,uuid,os.job_type_parts[],os.job_type_part_needs[]): in the house form",
  "os.fn_fixed(): in the house form",
  "os.fn_gate_met(uuid): in the house form",
  "os.fn_is_ceo(): in the house form",
  "os.fn_keep(): in the house form",
  "os.fn_look(text): in the house form",
  "os.fn_looks_secret(text): in the house form",
  "os.fn_memory_in_force(uuid,uuid,text,text): in the house form",
  "os.fn_memory_last(uuid,uuid,text,text): in the house form",
  "os.fn_moved(): in the house form",
  "os.fn_needs_unmet(uuid): in the house form",
  "os.fn_order_texts(uuid): in the house form",
  "os.fn_part_open(uuid,uuid,uuid,text,text,text,text,boolean,text,uuid,uuid,integer,uuid[],uuid[]): in the house form",
  "os.fn_ruling_signed(): in the house form",
  "os.fn_rulings_in_force(): in the house form",
  "os.fn_run_may_act(uuid): in the house form",
  "os.fn_run_over(uuid,text): in the house form",
  "os.fn_screen(text[],boolean): in the house form",
  "os.fn_screen_form(text): in the house form",
  "os.job_open(uuid,uuid,text,uuid,uuid,uuid,uuid,uuid,uuid,text,text,timestamp with time zone,text,text,text,text,text,text,timestamp with time zone,text,text[]): in the house form",
  "os.job_transition(uuid,text,uuid,text,uuid): in the house form",
  "os.liveness_beat(): in the house form",
  "os.memory_decide(uuid,boolean,text): in the house form",
  "os.memory_propose(uuid,uuid,text,text,integer,boolean,text,text,text,integer): in the house form",
  "os.memory_recall(uuid,text,text,text): in the house form",
  "os.needs_sweep(): in the house form",
  "os.order_read(uuid): in the house form",
  "os.part_transition(uuid,text,uuid,uuid): in the house form",
  "os.ruling_write(text,integer,text,text,boolean,boolean,text[],text[]): in the house form",
  "os.rulings_read(uuid): in the house form",
  "os.run_claim(text,bigint): in the house form",
  "os.run_end(uuid,text): in the house form",
  "os.run_renew(uuid): in the house form",
  "os.screen_decide(uuid,boolean,text): in the house form",
  "os.screen_report(uuid,text,bigint,text,text,text): in the house form",
  "os.verdict_write(uuid,uuid,integer,text,text): in the house form",
];

/** A planted function's head and body in the house form: a definer, its search path fixed as the rule says. */
const HOUSE = "language plpgsql security definer set search_path = pg_catalog, pg_temp as $f$ begin end $f$";
const VOID = "returns pg_catalog.void";

/** Each planted by the owner of os, each breaking one clause — or none, where the clause is seen to hold its limit. */
const PLANTED = [
  `create function os.planted_invoker() ${VOID} language plpgsql set search_path = pg_catalog, pg_temp as $f$ begin end $f$`,
  `create function os.planted_no_path() ${VOID} language plpgsql security definer as $f$ begin end $f$`,
  `create function os.planted_empty_path() ${VOID} language plpgsql security definer set search_path = '' as $f$ begin end $f$`,
  `create function os.planted_temp_first() ${VOID} language plpgsql security definer set search_path = pg_catalog as $f$ begin end $f$`,
  `create function os.planted_one_string() ${VOID} language plpgsql security definer set search_path to 'pg_catalog, pg_temp' as $f$ begin end $f$`,
  `create function os.planted_two_settings() ${VOID} language plpgsql security definer set search_path = pg_catalog, pg_temp set statement_timeout = '5s' as $f$ begin end $f$`,
  `create function os.planted_for_public() ${VOID} ${HOUSE}`,
  "grant execute on function os.planted_for_public() to public",
  `create function os.planted_grant_option() ${VOID} ${HOUSE}`,
  "grant execute on function os.planted_grant_option() to os_reader with grant option",
  `create function os.planted_any(x anyelement) ${VOID} ${HOUSE}`,
  "grant execute on function os.planted_any(anyelement) to os_engine",
  `create function os.planted_regclass(x pg_catalog.regclass) ${VOID} ${HOUSE}`,
  "grant execute on function os.planted_regclass(pg_catalog.regclass) to os_engine",
  `create function os.planted_regclasses(x pg_catalog.regclass[]) ${VOID} ${HOUSE}`,
  "grant execute on function os.planted_regclasses(pg_catalog.regclass[]) to os_engine",
  "create domain os.planted_relation as pg_catalog.regclass",
  `create function os.planted_domain(x os.planted_relation) ${VOID} ${HOUSE}`,
  "grant execute on function os.planted_domain(os.planted_relation) to os_engine",
  `create function os.planted_refcursor(x pg_catalog.refcursor) ${VOID} ${HOUSE}`,
  "grant execute on function os.planted_refcursor(pg_catalog.refcursor) to os_engine",
  // Granted to no one: no login may call it, so its argument is the owner's own affair.
  `create function os.planted_regclass_to_nobody(x pg_catalog.regclass) ${VOID} ${HOUSE}`,
  // The owner's default for functions put back to the built-in one: what it makes now is born with no ACL written.
  "alter default privileges for role os_owner grant execute on functions to public",
  `create function os.planted_born_open() ${VOID} ${HOUSE}`,
];

/** What the judgement says once PLANTED stands beside the real chain's functions, written out. */
const THE_VERDICTS_WITH_THE_PLANTED = [
  "os.artifact_ask(uuid,text,text,integer[]): in the house form",
  "os.artifact_check(uuid,integer,boolean,text): in the house form",
  "os.artifact_open(uuid,integer): in the house form",
  "os.artifact_put(uuid,text,integer,text,text): in the house form",
  "os.artifacts_read(uuid): in the house form",
  "os.attempt_end(uuid,text,text,bigint,bigint,bigint,bigint,numeric,text): in the house form",
  "os.attempt_start(uuid,uuid,uuid): in the house form",
  "os.broadcast(text,text,jsonb): in the house form",
  "os.call_end(uuid,text,text): in the house form",
  "os.call_start(uuid,uuid,integer): in the house form",
  "os.choice_decide(uuid,integer,text): in the house form",
  "os.desk_headlines(uuid,text,integer): in the house form",
  "os.desk_open(uuid,integer): in the house form",
  "os.desk_read(uuid,integer): in the house form",
  "os.desk_write(uuid,uuid,text,uuid,text,text,integer,boolean,integer[],text[],text[],integer[]): in the house form",
  "os.engine_start(): in the house form",
  "os.engine_sweep(bigint): in the house form",
  "os.fn_actor(): in the house form",
  "os.fn_answers(uuid): in the house form",
  "os.fn_answers_write(uuid,uuid): in the house form",
  "os.fn_approval_give(uuid,integer,uuid,boolean,text,uuid,uuid,uuid,text,text,timestamp with time zone): in the house form",
  "os.fn_artifacts(uuid): in the house form",
  "os.fn_book_signed(): in the house form",
  "os.fn_client_card(uuid,uuid): in the house form",
  "os.fn_desk_write(uuid,uuid,uuid,uuid,uuid,text,uuid,text,text,integer,boolean,integer[],text[],text[],integer[]): in the house form",
  "os.fn_event(text,uuid,uuid,uuid,uuid,uuid,uuid,jsonb,boolean): in the house form",
  "os.fn_first_parts(uuid,uuid,uuid,os.job_type_parts[],os.job_type_part_needs[]): in the house form",
  "os.fn_fixed(): in the house form",
  "os.fn_gate_met(uuid): in the house form",
  "os.fn_is_ceo(): in the house form",
  "os.fn_keep(): in the house form",
  "os.fn_look(text): in the house form",
  "os.fn_looks_secret(text): in the house form",
  "os.fn_memory_in_force(uuid,uuid,text,text): in the house form",
  "os.fn_memory_last(uuid,uuid,text,text): in the house form",
  "os.fn_moved(): in the house form",
  "os.fn_needs_unmet(uuid): in the house form",
  "os.fn_order_texts(uuid): in the house form",
  "os.fn_part_open(uuid,uuid,uuid,text,text,text,text,boolean,text,uuid,uuid,integer,uuid[],uuid[]): in the house form",
  "os.fn_ruling_signed(): in the house form",
  "os.fn_rulings_in_force(): in the house form",
  "os.fn_run_may_act(uuid): in the house form",
  "os.fn_run_over(uuid,text): in the house form",
  "os.fn_screen(text[],boolean): in the house form",
  "os.fn_screen_form(text): in the house form",
  "os.job_open(uuid,uuid,text,uuid,uuid,uuid,uuid,uuid,uuid,text,text,timestamp with time zone,text,text,text,text,text,text,timestamp with time zone,text,text[]): in the house form",
  "os.job_transition(uuid,text,uuid,text,uuid): in the house form",
  "os.liveness_beat(): in the house form",
  "os.memory_decide(uuid,boolean,text): in the house form",
  "os.memory_propose(uuid,uuid,text,text,integer,boolean,text,text,text,integer): in the house form",
  "os.memory_recall(uuid,text,text,text): in the house form",
  "os.needs_sweep(): in the house form",
  "os.order_read(uuid): in the house form",
  "os.part_transition(uuid,text,uuid,uuid): in the house form",
  "os.planted_any(anyelement): a login may call it, and argument 1 is anyelement",
  "os.planted_born_open(): PUBLIC may execute it",
  "os.planted_domain(os.planted_relation): a login may call it, and argument 1 is os.planted_relation (over regclass)",
  'os.planted_empty_path(): its setting search_path="" is not search_path=pg_catalog, pg_temp',
  "os.planted_for_public(): PUBLIC may execute it",
  "os.planted_grant_option(): os_reader holds a grant option, given by os_owner",
  "os.planted_invoker(): it is not SECURITY DEFINER",
  "os.planted_no_path(): no setting fixes its search_path",
  'os.planted_one_string(): its setting search_path="pg_catalog, pg_temp" is not search_path=pg_catalog, pg_temp',
  "os.planted_refcursor(refcursor): a login may call it, and argument 1 is refcursor",
  "os.planted_regclass(regclass): a login may call it, and argument 1 is regclass",
  "os.planted_regclass_to_nobody(regclass): in the house form",
  "os.planted_regclasses(regclass[]): a login may call it, and argument 1 is regclass[] (over regclass)",
  "os.planted_temp_first(): its setting search_path=pg_catalog is not search_path=pg_catalog, pg_temp",
  "os.planted_two_settings(): in the house form",
  "os.ruling_write(text,integer,text,text,boolean,boolean,text[],text[]): in the house form",
  "os.rulings_read(uuid): in the house form",
  "os.run_claim(text,bigint): in the house form",
  "os.run_end(uuid,text): in the house form",
  "os.run_renew(uuid): in the house form",
  "os.screen_decide(uuid,boolean,text): in the house form",
  "os.screen_report(uuid,text,bigint,text,text,text): in the house form",
  "os.verdict_write(uuid,uuid,integer,text,text): in the house form",
];

/** The judgement with PLANTED made by the owner of os in a transaction of the installer's, rolled back whatever happens. */
const judgedWithThePlanted = (): Promise<string[]> =>
  onTheInstance(async (installer) => {
    await installer.query("begin");
    try {
      await installer.query("set local role os_owner");
      for (const statement of PLANTED) await installer.query(statement);
      return await doorsJudged(installer);
    } finally {
      await installer.query("rollback");
    }
  });

export function everyDoorInTheHouseForm(aCase: Step): void {
  aCase("piece 14 §6.3 item 3: every function of os, read from the catalogue and none by name, keeps the house form — a definer, search_path=pg_catalog, pg_temp fixed, no EXECUTE for PUBLIC, no grant option, and where a login may call it no pseudo-type, reg* or refcursor argument: the real chain's sixty-two functions — its fifty-seven doors and five guards — each in the form", LOOK_MS, async () => {
    expect(await onTheInstance(doorsJudged)).toEqual(THE_REAL_CHAINS_DOORS);
  });

  aCase("Custom plans on the claim, both large desk reads and the versions", LOOK_MS, async () => {
    const settings = await onTheInstance((client) => columnOf(client, `
      select p.oid::pg_catalog.regprocedure::text || ' ' || setting
        from pg_catalog.pg_proc p cross join lateral pg_catalog.unnest(p.proconfig) setting
       where p.pronamespace = 'os'::pg_catalog.regnamespace
         and split_part(setting, '=', 1) = 'plan_cache_mode'
       order by p.proname collate "C"`));
    expect(settings).toEqual([
      "os.desk_headlines(uuid,text,integer) plan_cache_mode=force_custom_plan",
      "os.desk_read(uuid,integer) plan_cache_mode=force_custom_plan",
      "os.fn_artifacts(uuid) plan_cache_mode=force_custom_plan",
      "os.run_claim(text,bigint) plan_cache_mode=force_custom_plan",
    ]);
  });

  aCase("piece 14 §6.3 item 3: the same judgement goes red for each clause, on functions the owner of os plants in a transaction rolled back — not a definer; no search path fixed, an empty one, one without pg_temp, one that is a single quoted name; PUBLIC by a grant and by an ACL never written; a grant option; an anyelement, a regclass, a regclass[], a domain over regclass and a refcursor argument where a login may call it — and holds its limits: a second setting beside the right path, a regclass argument nobody may call; afterwards the real chain's sixty-two alone", LOOK_MS, async () => {
    expect(await judgedWithThePlanted()).toEqual(THE_VERDICTS_WITH_THE_PLANTED);
    expect(await onTheInstance(doorsJudged)).toEqual(THE_REAL_CHAINS_DOORS);
  });
}
