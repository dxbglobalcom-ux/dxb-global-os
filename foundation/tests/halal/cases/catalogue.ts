import { expect } from "vitest";
import { one } from "../../runs/fixtures/stage.ts";
import { check, type Step } from "../../birth/fixtures/scene.ts";
import { columns, tables, seedFree } from "../fixtures/columns.ts";

const keys = [
  "rulings PRIMARY KEY (id)", "rulings_number_key UNIQUE (number)", "rulings_version_key UNIQUE (key, version)",
  "rulings_before_fkey (key, before) REFERENCES os.rulings(key, version)",
  "rulings_actor_fkey (written_by) REFERENCES os.principals(id)",
  "ruling_terms PRIMARY KEY (ruling_id, number)", "ruling_terms_phrase_key UNIQUE (ruling_id, phrase, match)",
  "ruling_terms_ruling_fkey (ruling_id) REFERENCES os.rulings(id)",
  "screenings PRIMARY KEY (id)", "screenings_number_key UNIQUE (number)", "screenings_answer_key UNIQUE (id, answer)",
  "screenings_run_key UNIQUE (run_id)",
  "screenings_subject_key UNIQUE (id, job_id, artifact, manifest_hash, ruling_at)",
  "screenings_version_fkey (job_id, artifact, manifest_hash) REFERENCES os.artifacts(job_id, number, hash)",
  "screenings_read_fkey (job_id, part_id, delivery_run, artifact, manifest_hash, ruling_at, screened_by) " +
    "REFERENCES os.delivery_reads(job_id, part_id, run_id, artifact, manifest_hash, ruling_at, reader_id)",
  "screenings_ruling_at_fkey (ruling_at) REFERENCES os.rulings(number)",
  "screenings_run_fkey (job_id, part_id, run_id) REFERENCES os.runs(job_id, part_id, id)",
  "screenings_actor_fkey (screened_by) REFERENCES os.principals(id)",
  "screening_rulings PRIMARY KEY (screening_id, ruling_id)",
  "screening_rulings_screening_fkey (screening_id, answer) REFERENCES os.screenings(id, answer)",
  "screening_rulings_ruling_fkey (ruling_id) REFERENCES os.rulings(id)",
  "screening_rulings_term_fkey (ruling_id, term) REFERENCES os.ruling_terms(ruling_id, number)",
  "screening_answers PRIMARY KEY (screening_id)",
  "screening_answers_screening_fkey (screening_id, asked) REFERENCES os.screenings(id, answer)",
  "screening_answers_actor_fkey (decided_by) REFERENCES os.principals(id)",
];

