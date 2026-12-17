import { expect } from "vitest";
import { insert, one, ready, take } from "../../runs/fixtures/stage.ts";
import { add, bookRow, born, channel, check, deal, mail, put, source, type Step } from "../fixtures/scene.ts";
import { primary, refuses, tries } from "../fixtures/table-probes.ts";

const blank = "\u00ad\u061c\u180e\u202f\ufeff\u200b\t\n";
const signed = "2021-01-01T00:00:00Z";
const later = "2021-06-01T00:00:00Z";
const future = "9999-12-31T23:59:59Z";

export function tableRows(test: Step) {
  check(test, "T Deal scope, words, tiers, due years and finite signing interval", async w => {
    const row = { id: w.id(), company_id: w.company, client_id: w.client, job_type_id: w.type,
      output: "A", done: "B", measure: "C", signed_at: signed, value_tier: "normal" };
    const bad = tries(w, "deals", row);
    await bad("_client_fkey", { client_id: w.foreign });
    await bad("_job_type_fkey", { job_type_id: w.missing });
    for (const column of ["output", "done", "measure"]) {
      for (const words of ["", blank, "a".repeat(1001)]) await bad("_words_check", { [column]: words });
    }
    await bad("_value_tier_check", { value_tier: "vip" });
    // The last second of 1999 and of 9999 UTC falls in the next local year.
    await w.owner.query("set timezone='Pacific/Chatham'");
    for (const due_at of ["1999-12-31T23:59:59Z", "10000-01-01 00:00:00+00", "infinity", "-infinity"]) {
      await bad("_due_at_check", { due_at });
    }
    await bad("_times_check", { signed_at: "-infinity" });
    await bad("_times_check", { signed_at: "infinity" });
    for (const ends_at of [signed, "2001-01-01T00:00:00Z", "infinity"]) await bad("_times_check", { ends_at });
    const text = "🌐".repeat(1000);
    await put(w, "deals", { ...row, value_tier: "simple", output: text, done: text, measure: text, due_at: future });
    await put(w, "deals", { ...row, id: w.id(), value_tier: "valuable", due_at: "2000-01-01T00:00:00Z", ends_at: later });
    await bad(await primary(w, "deals"), { client_id: w.neighbour });
  });

  check(test, "G External means one contact and nothing else", async w => {
    const contact_id = await add(w, "contacts", { party_id: w.party, name: "One" });
    const row = { id: w.id(), kind: "external", contact_id };
    const bad = tries(w, "principals", row);
    for (const changes of [{ login: w.slug }, { sign_in: w.id() }, { agent_id: w.otherAgent },
      { contact_id: null }, { kind: "human" }, { kind: "service", login: w.slug },
      { kind: "agent", agent_id: w.otherAgent }]) {
      await bad("_stands_for_check", changes);
    }
    await bad("_contact_fkey", { contact_id: w.missing });
    await tries(w, "contact_authorities", { id: w.id(), contact_id: w.missing, relationship_id: w.client,
      party_id: w.party })("_contact_fkey");
    await put(w, "principals", row);
    const unique = await one(w.reader, `select i.relname as conname from pg_index x join pg_class i on i.oid=x.indexrelid
      where indrelid='os.principals'::regclass and indisvalid and indisunique and indnkeyatts=1
        and indpred is null and pg_get_indexdef(indexrelid,1,true)='contact_id'`);
    await bad(unique.conname, { id: w.id() }, "23505");
    await refuses(w, ["update os.principals set contact_id=$1 where id=$2", [w.contact, row.id]], "23001");
  });

  check(test, "T The account and a subscriber name have separate scopes", async w => {
    const row = { id: w.id(), channel_id: w.channel, party_id: w.party, name: "ink-7" };
    const bad = tries(w, "message_sources", row);
    await bad("_party_fkey", { party_id: w.missing });
    await bad("_channel_fkey", { channel_id: w.missing });
    for (const name of ["", "-ink", "a--b", "ink-", "InK", "a_b"]) await bad("_name_check", { name });
    await bad("_party_check", { name: "account", channel_id: await channel(w) });
    await bad("_party_check", { party_id: null });
    await put(w, "message_sources", row);
    await bad("_name_key", { id: w.id() });
    await bad(await primary(w, "message_sources"), { channel_id: await channel(w) });
    await put(w, "message_sources", { ...row, id: w.id(), channel_id: await channel(w) });
  });

  check(test, "T Type parts and their earlier places obey the named checks and keys", async w => {
    const row = { job_type_id: w.type, place: 20, kind: "work", origin: "own", rule: null,
      mandatory: true, lane: "studio", cap: 1, seat_role_id: null, headline: "Task", body: "Make" };
    const fixed = { origin: "class", rule: "design.check", seat_role_id: w.otherSeat };
    const bad = tries(w, "job_type_parts", row);
    await bad("_job_type_fkey", { job_type_id: w.missing });
    await bad("_seat_role_fkey", { ...fixed, seat_role_id: w.missing });
    await bad("_place_check", { place: 0 });
    await bad("_place_check", { place: 21 });
    await bad("_kind_check", { kind: "draft" });
    await bad("_origin_check", { origin: "called", seat_role_id: w.seat });
    await bad("_rule_check", { rule: "own" });
    for (const rule of [null, "", "a..b", "A", "a".repeat(65)]) await bad("_rule_check", { ...fixed, rule });
    await bad("_mandatory_check", { ...fixed, mandatory: false });
    await bad("_mandatory_check", { kind: "check", mandatory: false });
    await bad("_seat_check", { seat_role_id: w.seat });
    await bad("_seat_check", { ...fixed, seat_role_id: null });
    await bad("_lane_check", { lane: "table" });
    await bad("_cap_check", { cap: 0 });
    for (const headline of ["", " A", "A\nB", "A\u200b", "a".repeat(201)]) await bad("_spec_check", { headline });
    for (const body of ["", blank, "a".repeat(8001)]) await bad("_spec_check", { body });
    await put(w, "job_type_parts", { ...row, ...fixed, rule: "a".repeat(64),
      headline: "🌐".repeat(200), body: "🌐".repeat(8000) });
    await bad(await primary(w, "job_type_parts"));
    const need = { job_type_id: w.type, place: 20, needs_place: 1 };
    const reject = tries(w, "job_type_part_needs", need);
    await reject("_older_check", { place: 1 });
    await reject("_older_check", { place: 1, needs_place: 20 });
    await reject("_part_fkey", { place: 19 });
    await reject("_needs_fkey", { needs_place: 19 });
    await put(w, "job_type_part_needs", need);
    await reject(await primary(w, "job_type_part_needs"));
  });

  check(test, "T Book needs bind the wall and reach in their signing transaction", async w => {
    const book_id = w.id();
    const seat = await add(w, "seat_roles", { slug: w.id(), name: "Read", does: "Read", wall: "unwalled" });
    const tool = await add(w, "tools", { slug: "file_" + w.slug.replaceAll("-", "_"), reach: "machine" });
    const row = { book_id, seat_role_id: w.seat, seat_role_wall: "walled", tool_id: w.tool, tool_reach: "door" };
    await w.owner.query("begin");
    try {
      await bookRow(w, book_id, 2);
      const bad = tries(w, "book_tools", row);
      const cases = [
        ["_seat_role_fkey", { seat_role_wall: "unwalled" }],
        ["_tool_id_fkey", { tool_reach: "machine" }],
        ["_wall_check", { seat_role_id: seat, seat_role_wall: "unwalled", tool_id: tool, tool_reach: "machine" }],
        ["_book_id_fkey", { book_id: w.missing }],
      ] as const;
      for (const [constraint, changes] of cases) {
        await w.owner.query("savepoint probe");
        try { await bad(constraint, changes); }
        finally { await w.owner.query("rollback to probe"); }
      }
      await put(w, "book_tools", row);
      await put(w, "book_tools", { ...row, seat_role_id: w.otherSeat });
      await put(w, "book_tools", { ...row, tool_id: tool, tool_reach: "machine" });
      await bad(await primary(w, "book_tools"));
    } finally { await w.owner.query("rollback"); }
  });

  check(test, "T First terms and card are unique, runless, with a body required for terms", async w => {
    const first = await ready(w);
    const run = await take(w, first.part);
    const row = { job_id: first.job, number: 1, request_id: w.id(), actor_id: w.worker, written_at: signed,
      closes: false, kind: "terms", headline: "Data", body: "Terms" };
    const bad = tries(w, "desk_entries", row);
    await bad("_body_check", { body: null });
    await bad("_kind_check", { kind: "mystery", run_id: run, from_part_id: first.part });
    for (const kind of ["terms", "card"]) {
      await bad("_run_check", { kind, run_id: run, from_part_id: first.part });
      await bad("_body_check", { kind, body: blank });
    }
    await put(w, "desk_entries", row);
    await put(w, "desk_entries", { ...row, number: 2, request_id: w.id(), kind: "card", body: null });
    for (const kind of ["terms", "card"]) {
      await bad("_one_" + kind + "_idx", { number: 3, request_id: w.id(), kind });
      const read = { job_id: first.job, part_id: first.part, run_id: run, what: "headlines", desk_at: 2, entries: 1,
        characters: 4, section: kind, read_at: signed };
      await tries(w, "desk_reads", read)("_shape_check", { section: "foreign" });
      await put(w, "desk_reads", read);
    }
  });

  check(test, "T Fixed deals, contacts and channels, kept deals, sources and births", async w => {
    const contact = await add(w, "contacts", { party_id: w.party, name: "No authority" });
    const other = await add(w, "parties", { kind: "organisation", name: "Elsewhere" });
    // A single statement deleting and putting the same key back would
    // pass NO ACTION. There is only one dependent row in each probe.
    await refuses(w, [`with old as (delete from os.contacts where id=$1 returning *)
      insert into os.contacts(id,party_id,name) select id,party_id,'Another' from old`, [w.contact]],
    "23503", "contact_authorities_contact_fkey");
    const used = await channel(w);
    await add(w, "channel_uses", { company_id: w.company, channel_id: used, serves: "own", role: "owner" });
    await refuses(w, [`with old as (delete from os.channels where id=$1 returning *)
      insert into os.channels(id,platform,platform_ref,kind,holder_company_id)
      select id,'web',platform_ref,'site',holder_company_id from old`, [used]], "23503", "channel_uses_channel_id_fkey");
    const account = await channel(w);
    const numbered = await source(w, w.channel, w.party);
    const changes = { id: w.id(), channel_id: account, name: "renamed", party_id: other };
    for (const [name, value] of Object.entries(changes)) {
      const error = await refuses(w, ["update os.message_sources set " + name + "=$2 where id=$1", [numbered, value]], "23001");
      expect(error.message).toContain("os.fn_keep: os.message_sources ");
    }
    const columns = [
      ["contacts", contact, { id: w.id(), party_id: other }],
      ["channels", account, { id: w.id(), platform: "web" }],
      ["deals", w.deal, { id: w.id(), client_id: w.neighbour, job_type_id: w.otherType, output: "Other",
        done: "Other", measure: "Other", value_tier: "simple", due_at: future, signed_at: later, ends_at: future }],
    ] as const;
    for (const [table, id, fields] of columns) {
      for (const [name, value] of Object.entries(fields)) {
        const err = await refuses(w, ["update os." + table + " set " + name + "=$2 where id=$1", [id, value]], "23001");
        expect(err.message).toMatch(/^os\.fn_fixed:/);
      }
    }
    const change = "update os.deals set ends_at=$2 where id=$1";
    await refuses(w, ["update os.deals set company_id=$2,client_id=$3 where id=$1",
      [w.deal, w.otherCompany, w.foreign]], "23001");
    await refuses(w, insert("deals", { id: w.id(), company_id: w.company, client_id: w.client, job_type_id: w.type,
      output: "Ink", done: "Dry", measure: "Watch", value_tier: "normal", signed_at: signed, ends_at: future }), "23001");
    expect((await w.owner.query(change, [w.deal, later])).rowCount).toBe(1);
    for (const end of [null, "2022-01-01T00:00:00Z"]) await refuses(w, [change, [w.deal, end]], "23001");
    const job = await born(w, { ...mail(w), deal: await deal(w) });
    await refuses(w, ["update os.job_births set source_key=$2 where job_id=$1", [job, w.id()]], "23001");
    await refuses(w, ["delete from os.job_births where job_id=$1", [job]], "23001");
    for (const table of ["job_births", "deals", "message_sources"]) {
      for (const sql of ["delete from os." + table, "truncate os." + table + " cascade",
        ...(table === "job_births" ? ["update os.job_births set digest=null"] : []),
        ...(table === "message_sources" ? ["update os.message_sources set name=name where false"] : [])]) {
        const error = await refuses(w, [sql, []], "23001");
        expect(error.message).toContain("os.fn_keep: os." + table + " ");
      }
    }
  });
}
