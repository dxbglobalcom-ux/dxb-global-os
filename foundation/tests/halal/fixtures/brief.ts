import { expect } from "vitest";
import { opening, type Scene, type Row } from "../../birth/fixtures/scene.ts";
import { rejected, refusal } from "../../memory/fixtures/doors.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { still, watch } from "./watch.ts";

export async function stopped(w: Scene, args: Row, rule: string) {
  const fields = refusal("job_open", rule, await still(w, () => rejected(w.owner, opening(args))));
  expect(JSON.stringify(fields)).not.toMatch(/zorblat|quennit/i);
  return fields;
}

export async function retry(w: Scene, args: Row, answer: string, job: string | null = null) {
  await still(w, async () => expect(await one(w.owner, ...opening(args))).toEqual({ answer, job }));
}

// Compare counts as well as the contents of every table that must stay put.
// An observer, never the caller, sees each of these effects.
export async function beforeBrief(w: Scene) {
  const prior: Row = await watch(w);
  const sizes = await one(w.reader, `select
    array(select id from os.screenings order by id) ids, array(select id from os.events order by id) events,
    array(select id from realtime.messages order by id) messages, array(select id from os.alerts order by id) alerts,
    (select count(*)::int from os.screening_rulings) links`);
  return { prior, sizes };
}
type Before = Awaited<ReturnType<typeof beforeBrief>>;
export type Link = { ruling_id: string; term: number };

export async function links(w: Scene, id: string, answer: string, expected: Link[]) {
  const { rows } = await w.reader.query(`select what,answer,ruling_id,term from os.screening_rulings
    where screening_id=$1`, [id]);
  expect(rows).toHaveLength(expected.length);
  expect(rows).toEqual(expect.arrayContaining(expected.map(link => ({ what: "brief", answer, ...link }))));
}

export async function recorded(w: Scene, before: Before, args: Row, answer: "asked" | "refused",
  expected: Link[], at: string, digest?: string, client = args.company ? null : w.client) {
  const { prior, sizes } = before;
  const changes = ["screenings", "screening_rulings", "events", "messages"];
  if (answer === "asked") changes.push("alerts");
  const after: Row = await watch(w);
  for (const [table, value] of Object.entries(prior)) {
    if (!changes.includes(table)) expect(after[table], table).toEqual(value);
  }
  const row = await one(w.reader, "select * from os.screenings where id<>all($1::uuid[])", [sizes.ids]);
  expect(row).toEqual({
    id: expect.any(String), number: expect.any(String), what: "brief", answer, ruling_at: at, company_id: args.company ?? w.company,
    client_id: client, own: client === null, job_id: null, part_id: null, run_id: null,
    came_through: args.came_through, source_id: args.source, source_key: args.source_key,
    digest: digest ?? expect.stringMatching(/^[0-9a-f]{64}$/), follows: null, asked: null, about: null,
    screened_by: args.actor, screened_at: expect.any(Date),
  });
  await links(w, row.id, answer, expected);
  expect(await one(w.reader, "select count(*)::int n from os.screening_rulings"))
    .toEqual({ n: sizes.links + expected.length });
  const event = await one(w.reader, `select id,type,actor_id,company_id,client_id,job_id,part_id,run_id,payload,look_failed
    from os.events where id<>all($1::bigint[])`, [sizes.events]);
  expect(event).toEqual({ id: expect.any(String), type: "screen." + answer, actor_id: args.actor,
    company_id: row.company_id, client_id: client, job_id: null, part_id: null, run_id: args.run,
    payload: { screening: row.id, rulings: expected.length }, look_failed: null });
  expect((await w.reader.query("select event_id from os.alerts where id<>all($1::uuid[])", [sizes.alerts])).rows)
    .toEqual(answer === "asked" ? [{ event_id: event.id }] : []);
  const look = await one(w.reader, `select id,topic,event,private,extension,payload
    from realtime.messages where id<>all($1::uuid[])`, [sizes.messages]);
  expect(look).toEqual({ id: expect.any(String), topic: "os:company:" + row.company_id,
    event: "look", private: true, extension: "broadcast", payload: { id: look.id } });
  return row.id as string;
}

export async function hit(w: Scene, args: Row, answer: "asked" | "refused", expected: Link[],
  digest?: string, client?: string | null) {
  const { at } = await one(w.reader, "select max(number) at from os.rulings");
  const before = await beforeBrief(w);
  expect(await one(w.owner, ...opening(args))).toEqual({ answer, job: null });
  const id = await recorded(w, before, args, answer, expected, at, digest, client);
  await retry(w, args, answer);
  return id;
}

// All columns, including JSON, arrays and any future log. Report locations
// and counts only. No value from a row is sent back to the test process.
export async function locations(w: Scene, phrase: string) {
  const { rows } = await w.reader.query(`select format(
    'select %L as location, count(*)::int n from %I.%I r where strpos(lower(r.%I::text),lower($1))>0 having count(*)>0',
    n.nspname||'.'||c.relname||'.'||a.attname,n.nspname,c.relname,a.attname) as probe
    from pg_class c join pg_namespace n on n.oid=c.relnamespace join pg_attribute a on a.attrelid=c.oid
    where c.relkind in ('r','p') and a.attnum>0 and not a.attisdropped
      and (n.nspname='os' or (n.nspname='realtime' and c.relname='messages'))`);
  expect(rows.length).toBeGreaterThan(0);
  // Bound the depth of UNION ALL on a wide catalogue.
  const found = [];
  for (let i = 0; i < rows.length; i += 100) {
    const sql = rows.slice(i, i + 100).map(row => row.probe).join(" union all ");
    found.push(...(await w.reader.query(sql, [phrase])).rows);
  }
  expect(w.wakes.some(m => m.payload.toLowerCase().includes(phrase.toLowerCase()))).toBe(false);
  return found.sort((a, b) => a.location.localeCompare(b.location));
}
