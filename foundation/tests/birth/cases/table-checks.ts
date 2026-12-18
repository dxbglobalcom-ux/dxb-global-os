import { expect } from "vitest";
import { one } from "../../runs/fixtures/stage.ts";
import { check, type Step } from "../fixtures/scene.ts";

// Independently vary every nullable input, not just rows the other constraints
// would accept. A generated column follows the inputs that determine it.
const maybe = (columns: string) => columns.split(" ").map(name =>
  " cross join (values(null::uuid),(gen_random_uuid())) as opt_" + name + "(" + name + ")").join("");
const grids = {
  deals: `select gen_random_uuid() id,gen_random_uuid() company_id,gen_random_uuid() client_id,
    gen_random_uuid() job_type_id,'Work'::text output,'Done'::text done,'Count'::text measure,
    'normal'::text value_tier,due_at,now() signed_at,ends_at
    from (values(null::timestamptz),(now())) d(due_at)
    cross join (values(null::timestamptz),(now()+interval '1 day')) e(ends_at)`,
  principals: `select gen_random_uuid() id,kind,login,sign_in,false is_ceo,agent_id,contact_id
    from (values('service'),('agent'),('human'),('external'),('unknown')) k(kind)
    cross join (values(null::text),('worker')) l(login)` + maybe("agent_id contact_id sign_in"),
  message_sources: `select gen_random_uuid() id,gen_random_uuid() channel_id,name,party_id
    from (values('account'),('firm')) n(name)` + maybe("party_id"),
  job_births: `select gen_random_uuid() job_id,gen_random_uuid() company_id,client_id,client_id is null as own,
    came_through,gen_random_uuid() giver_id,gen_random_uuid() job_type_id,deal_id,turn,source_id,use_id,channel_id,
    authority_id,contact_id,party_id,'42'::text source_key,digest,now() said_at,now() born_at
    from (values('client'),('ceo'),('clock'),('revenue'),('owner')) t(came_through)
    cross join (values(null::int),(0),(1)) r(turn)
    cross join (values(null::text),(repeat('0',64)),('bad')) d(digest)` +
    maybe("client_id deal_id source_id use_id channel_id authority_id contact_id party_id"),
  job_type_parts: `select gen_random_uuid() job_type_id,1 place,kind,origin,rule,mandatory,
    'seat'::text lane,1 cap,seat_role_id,'Title'::text headline,'Write'::text body
    from (values('own'),('class'),('called')) o(origin)
    cross join (values('work'),('check'),('walk'),('plan')) k(kind)
    cross join (values(true),(false)) m(mandatory)
    cross join (values(null::text),('ink'),('')) r(rule)` + maybe("seat_role_id"),
  job_type_part_needs: "select gen_random_uuid() job_type_id,2 place,1 needs_place",
  book_tools: "select gen_random_uuid() book_id,gen_random_uuid() tool_id,gen_random_uuid() seat_role_id",
  desk_entries: `select gen_random_uuid() job_id,2 number,gen_random_uuid() request_id,kind,part_id,run_id,from_part_id,
    gen_random_uuid() actor_id,replaces,closes,'Title'::text headline,body,now() written_at,not closes stands_open,
    case when replaces is not null then true end replaces_open
    from unnest(array['answer','terms','card','brief','plan','spec','result','handover','note','decision','open_item']) k(kind)
    cross join (values(true),(false)) c(closes)
    cross join (values(null::text),('body'),('')) b(body)
    cross join (values(null::int),(1)) r(replaces)` + maybe("part_id from_part_id run_id"),
  desk_reads: `select 1::bigint id,gen_random_uuid() job_id,gen_random_uuid() part_id,gen_random_uuid() run_id,
    what,1 desk_at,1 entries,1 characters,entry,section,budget,left_out,now() read_at, slice_key, event_at
    from (values('entry'),('slice'),('headlines')) w(what)
    cross join (values(null::int),(1)) e(entry)
    cross join (values(null::text),('terms'),('card'),('answer'),('foreign')) s(section)
    cross join (values(null::int),(20000)) b(budget)
    cross join (values(null::int),(0)) l(left_out)
      cross join (values(null::uuid),(gen_random_uuid())) k(slice_key)
      cross join (values(null::bigint),(-1),(0),(1)) m(event_at)`,
};

export function tableChecks(test: Step) {
  check(test, "T No new check answers unknown on any combination of empty columns", async w => {
    for (const [table, grid] of Object.entries(grids)) {
      // Only the stands-for check changed on principals. Its older login
      // check permits UNKNOWN for a null login and is not part of this file.
      const checks = await w.reader.query(`select conname,convalidated,pg_get_expr(conbin,conrelid) expression
        from pg_constraint where conrelid=$1::regclass and contype='c'
          and (conrelid<>'os.principals'::regclass or conname='principals_stands_for_check')`, ["os." + table]);
      // The book's wall test moved to the signing guard. Still exercise
      // every CHECK here if the server finds any on the three ids.
      if (table !== "book_tools") expect(checks.rows.length, table).toBeGreaterThan(0);
      for (const { conname, convalidated, expression } of checks.rows) {
        expect(convalidated, conname).toBe(true);
        const result = await one(w.reader, "select count(*)::int n from (" + grid + ") " + table +
          " where (" + expression + ") is unknown");
        expect(result, conname).toEqual({ n: 0 });
      }
    }
  });
}
