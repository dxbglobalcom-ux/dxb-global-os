import { expect } from "vitest";
import {
  accountant, authority, born, channel, check, deal, mail, order, own, source, use,
  type Scene, type Step,
} from "../../birth/fixtures/scene.ts";
import { one, take, scalar, move } from "../../runs/fixtures/stage.ts";
import { accept } from "../../memory/fixtures/doors.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { clearRun, decide, master } from "../fixtures/answers.ts";
import { screeningFirst } from "../fixtures/first.ts";
import { writeRuling } from "../fixtures/rulings.ts";
import { hit, links, locations, retry } from "../fixtures/brief.ts";
import { still } from "../fixtures/watch.ts";

async function answer(w: Scene, id: string, yes: boolean, words: string | null) {
  const prior = await one(w.reader, `select array(select id from realtime.messages) ids,
    array(select id from os.events) events, (select count(*)::int from os.rulings) n`);
  const wakes = w.wakes.length;
  const expected = { status: 200, body: yes ? "allowed" : "refused" };
  expect(await decide(id, yes, words)).toEqual(expected);
  const event = await one(w.reader, `select type,actor_id,job_id,company_id,payload from os.events
    where id<>all($1::bigint[])`, [prior.events]);
  const { n } = await one(w.reader, "select count(*)::int n from os.screening_rulings where screening_id=$1", [id]);
  expect(event).toEqual({ type: "screen.answered", actor_id: w.ceo, job_id: null, company_id: w.company,
    payload: { screening: id, rulings: n, allowed: yes } });
  expect(await one(w.reader, "select decided_by,allowed,words from os.screening_answers where screening_id=$1", [id]))
    .toEqual({ decided_by: w.ceo, allowed: yes, words });
  expect(await one(w.reader, "select topic from realtime.messages where id<>all($1::uuid[])", [prior.ids]))
    .toEqual({ topic: "os:company:" + w.company });
  expect(w.wakes.slice(wakes)).toEqual([{ pid: expect.any(Number), payload: "" }]);
  expect(await one(w.reader, "select count(*)::int n from os.rulings")).toEqual({ n: prior.n });
  expect(await still(w, () => decide(id, yes, words))).toEqual(expected);
}