export function catalogue(test: Step) {
  check(test, "T No seeds, five owned tables, generated fields, always-on guards and four event words", async w => {
    await seedFree(w);
    const { rows } = await w.reader.query(`select c.relname||'.'||a.attname||':'||
        case when c.relname='ruling_terms' and a.attname='number' and t.typname in ('int2','int4','int8')
          then 'integer' else t.typname::text end ||
        case when a.attgenerated='s' then '*' when a.attidentity='a' and a.attnotnull then '!'
          when a.attnotnull then '' else '?' end field
      from pg_attribute a join pg_class c on c.oid=a.attrelid join pg_type t on t.oid=a.atttypid
      where c.relnamespace='os'::regnamespace and c.relkind='r' and c.relowner='os_owner'::regrole
        and a.attnum>0 and not a.attisdropped and t.typnamespace='pg_catalog'::regnamespace and c.relname=any($1)`, [tables]);
    expect(rows.map(r => r.field).sort()).toEqual(Object.entries(columns).flatMap(([t, text]) =>
      text.split(" ").map(f => t + "." + f)).sort());
    expect(await one(w.reader, `select pg_get_expr(d.adbin,d.adrelid) as default_value
      from pg_attribute a join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
      where a.attrelid='os.rulings'::regclass and a.attname='signed_in'`))
      .toEqual({ default_value: "pg_current_xact_id()" });
    const guards = await w.reader.query(`select c.relname,t.tgname,p.proname,t.tgtype from pg_trigger t
      join pg_proc p on p.oid=t.tgfoid join pg_class c on c.oid=t.tgrelid
      where p.pronamespace='os'::regnamespace and c.relnamespace='os'::regnamespace
        and t.tgenabled='A' and t.tgqual is null and t.tgattr=''::int2vector`);
    for (const relname of tables) {
      expect(guards.rows).toContainEqual(expect.objectContaining({ relname, proname: "fn_keep", tgtype: 58 }));
    }
    for (const relname of ["rulings", "ruling_terms"]) {
      expect(guards.rows).toContainEqual({ relname, tgname: relname + "_signed", proname: "fn_ruling_signed", tgtype: 5 });
    }
    const words = ["ruling.written", "screen.refused", "screen.asked", "screen.answered"];
    expect((await w.reader.query("select slug from os.event_types where slug=any($1)", [words]))
      .rows.map(r => r.slug).sort()).toEqual(words.sort());
  });

  check(test, "T Ordered keys, restricted deletes, lookup and partial unique indexes", async w => {
    await w.reader.query("set search_path = pg_catalog, pg_temp");
    const { rows } = await w.reader.query(`select t.relname tab,c.conname,c.contype,c.convalidated,
        c.contype<>'f' or c.confdeltype='r' restricted,pg_get_constraintdef(c.oid) def
      from pg_constraint c join pg_class t on t.oid=c.conrelid where t.relnamespace='os'::regnamespace
        and t.relname=any($1) and c.contype in ('f','p','u')`, [tables]);
    for (const r of rows) expect(r.convalidated && r.restricted, r.conname).toBe(true);
    expect(rows.map(r => (r.contype === "p" ? r.tab : r.conname) + " " +
      r.def.replaceAll('"', "").replace(/^FOREIGN KEY /, "").split(/ ON | DEFERRABLE/)[0]).sort()).toEqual([...keys].sort());
    const deal = await one(w.reader, `select pg_get_constraintdef(oid) as def from pg_constraint
      where conrelid='os.job_births'::regclass and conname='job_births_deal_key' and contype='u'`);
    expect(deal.def.replaceAll('"', "").split(" DEFERRABLE")[0]).toBe("UNIQUE (deal_id, turn)");
    expect(await one(w.reader, `select atttypid::regtype::text as type,attnotnull from pg_attribute
      where attrelid='os.job_births'::regclass and attname='turn'`)).toEqual({ type: "integer", attnotnull: false });
    for (const [table, index, unique, fields] of [
      ["screenings", "screenings_delivery_idx", false, ["job_id", "artifact", "ruling_at", "number"]],
      ["screenings", "screenings_job_idx", false, ["job_id"]],
      ["screening_rulings", "screening_rulings_named_idx", true, ["screening_id"]],
      ["desk_entries", "desk_entries_one_answer_idx", true, ["job_id"]],
    ] as const) {
      const row = await one(w.reader, `select indisunique,pg_get_expr(indpred,indrelid) predicate,
        array(select pg_get_indexdef(indexrelid,i,true) from generate_series(1,indnkeyatts) i) fields
        from pg_index where indexrelid=$1::regclass and indrelid=$2::regclass and indisready and indisvalid`,
      ["os." + index, "os." + table]);
      expect(row.indisunique).toBe(unique);
      expect(row.fields).toEqual(fields);
      if (index === "screenings_delivery_idx") {
        expect((await w.reader.query(`select subject from (values('order'),('delivery')) s(subject)
          where ${row.predicate}`)).rows).toEqual([{ subject: "delivery" }]);
      } else if (unique) expect(row.predicate).toBeTypeOf("string");
      else expect(row.predicate).toBeNull();
      if (table === "screening_rulings") {
        const selected = await w.reader.query(`select id from (values
          (1,'passed',false,1), (2,'asked',false,1), (3,'asked',true,null),
          (4,'asked',true,1), (5,'refused',false,1), (6,'refused',true,1)
          ) links(id,answer,named,term) where ${row.predicate} order by id`);
        expect(selected.rows).toEqual([{ id: 3 }, { id: 4 }, { id: 6 }]);
      }
    }
  });
}

