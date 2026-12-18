import { expect } from "vitest";
import { check, open, opening, refusal, rejected, start } from "../../artifacts/fixtures/world.ts";
import { mail, opening as birth, use, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { call, one } from "../../runs/fixtures/stage.ts";
import { deny, unchanged } from "../fixtures/authority.ts";
import { pending } from "../fixtures/authority-release.ts";
import { delivery, passDelivery, readDelivery, request, slice, type Delivery } from "../fixtures/delivery.ts";

const submit = (d: Delivery) => call("action_request", d.run, "probe", d.artifact, d.previous, d.slice);

async function control(w: Scene, d: Delivery) {
  await unchanged(w, () => transaction(w.engine, async () => {
    expect(Object.values(await one(w.engine, ...submit(d)))).toEqual([expect.any(String)]);
  }));
}

const signature = "os.outward_missing(text,uuid)";

// The work snapshot includes desk reads. Compare the reference rows, guards,
// grants and absence of the temporary helper as well, from another connection.
async function references(w: Scene) {
  return one(w.reader, `select
    (select jsonb_agg(to_jsonb(r) order by r.effect) from os.action_rules r) rules,
    (select jsonb_agg(to_jsonb(h) order by h.slug) from os.action_handlers h) handlers,
    (select jsonb_agg(jsonb_build_array(c.relname,c.relacl,t.tgname,t.tgenabled) order by c.relname,t.tgname)
      from pg_class c left join pg_trigger t on t.tgrelid=c.oid where c.relnamespace='os'::regnamespace
        and c.relname in ('action_rules','action_handlers','desk_reads')) guards,
    (select pg_get_constraintdef(oid) from pg_constraint where conrelid='os.relationships'::regclass
      and conname='relationships_client_check') client_check,
    (select count(*)::int from os.relationships where kind='client' and ends_at is not null) ended_clients,
    to_regprocedure($1)::text helper`, [signature]);
}

async function missing(w: Scene, d: Delivery, condition: string, reason: string) {
  const prior = await references(w);
  expect(prior.helper).toBeNull();
  await control(w, d);
  // Only the fixed fixture changes require owner rights. The real
  // service calls action_request itself, in the same discarded transaction.
  await w.owner.query("begin");
  try {
    await w.owner.query(`create function os.outward_missing(fact text, reviewed_slice uuid) returns integer
      language plpgsql security definer set search_path=pg_catalog,pg_temp as $probe$
      declare changed integer;
      begin
        case fact
          when 'rule' then
            alter table os.action_rules disable trigger user;
            delete from os.action_rules where effect='delivery';
          when 'handler' then
            alter table os.action_handlers disable trigger user;
            delete from os.action_handlers where slug='test';
          when 'relationship' then
            alter table os.relationships drop constraint relationships_client_check;
            update os.relationships r set ends_at=clock_timestamp()
              from os.desk_reads s join os.job_births b on b.job_id=s.job_id
             where s.slice_key=reviewed_slice and r.id=b.client_id and r.kind='client';
          when 'slice' then
            alter table os.desk_reads disable trigger user;
            update os.desk_reads set slice_key=null,event_at=null where slice_key=reviewed_slice;
        end case;
        get diagnostics changed = row_count;
        return changed;
      end $probe$;
      revoke all on function ${signature} from public;
      grant execute on function ${signature} to os_engine`);
    expect(await one(w.owner, `select p.proowner::regrole::text as owner,
      array(select a.grantee::regrole::text from aclexplode(p.proacl) a
        where a.grantee<>p.proowner or a.is_grantable) as grantees
      from pg_proc p where p.oid=to_regprocedure($1)`, [signature]))
      .toEqual({ owner: "os_owner", grantees: ["os_engine"] });
    await w.owner.query("commit");
  } finally { await w.owner.query("rollback"); }
  try {
    const result = await unchanged(w, () => transaction(w.engine, async () => {
      expect(await one(w.engine, "select session_user,current_user,os.fn_actor() actor"))
        .toEqual({ session_user: "os_engine", current_user: "os_engine", actor: w.service });
      expect(await one(w.engine, ...call("outward_missing", condition, d.slice))).toEqual({ outward_missing: 1 });
      return rejected(w.engine, submit(d));
    }));
    refusal("action_request", reason, result);
  } finally {
    await w.owner.query("drop function " + signature);
    expect(await references(w)).toEqual(prior);
  }
  await control(w, d);
}

export function classifier(test: Step) {
  // Before the first request on this instance. Never remove a referenced
  // rule, commit a missing row or change the service's catalogue grants.
  check(test, "B7 Neither a missing locked rule nor a missing handler falls through to the harmless effect", async w => {
    const d = await delivery(w);
    await missing(w, d, "rule", "action.no_rule");
    await missing(w, d, "handler", "action.no_handler");
    await missing(w, d, "slice", "action.desk_moved");
    await pending(w, await request(w, d, "probe"));
  });

  check(test, "B10 Another client’s channel, a different seat and a substitute worker cannot speak for the owner", async w => {
    const other = await use(w, w.neighbour);
    await deny(w, birth({ ...mail(w), use: other }), "birth.channel_not_theirs", w.owner);
    const { job } = await start(w);
    const gate = { origin: "class", rule: "client.approval", seat_role: w.seat };
    await deny(w, opening(w, job, { ...gate, seat_role: w.otherSeat }), "22023", w.owner);
    await deny(w, opening(w, job, { ...gate, agent: w.otherAgent }), "22023", w.owner);
    const part = await open(w, job, { ...gate, agent: w.agent });
    expect(await one(w.reader, "select agent_id,seat_role_id from os.parts where id=$1", [part]))
      .toEqual({ agent_id: w.agent, seat_role_id: w.seat });
  });

  check(test, "B11 Only the owner gate may submit the reviewed version", async w => {
    const d = await readDelivery(w);
    await deny(w, submit({ ...d, slice: await slice(w, d.run) }), "action.not_owner");
    await pending(w, await request(w, await passDelivery(w, d), "probe"));
  });

  for (const role of ["reader", "staff", "manager", "owner"]) {
    check(test, "B8 Only the assigned sending-capable use counts despite another open use / " + role, async w => {
      w.use = await use(w, w.client, { role });
      const d = await delivery(w);
      if (role === "reader") await deny(w, submit(d), "action.no_route");
      else {
        const q = await request(w, d, "probe");
        expect(await one(w.reader, "select use_id from os.action_requests where id=$1", [q.request])).toEqual({ use_id: w.use });
        await pending(w, q);
      }
    });
  }

  for (const which of ["authority", "relationship", "use", "deal", "erased", "absent"] as const) {
    check(test, "B9 A historical birth cannot replace a live recipient / " + which, async w => {
      const d = await delivery(w);
      const change: Record<Exclude<typeof which, "relationship">, [string, string]> = {
        authority: ["contact_authorities set ends_at=clock_timestamp()", w.authority],
        use: ["channel_uses set ends_at=clock_timestamp()", w.use],
        deal: ["deals set ends_at=clock_timestamp()", w.deal],
        erased: ["contacts set name=null,email=null,erased_at=clock_timestamp()", w.contact],
        absent: ["contacts set email=null", w.contact],
      };
      if (which === "relationship") {
        // First prove the standing law, then isolate the independent
        // route check in the discarded engine transaction (birth G2).
        const ended = await unchanged(w, () => rejected(w.owner,
          ["update os.relationships set ends_at=clock_timestamp() where id=$1", [w.client]]));
        expect(ended).toMatchObject({ code: "23514", constraint: "relationships_client_check" });
        await missing(w, d, "relationship", "action.authority");
        return;
      }
      // The exact same statement succeeds and is rolled back with the route intact.
      await control(w, d);
      const [sql, id] = change[which];
      await one(w.owner, "update os." + sql + " where id=$1 returning id", [id]);
      await deny(w, submit(d), which === "erased" || which === "absent" ? "action.no_route" : "action.authority");
    });
  }
}