export function allowance(test: Step) {
  check(test, "B6 Two rulings, one allowance, the original question and the next order", async w => {
    await screeningFirst(w);
    const later = await writeRuling(w.owner, "tiv", [["drelvo", "word", "ask"]]);
    const earlier = await writeRuling(w.owner, "brell", [["xonru", "word", "ask"], ["drelvo", "word", "ask"]]);
    const pair = [{ ruling_id: earlier.id, term: 2 }, { ruling_id: later.id, term: 1 }];
    const q = { ...mail(w), words: "Drelvo", budget: "Vün", assumptions: ["Zim", "Pol"] };
    const id = await hit(w, q, "asked", pair, "865feec1f81c1259325cfa6d1272489369c77e97f2caff7a45b7910a529e7e4f");
    await answer(w, id, true, "Qüvra");
    const { at, digest } = await one(w.reader, `select
      to_char(a.decided_at at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as at,s.digest
      from os.screening_answers a join os.screenings s on s.id=a.screening_id where s.id=$1`, [id]);
    const job = await born(w, q);
    const row = await one(w.reader, "select * from os.screenings where job_id=$1", [job]);
    expect(row).toMatchObject({ what: "brief", answer: "allowed", screened_by: q.actor, follows: id, asked: "asked",
      digest, ruling_at: earlier.number, company_id: w.company, client_id: w.client, source_id: w.source,
      source_key: q.source_key, came_through: "client" });
    await links(w, row.id, "allowed", pair);
    expect((await w.reader.query("select kind from os.desk_entries where job_id=$1 order by number", [job]))
      .rows.map(r => r.kind)).toEqual(["brief", "terms", "card", "answer", "spec", "spec"]);
    const headline = "Answered by the CEO: 1"; // 22
    const body = '{"answers" : [{"about" : null, "rulings" : ["brell","tiv"], "words" : "Qüvra", "at" : "' +
      at + '"}], "more" : 0}'; // 130
    expect(Array.from(body)).toHaveLength(130);
    expect(await one(w.reader, "select headline,body,run_id from os.desk_entries where job_id=$1 and number=4", [job]))
      .toEqual({ headline, body, run_id: null });
    expect(await one(w.owner, "select * from os.fn_answers($1)", [job])).toEqual({ headline, body });
    await retry(w, q, "again", job);
    await hit(w, { ...q, source_key: w.id(), deal: await deal(w) }, "asked", pair);
    expect(await locations(w, "drelvo")).toEqual([
      { location: "os.desk_entries.body", n: 1 }, // Only the giver's own brief.
      { location: "os.ruling_terms.phrase", n: 2 },
    ]);
  });

  check(test, "B7 The message, its client, company and every subject field bind an allowance", async w => {
    await screeningFirst(w);
    const r = await writeRuling(w.owner, "pazri", [["flivra", "word", "ask"]]);
    const expected = [{ ruling_id: r.id, term: 1 }];
    const q = { ...mail(w), words: "Flivra", source_key: "42", budget: "Kiv", assumptions: ["Vum", "Zer"] };
    const original = await hit(w, q, "asked", expected);
    await answer(w, original, true, null);
    const otherChannel = await channel(w);
    const { party_id } = await one(w.reader, "select party_id from os.clients where id=$1", [w.neighbour]);
    const contact_id = await accountant(w, party_id);
    const peer = { authority: await authority(w, { relationship_id: w.neighbour, party_id, contact_id }),
      deal: await deal(w, { client_id: w.neighbour }) };
    await hit(w, { ...q, ...peer }, "asked", expected, undefined, w.neighbour);
    for (const change of [
      { source_key: "43" }, { source: await source(w, otherChannel), use: await use(w, null, { channel_id: otherChannel }) },
      { words: "Flivra zim" }, { headline: "Doru" }, { digest: "cd".repeat(32) }, { budget: "Kivv" },
      { assumptions: ["Vum", "Zerr"] }, { assumptions: ["Zer", "Vum"] }, { budget: "Vum", assumptions: ["Kiv", "Zer"] },
      { deal: await deal(w, { output: "Von" }) }, { deal: await deal(w, { done: "Von" }) },
      { deal: await deal(w, { measure: "Von" }) },
    ]) {
      await hit(w, { ...q, ...change }, "asked", expected);
    }
    const inside = { ...own(w), words: q.words, source_key: q.source_key };
    const internal = await hit(w, inside, "asked", expected);
    await answer(w, internal, true, null);
    await hit(w, { ...inside, company: w.otherCompany }, "asked", expected);
    await hit(w, { ...order(w), source_key: q.source_key, words: q.words }, "asked", expected);
    // Later questions for other subjects do not bury the original.
    const job = await born(w, q);
    expect(await one(w.reader, "select follows from os.screenings where job_id=$1", [job])).toEqual({ follows: original });
  });

  check(test, "B8 His no holds, a corrected delivery uses the untouched deal", async w => {
    await screeningFirst(w);
    const rule = await writeRuling(w.owner, "frenn", [["nuvrix", "word", "ask"]]);
    const q = { ...mail(w), words: "Nuvrix" };
    const id = await hit(w, q, "asked", [{ ruling_id: rule.id, term: 1 }]);
    await answer(w, id, false, "Lovri");
    await retry(w, q, "refused");
    const job = await born(w, { ...q, words: "Nalri", digest: "b".repeat(64) });
    expect(await one(w.reader, "select job_id from os.job_births where deal_id=$1", [w.deal])).toEqual({ job_id: job });
  });

  check(test, "B9 Only the latest matching ruling set can carry his yes", async w => {
    await screeningFirst(w);
    const q = { ...order(w), words: "Pravun" };
    const ask = (key: string, base = 0) => writeRuling(w.owner, key, [["pravun", "word", "ask"]], { base });
    const first = await ask("skum");
    const oneLink = [{ ruling_id: first.id, term: 1 }];
    const id = await hit(w, q, "asked", oneLink);
    await writeRuling(w.owner, "yent", [["dovla", "word", "refuse"]]);
    await retry(w, q, "asked");
    await answer(w, id, true, null);
    const extra = await ask("jovri");
    await hit(w, q, "asked", [...oneLink, { ruling_id: extra.id, term: 1 }]);
    await writeRuling(w.owner, "jovri", [], { base: 1, withdraws: true });
    const back = await hit(w, q, "asked", oneLink);
    await answer(w, back, true, null);
    const next = await ask("skum", 1);
    const newer = await hit(w, q, "asked", [{ ruling_id: next.id, term: 1 }]);
    await answer(w, newer, true, null);
    const veto = await writeRuling(w.owner, "skum", [["pravun", "word", "refuse"]], { base: 2 });
    await hit(w, q, "refused", [{ ruling_id: veto.id, term: 1 }]);
    await writeRuling(w.owner, "skum", [], { base: 3, withdraws: true });
    const job = await born(w, q);
    expect(await one(w.reader, "select answer,follows from os.screenings where job_id=$1", [job]))
      .toEqual({ answer: "passed", follows: null });
  });

  check(test, "B9 The last number wins when the clock ties and then goes backwards", async w => {
    await screeningFirst(w);
    const q = { ...order(w), words: "Zevlun" };
    const first = await writeRuling(w.owner, "vexlo", [["zevlun", "word", "ask"]]);
    const link = [{ ruling_id: first.id, term: 1 }];
    const ids: string[] = [];
    // Stamp real inserts. Keep the row guards and the source lock intact.
    await plant(w, "before insert", "screenings", "new.screened_at := '2024-01-02T00:00:00Z';", async () => {
      ids.push(await hit(w, q, "asked", link));
      await answer(w, ids[0], true, null);
      const extra = await writeRuling(w.owner, "zexlo", [["zevlun", "word", "ask"]]);
      ids.push(await hit(w, q, "asked", [...link, { ruling_id: extra.id, term: 1 }]));
      await writeRuling(w.owner, "zexlo", [], { base: 1, withdraws: true });
    });
    // The old single-ruling allowance must not be used. The newest
    // question must then replay even though its timestamp sorts last.
    await plant(w, "before insert", "screenings", "new.screened_at := '2024-01-01T00:00:00Z';", async () => {
      ids.push(await hit(w, q, "asked", link));
    });
    const rows = await w.reader.query(`select id,screened_at from os.screenings
      where came_through='ceo' and source_id is null and source_key=$1 order by number`, [q.source_key]);
    expect(rows.rows.map(r => r.id)).toEqual(ids);
    expect(rows.rows[0].screened_at).toEqual(rows.rows[1].screened_at);
    expect(rows.rows[2].screened_at.getTime()).toBeLessThan(rows.rows[1].screened_at.getTime());
    await answer(w, ids[2], false, "Zevnu");
    await retry(w, q, "refused");
  });

  check(test, "B10 Mirrored client cards are read but never screened as orders", async w => {
    await screeningFirst(w);
    await writeRuling(w.owner, "frolvi", [["flunori", "word", "refuse"]]);
    const entry = { kind: "client-brand", key: "main", headline: "Zim", origin: "outside" };
    for (const [client_id, body] of [[w.client, "Flunori"], [w.neighbour, "Tralvon"]]) {
      const job = await born(w, { ...order(w), deal: await deal(w, { client_id }) });
      const { id } = await one(w.reader, "select id from os.parts where job_id=$1 and rule='halal.screen'", [job]);
      const screening = await take(w, id);
      await clearRun(w, screening);
      expect(await scalar(w.engine, "run_end", screening, "done")).toBe("done");
      const { run } = await master(w, job);
      await accept(w, run, { ...entry, body });
      await move(w, "job", job, "cancelled");
      expect(await scalar(w.engine, "run_end", run, "done")).toBe("job_ended");
    }
    for (const [client_id, body] of [[w.client, "Flunori"], [w.neighbour, "Tralvon"]]) {
      const job = await born(w, { ...order(w), deal: await deal(w, { client_id }) });
      const row = await one(w.reader, "select body from os.desk_entries where job_id=$1 and number=3", [job]);
      expect(JSON.parse(row.body).front).toEqual([{ kind: entry.kind, headline: entry.headline,
        origin: entry.origin, version: 1, body, whole: true }]);
    }
  });
}