// Vary every nullable input independently, even where another CHECK would
// already refuse the row. Supply generated values as their inputs dictate.
const ids = (list: string) => list.split(" ").map(name =>
  " cross join (values(null::uuid),(gen_random_uuid())) opt_" + name + "(" + name + ")").join("");
const grids = {
  rulings: `select gen_random_uuid() id,1::bigint number,'zor'::text key,base,base+1 as version,nullif(base,0) as before,
    withdraws,covers,reach,refuses,gen_random_uuid() written_by,now() written_at,pg_current_xact_id() signed_in
    from (values(0),(1)) b(base) cross join (values(true),(false)) w(withdraws)
    cross join (values(null::boolean),(true),(false)) f(refuses)
    cross join (values(null::text),('zor')) c(covers) cross join (values(null::text),('client'),('own'),('all')) r(reach)`,
  ruling_terms: `select gen_random_uuid() ruling_id,1 number,'zor'::text phrase,'word'::text as match`,
  screenings: `select gen_random_uuid() id,1::bigint number,answer,1::bigint ruling_at,
    gen_random_uuid() job_id,gen_random_uuid() part_id,gen_random_uuid() run_id,
    about,quote,gen_random_uuid() screened_by,now() screened_at,subject,artifact,manifest_hash
    from (values('passed'),('asked'),('refused'),('other')) a(answer)
    cross join (values(null::text),('zor')) b(about)
    cross join (values(null::text),('torva')) q(quote)
    cross join (values('order'),('delivery'),('unknown')) s(subject)
    cross join (values(null::integer),(1)) v(artifact)
    cross join (values(null::text),(repeat('a',64))) h(manifest_hash)`,
  screening_rulings: `select gen_random_uuid() screening_id,gen_random_uuid() ruling_id,answer,named,term
    from (values('passed'),('asked'),('refused')) a(answer)
    cross join (values(true),(false)) n(named)
    cross join (values(null::int),(1)) t(term)`,
  screening_answers: `select gen_random_uuid() screening_id,'asked'::text asked,allowed,words,gen_random_uuid() decided_by,
    now() decided_at from (values(true),(false)) a(allowed) cross join (values(null::text),('zor')) w(words)`,
  desk_entries: `select gen_random_uuid() job_id,2 number,gen_random_uuid() request_id,kind,part_id,run_id,from_part_id,
    gen_random_uuid() actor_id,replaces,closes,'Zor'::text headline,body,now() written_at,not closes stands_open,
    case when replaces is not null then true end replaces_open
    from unnest(array['terms','card','brief','plan','spec','result','handover','note','decision','open_item','answer']) k(kind)
    cross join (values(true),(false)) c(closes)
    cross join (values(null::text),('zor'),('')) b(body)
    cross join (values(null::int),(1)) r(replaces)` + ids("part_id from_part_id run_id"),
  desk_reads: `select 1::bigint id,gen_random_uuid() job_id,gen_random_uuid() part_id,gen_random_uuid() run_id,
    what,1 desk_at,1 entries,1 characters,entry,section,budget,left_out,now() read_at, slice_key, event_at
    from (values('entry'),('slice'),('headlines')) w(what)
    cross join (values(null::int),(1)) e(entry)
    cross join (values(null::text),('answer'),('foreign')) s(section)
    cross join (values(null::int),(20000)) b(budget)
    cross join (values(null::int),(0)) l(left_out)
      cross join (values(null::uuid),(gen_random_uuid())) k(slice_key)
      cross join (values(null::bigint),(-1),(0),(1)) m(event_at)`,
};

export function checks(test: Step) {
  check(test, "T No check answers unknown for any subset of its nullable columns", async w => {
    for (const [table, grid] of Object.entries(grids)) {
      const result = await w.reader.query(`select conname,convalidated,pg_get_expr(conbin,conrelid) expression
        from pg_constraint where conrelid=$1::regclass and contype='c'`, ["os." + table]);
      expect(result.rows.length, table).toBeGreaterThan(0);
      for (const { conname, convalidated, expression } of result.rows) {
        expect(convalidated, conname).toBe(true);
        expect(await one(w.reader, "select count(*)::int n from (" + grid + ") " + table +
          " where (" + expression + ") is unknown"), conname).toEqual({ n: 0 });
      }
    }
  });
}
