import { expect } from "vitest";
import {
  add, authority, born, check, deal, mail, order, own, type Row, type Scene, type Step, typeRow, use,
} from "../../birth/fixtures/scene.ts";
import { call, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { accept, transaction } from "../../memory/fixtures/doors.ts";
import { screeningFirst } from "../fixtures/first.ts";
import { writeRuling } from "../fixtures/rulings.ts";
import { ask, clearRun, decide, deny, master, report, seated, worker } from "../fixtures/answers.ts";
import { locations, retry, stopped } from "../fixtures/brief.ts";
import { still } from "../fixtures/watch.ts";

const roads = { mail, order, own };
const terms = { output: "Vora", done: "Lexti", measure: "Meyru" };
const brief = { words: "Kolven", headline: "Derlan" };

async function message(w: Scene, road: keyof typeof roads, field: string) {
  const given: Row = { ...brief };
  const owed: Row = { ...terms };
  if (field === "first") given.assumptions = ["Zorblat", "Vun", "Pol"];
  else if (field === "middle") given.assumptions = ["Zim", "Zorblat", "Pol"];
  else if (field === "last") given.assumptions = ["Zim", "Vun", "Zorblat"];
  else if (field in owed) owed[field] = "Zorblat";
  else given[field] = "Zorblat";
  return { ...roads[road](w), ...given, ...(road === "own" ? owed : { deal: await deal(w, owed) }) };
}

async function orderTexts(w: Scene, job: string, rows: [number, string, string][]) {
  const result = await still(w, () => w.owner.query(...call("fn_order_texts", job)));
  expect(result.fields.map(f => f.name)).toEqual(["place", "name", "words"]);
  expect(result.rows.map(r => [r.place, r.name, r.words])).toEqual(rows);
}

const basic: [number, string, string][] = [
  [1, "headline", "Derlan"], [2, "words", "Kolven"], [3, "output", "Vora"],
  [4, "done", "Lexti"], [5, "measure", "Meyru"],
];

export function intake(test: Step) {
  check(test, "B1 Empty, out of reach and last withdrawn close every road", async w => {
    await screeningFirst(w);
    const none = async (q: Row) => stopped(w, q, "birth.no_rulings");
    for (const road of Object.values(roads)) await none(road(w));
    await writeRuling(w.owner, "vulnex", [], { reach: "own" });
    await none(mail(w));
    await none(order(w));
    await writeRuling(w.owner, "vulnex", [], { base: 1, reach: "client" });
    await none(own(w));
    const original = { ...mail(w), deal: await deal(w) };
    const job = await born(w, original);
    await writeRuling(w.owner, "vulnex", [], { base: 2, withdraws: true });
    await retry(w, original, "again", job);
    await stopped(w, { ...mail(w), headline: null }, "22023");
    await stopped(w, { ...order(w), deal: original.deal }, "birth.deal_has_a_job");
    for (const road of Object.values(roads)) await none(road(w));
  });

  check(test, "B2 A planted phrase in an unrelated row is found by the catalogue scan", async w => {
    expect(await locations(w, "mavrin")).toEqual([]);
    await add(w, "parties", { kind: "organisation", name: "Tren Mavrin" });
    expect(await locations(w, "mavrin")).toEqual([{ location: "os.parties.name", n: 1 }]);
  });

  check(test, "B5 Each earlier refusal and committed replay precede birth.no_rulings", async w => {
    await screeningFirst(w);
    await writeRuling(w.owner, w.slug);
    const original = { ...mail(w), words: "Zavro" };
    const job = await born(w, original);
    await writeRuling(w.owner, w.slug, [], { base: 1, withdraws: true });
    const q = { ...mail(w), words: "ZORBLAT", deal: await deal(w) };
    const stop = (change: Row, rule: string) => stopped(w, { ...q, ...change }, rule);
    await stop({ headline: null }, "22023");
    await transaction(w.owner, async () => { await stop({}, "law.read_committed"); },
      "begin isolation level repeatable read");
    await stop({ said_at: "9999-01-01T00:00:00Z" }, "22023");
    await stopped(w, { ...own(w), words: q.words, came_through: "clock" }, "birth.door_closed");
    for (const field of ["source", "authority", "use", "actor"]) await stop({ [field]: w.missing }, "22023");
    await stop({ authority: await authority(w, { ends_at: q.said_at }) }, "birth.not_authorised");
    await stop({ use: await use(w, null, { ends_at: q.said_at }) }, "birth.channel_not_theirs");
    const noDeal = await stop({ deal: null }, "birth.no_commission");
    for (const id of [w.missing, await deal(w, { client_id: w.neighbour }),
      await deal(w, { ends_at: q.said_at }), await deal(w, { signed_at: "9999-01-01T00:00:00Z" })]) {
      expect(await stop({ deal: id }, "birth.no_commission")).toStrictEqual(noDeal);
    }
    await stop({ deal: await deal(w, { value_tier: "valuable" }) }, "birth.tier_closed");
    await stop({ source_key: original.source_key }, "birth.source_reused");
    await stop({ deal: original.deal }, "birth.deal_has_a_job");
    await stop({ deal: await deal(w) }, "birth.no_rulings");
    await retry(w, original, "again", job);
    const inside = { ...own(w), words: q.words };
    const empty = w.id();
    await typeRow(w, empty);
    await stopped(w, { ...inside, job_type: empty }, "birth.no_first_part");
    await transaction(w.owner, async () => {
      await one(w.owner, "delete from os.job_type_parts where job_type_id=$1 and place=1 returning place", [w.type]);
      await stopped(w, inside, "birth.no_screening");
    });
    await transaction(w.owner, async () => {
      await one(w.owner, "update os.agents set status='suspended' where id=$1 returning id", [w.agent]);
      await stopped(w, inside, "birth.no_master");
    });
  });

  for (const road of ["mail", "order", "own"] as const) {
    for (const field of ["headline", "words", "output", "done", "measure", "budget", "first", "middle", "last"]) {
      worker(test, "B3 A marked order opens only the screening seat / " + road + " / " + field, async w => {
        await writeRuling(w.owner, w.slug, [["zorblat", "word"]], { refuses: true });
        const q = await message(w, road, field);
        const before = await locations(w, "zorblat");
        expect(before.find(r => r.location === "os.ruling_terms.phrase")?.n).toBeGreaterThan(0);
        const { alerts } = await one(w.reader, "select array(select id from os.alerts order by id) alerts");
        const job = await born(w, q);
        expect(await one(w.reader, "select array(select id from os.alerts order by id) alerts")).toEqual({ alerts });
        expect((await w.reader.query("select rule,status from os.parts where job_id=$1 order by rule nulls last", [job])).rows)
          .toEqual([{ rule: "halal.screen", status: "ready" }, { rule: null, status: "waiting" }]);
        expect((await w.reader.query("select id from os.screenings where job_id=$1", [job])).rows).toEqual([]);
        expect((await w.reader.query("select id from os.runs where job_id=$1", [job])).rows).toEqual([]);
        expect((await w.reader.query("select type from os.events where job_id=$1 and type like 'screen.%'", [job])).rows)
          .toEqual([]);
        expect(await one(w.reader, "select turn from os.job_births where job_id=$1", [job]))
          .toEqual({ turn: road === "own" ? null : 1 });
        const column = field === "headline" ? "os.desk_entries.headline" : "os.desk_entries.body";
        const after = await locations(w, "zorblat");
        expect(after.filter(r => r.location !== column)).toEqual(before.filter(r => r.location !== column));
        expect(after.find(r => r.location === column)?.n).toBe(1 + (before.find(r => r.location === column)?.n ?? 0));
        await retry(w, q, "again", job);
      });
    }
  }

  worker(test, "B4 Optional texts disappear without gaps", async w => {
    await writeRuling(w.owner, w.slug);
    const q = { ...own(w), ...brief, ...terms };
    await orderTexts(w, await born(w, q), basic);
    await orderTexts(w, await born(w, { ...q, source_key: w.id(), budget: "Vorn" }), [
      ...basic, [6, "budget", "Vorn"],
    ]);
    await orderTexts(w, await born(w, { ...q, source_key: w.id(), assumptions: ["Zim", "Vun", "Zim"] }), [
      ...basic, [6, "assumption", "Zim"], [7, "assumption", "Vun"], [8, "assumption", "Zim"],
    ]);
  });

  worker(test, "B6 The initial brief and terms outlive replacements and his answer", async w => {
    const s = await seated(w, w.slug, { ...brief, deal: await deal(w, terms), budget: "Vorn", assumptions: ["Zim", "Vun"] });
    const expected: typeof basic = [...basic, [6, "budget", "Vorn"], [7, "assumption", "Zim"], [8, "assumption", "Vun"]];
    await orderTexts(w, s.job, expected);
    const id = await ask(w, s);
    expect(await decide(id, true, "Trelsi")).toEqual({ status: 200, body: "allowed" });
    await orderTexts(w, s.job, expected);
    // As in piece 24 K, only the owner can plant a later edition.
    for (const [number, kind, body] of [
      [7, "brief", "Quennit"],
      [8, "terms", '{"output":"Niv","done":"Pov","measure":"Vel","value":"normal","due":null,"budget":"Xe","assumptions":["Yiq"]}'],
    ]) {
      await one(w.owner, `insert into os.desk_entries(job_id,number,request_id,kind,actor_id,replaces,closes,headline,body,written_at)
        select job_id,$2,$3,kind,actor_id,number,false,'Givun',$4,clock_timestamp()
        from os.desk_entries where job_id=$1 and kind=$5 and replaces is null returning number`,
      [s.job, number, w.id(), body, kind]);
      await orderTexts(w, s.job, expected);
    }
  });

  worker(test, "B10 Mirrored client cards are read but never screened as orders", async w => {
    const key = w.slug;
    const r = await writeRuling(w.owner, key, [["flunori", "word"], ["tralvon", "word"], ["dovren", "word"]],
      { refuses: true });
    const entry = { kind: "client-brand", key: "main", headline: "Zim", origin: "outside" };
    const clients = [[w.client, "Flunori", "Kolven"], [w.neighbour, "Tralvon", "Sivera"]];
    for (const [client_id, body] of clients) {
      const job = await born(w, { ...order(w), ...brief, deal: await deal(w, { client_id, ...terms }) });
      const { id } = await one(w.reader, "select id from os.parts where job_id=$1 and rule='halal.screen'", [job]);
      const screening = await take(w, id);
      await clearRun(w, screening);
      expect(await scalar(w.engine, "run_end", screening, "done")).toBe("done");
      const { run } = await master(w, job);
      await accept(w, run, { ...entry, body });
      await move(w, "job", job, "cancelled");
      expect(await scalar(w.engine, "run_end", run, "done")).toBe("job_ended");
    }
    for (const [client_id, body, words] of clients) {
      const job = await born(w, { ...order(w), ...brief, words, deal: await deal(w, { client_id, ...terms }) });
      const row = await one(w.reader, "select body from os.desk_entries where job_id=$1 and number=3", [job]);
      expect(JSON.parse(row.body).front).toEqual([{ kind: entry.kind, headline: entry.headline,
        origin: entry.origin, version: 1, body, whole: true }]);
      const { id: part } = await one(w.reader, "select id from os.parts where job_id=$1 and rule='halal.screen'", [job]);
      const run = await take(w, part);
      const texts: typeof basic = [[1, "headline", "Derlan"], [2, "words", words], [3, "output", "Vora"],
        [4, "done", "Lexti"], [5, "measure", "Meyru"]];
      await orderTexts(w, job, texts);
      expect((await still(w, () => w.engine.query(...call("order_read", run)))).rows.map(x => [x.place, x.name, x.words])).toEqual(texts);
      expect(await one(w.engine, ...call("rulings_read", run))).toEqual({
        ruling_at: r.number, key, version: 1, covers: "Qenlu", refuses: true, marked: false,
      });
      for (const quote of [body, "Dovren"]) {
        await deny(w, report({ job, part, run, at: r.number, key, ruling: r.id }, { answer: "refuse", quote }),
          "screen.not_in_order");
      }
      await clearRun(w, run);
      expect(await scalar(w.engine, "run_end", run, "done")).toBe("done");
      await move(w, "job", job, "cancelled");
    }
  });

  worker(test, "B16 Both commission roads use client reach and only internal work uses own", async w => {
    const q = { ...own(w), ...brief, ...terms };
    await writeRuling(w.owner, w.slug, [], { reach: "client" });
    await stopped(w, q, "birth.no_rulings");
    await born(w, mail(w));
    await born(w, { ...order(w), deal: await deal(w) });
    await writeRuling(w.owner, w.slug, [], { base: 1, reach: "own" });
    const unused = await deal(w);
    for (const road of [mail, order]) await stopped(w, { ...road(w), deal: unused }, "birth.no_rulings");
    // The first place need not be one.
    await transaction(w.owner, async () => {
      await one(w.owner, "update os.job_type_parts set place=20 where job_type_id=$1 and place=2 returning place", [w.type]);
      await one(w.owner, "update os.job_type_parts set place=5 where job_type_id=$1 and place=1 returning place", [w.type]);
      await born(w, q);
    });
  });
}
