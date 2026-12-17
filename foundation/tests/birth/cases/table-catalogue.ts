import { expect } from "vitest";
import { one } from "../../runs/fixtures/stage.ts";
import { check, type Step } from "../fixtures/scene.ts";

const columns = {
  deals: "id:uuid company_id:uuid client_id:uuid job_type_id:uuid output:text done:text measure:text " +
    "value_tier:text due_at:timestamptz? signed_at:timestamptz ends_at:timestamptz?",
  message_sources: "id:uuid channel_id:uuid name:text party_id:uuid?",
  job_births: "job_id:uuid company_id:uuid client_id:uuid? own:bool* came_through:text giver_id:uuid job_type_id:uuid " +
    "deal_id:uuid? turn:int4? source_id:uuid? use_id:uuid? channel_id:uuid? authority_id:uuid? contact_id:uuid? party_id:uuid? " +
    "source_key:text digest:text? said_at:timestamptz born_at:timestamptz",
  job_type_parts: "job_type_id:uuid place:integer kind:text origin:text rule:text? mandatory:bool lane:text " +
    "cap:int4 seat_role_id:uuid? headline:text body:text",
  job_type_part_needs: "job_type_id:uuid place:integer needs_place:integer",
  book_tools: "book_id:uuid tool_id:uuid seat_role_id:uuid",
};
const added = ["principals.contact_id:uuid?", "books.signed_in:xid8"];
const keys = [
  "deals PRIMARY KEY (id)",
  "deals_scope_key UNIQUE (id, company_id, client_id, job_type_id)",
  "deals_client_fkey (company_id, client_id) REFERENCES os.clients(company_id, id)",
  "deals_job_type_fkey (job_type_id) REFERENCES os.job_types(id)",
  "message_sources PRIMARY KEY (id)",
  "message_sources_name_key UNIQUE (channel_id, name)",
  "message_sources_channel_key UNIQUE (id, channel_id)",
  "message_sources_channel_fkey (channel_id) REFERENCES os.channels(id)",
  "message_sources_party_fkey (party_id) REFERENCES os.parties(id)",
  "principals_contact_fkey (contact_id) REFERENCES os.contacts(id)",
  "principals_id_contact_key UNIQUE (id, contact_id)",
  "contact_authorities_contact_fkey (contact_id, party_id) REFERENCES os.contacts(id, party_id)",
  "contact_authorities_person_key UNIQUE (id, contact_id, party_id)",
  "channel_uses_channel_id_fkey (channel_id) REFERENCES os.channels(id)",
  "channel_uses_channel_key UNIQUE (id, channel_id)",
  "jobs_given_key UNIQUE (id, came_through, giver_id, job_type_id)",
  "job_births PRIMARY KEY (job_id)",
  "job_births_job_fkey (company_id, job_id) REFERENCES os.jobs(company_id, id)",
  "job_births_job_own_fkey (job_id, own) REFERENCES os.jobs(id, own)",
  "job_births_job_client_fkey (job_id, client_id) REFERENCES os.jobs(id, client_id)",
  "job_births_given_fkey (job_id, came_through, giver_id, job_type_id) REFERENCES os.jobs(id, came_through, giver_id, job_type_id)",
  "job_births_deal_key UNIQUE (deal_id, turn)",
  "job_births_job_deal_key UNIQUE (job_id, deal_id)",
  "job_births_deal_fkey (deal_id, company_id, client_id, job_type_id) REFERENCES os.deals(id, company_id, client_id, job_type_id)",
  "job_births_message_source_fkey (source_id, channel_id) REFERENCES os.message_sources(id, channel_id)",
  "job_births_use_fkey (company_id, use_id) REFERENCES os.channel_uses(company_id, id)",
  "job_births_channel_fkey (use_id, channel_id) REFERENCES os.channel_uses(id, channel_id)",
  "job_births_authority_fkey (authority_id, client_id) REFERENCES os.contact_authorities(id, relationship_id)",
  "job_births_contact_fkey (authority_id, contact_id, party_id) REFERENCES os.contact_authorities(id, contact_id, party_id)",
  "job_births_giver_fkey (giver_id, contact_id) REFERENCES os.principals(id, contact_id)",
  "job_births_source_key UNIQUE NULLS NOT DISTINCT (came_through, source_id, source_key)",
  "job_type_parts PRIMARY KEY (job_type_id, place)",
  "job_type_parts_job_type_fkey (job_type_id) REFERENCES os.job_types(id)",
  "job_type_parts_seat_role_fkey (seat_role_id) REFERENCES os.seat_roles(id)",
  "job_type_part_needs PRIMARY KEY (job_type_id, place, needs_place)",
  "job_type_part_needs_part_fkey (job_type_id, place) REFERENCES os.job_type_parts(job_type_id, place)",
  "job_type_part_needs_needs_fkey (job_type_id, needs_place) REFERENCES os.job_type_parts(job_type_id, place)",
  "book_tools PRIMARY KEY (book_id, seat_role_id, tool_id)",
  "book_tools_book_id_fkey (book_id) REFERENCES os.books(id)",
  "book_tools_seat_role_fkey (seat_role_id) REFERENCES os.seat_roles(id)",
  "book_tools_tool_id_fkey (tool_id) REFERENCES os.tools(id)",
];

// The flag is "always", not just "enabled". A restored row must meet
// exactly the same trigger as a write from an ordinary connection.
const fixed: Record<string, string> = {
  deals: "id company_id client_id job_type_id output done measure value_tier due_at signed_at end=ends_at",
  principals: "id kind login agent_id contact_id",
  channels: "id platform",
  contacts: "id party_id",
  books: "id job_type_id version path hash signed_in",
};
const guards = [
  "deals deals_fixed fn_fixed 21", "deals deals_kept fn_keep 42",
  "principals principals_fixed fn_fixed 17", "channels channels_fixed fn_fixed 17",
  "contacts contacts_fixed fn_fixed 17", "books books_fixed fn_fixed 17",
  "books books_signed fn_book_signed 5",
  "book_tools book_tools_signed fn_book_signed 5", "book_tools book_tools_kept fn_keep 58",
  "job_births * fn_keep 58", "message_sources message_sources_kept fn_keep 58",
];

export function tableCatalogue(test: Step) {
  check(test, "T Columns, generated fields, guard operations and new event words", async w => {
    const { rows } = await w.reader.query(`select c.relname||'.'||a.attname||':'||
        case when a.attname in ('place','needs_place') and t.typname in ('int2','int4','int8')
          then 'integer' else t.typname::text end ||
        case when a.attgenerated='s' then '*' when a.attnotnull then '' else '?' end field
      from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_type t on t.oid=a.atttypid
      where c.relnamespace='os'::regnamespace and c.relkind='r' and c.relowner='os_owner'::regrole
        and a.attnum>0 and not a.attisdropped and t.typnamespace='pg_catalog'::regnamespace
        and (c.relname=any($1) or (c.relname,a.attname) in (('principals','contact_id'),('books','signed_in')))`,
    [Object.keys(columns)]);
    expect(rows.map(r => r.field).sort()).toEqual([...added,
      ...Object.entries(columns).flatMap(([t, text]) => text.split(" ").map(f => t + "." + f))].sort());
    expect(await one(w.reader, `select pg_get_expr(d.adbin,d.adrelid) as default_value
      from pg_attribute a join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
      where a.attrelid='os.books'::regclass and a.attname='signed_in'`))
      .toEqual({ default_value: "pg_current_xact_id()" });
    const triggers = await w.reader.query(`select c.relname,t.tgname,p.proname,t.tgtype,t.tgargs from pg_trigger t
      join pg_proc p on p.oid=t.tgfoid join pg_class c on c.oid=t.tgrelid
      where p.pronamespace='os'::regnamespace and c.relnamespace='os'::regnamespace
        and t.tgenabled='A' and t.tgqual is null and t.tgattr=''::int2vector`);
    for (const expected of guards) {
      const [table, name, fn, operations] = expected.split(" ");
      const guard = triggers.rows.find(r => r.relname === table && (name === "*" || r.tgname === name)
        && r.proname === fn && r.tgtype === Number(operations));
      expect(guard, expected).toBeDefined();
      if (fn === "fn_fixed") {
        const args = guard!.tgargs.toString("utf8").split("\0").filter(Boolean);
        expect(args.sort(), table).toEqual(fixed[table].split(" ").sort());
      }
    }
    expect((await w.reader.query(`select tgname from pg_trigger
      where tgrelid='os.message_sources'::regclass and not tgisinternal`)).rows)
      .toEqual([{ tgname: "message_sources_kept" }]);
    const words = await w.reader.query("select slug from os.event_types where slug in ('job.opened','part.opened')");
    expect(words.rows.map(r => r.slug).sort()).toEqual(["job.opened", "part.opened"]);
  });

  check(test, "T Ordered primary, unique and foreign keys, delete restrictions and the open jobs index", async w => {
    await w.reader.query("set search_path = pg_catalog, pg_temp");
    const { rows } = await w.reader.query(`select t.relname tab,c.conname,c.contype,c.convalidated,
        c.contype<>'f' or c.confdeltype='r' restricted,pg_get_constraintdef(c.oid) def
      from pg_constraint c join pg_class t on t.oid=c.conrelid where t.relnamespace='os'::regnamespace
        and (t.relname=any($1) or c.conname=any($2)) and c.contype in ('f','p','u')`,
    [Object.keys(columns), keys.map(k => k.split(" ")[0])]);
    for (const r of rows) expect(r.convalidated && r.restricted, r.conname).toBe(true);
    expect(rows.map(r => (r.contype === "p" ? r.tab : r.conname) + " " +
      r.def.replaceAll('"', "").replace(/^FOREIGN KEY /, "").split(/ ON | DEFERRABLE/)[0]).sort()).toEqual([...keys].sort());

    // 0011 already had this key. Now its target carries a fixed guard.
    expect(await one(w.reader, `select conname,confdeltype as action from pg_constraint
      where conrelid='os.channel_uses'::regclass and confrelid='os.channels'::regclass
        and contype='f' and convalidated`)).toEqual({ conname: "channel_uses_channel_id_fkey", action: "r" });

    const idx = await one(w.reader, `select pg_get_expr(indpred,indrelid) predicate,
        array(select pg_get_indexdef(indexrelid,i,true) from generate_series(1,indnkeyatts) i) fields
      from pg_index where indexrelid='os.jobs_open_idx'::regclass and indrelid='os.jobs'::regclass
        and indisready and indisvalid and not indisunique`);
    expect(idx.fields).toEqual(["owner_id", "status"]);
    expect(idx.predicate).toBeTypeOf("string");
    const states = await w.reader.query(`select status from unnest($1::text[]) jobs(status) where ` + idx.predicate,
      [["received", "routed", "working", "waiting", "delivered", "closed", "cancelled", "failed"]]);
    expect(states.rows.map(r => r.status).sort()).toEqual(["received", "routed", "waiting", "working"]);
  });
}
