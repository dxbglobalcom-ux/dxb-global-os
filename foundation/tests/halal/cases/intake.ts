import { expect } from "vitest";
import {
  add, authority, born, check, deal, mail, order, own, type Row, type Scene, type Step, typeRow, use,
} from "../../birth/fixtures/scene.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { subjects } from "../fixtures/subjects.ts";
import { screeningFirst } from "../fixtures/first.ts";
import { writeRuling } from "../fixtures/rulings.ts";
import { hit, links, locations, retry, stopped } from "../fixtures/brief.ts";

async function policy(w: Scene) {
  await screeningFirst(w);
  return writeRuling(w.owner, "vren", [
    ["dorvun", "word", "ask"], ["quennit", "word", "ask"], ["zorblat", "word", "refuse"],
    ["ziv torva", "word", "refuse"],
  ]);
}

const roads = { mail, order, own };
async function message(w: Scene, road: keyof typeof roads, field: string, word: string) {
  const args: Row = roads[road](w);
  if (field === "first") args.assumptions = [word, "Vun", "Pol"];
  else if (field === "middle") args.assumptions = ["Zim", word, "Pol"];
  else if (field === "last") args.assumptions = ["Zim", "Vun", word];
  else if (road !== "own" && ["output", "done", "measure"].includes(field)) {
    args.deal = await deal(w, { [field]: word });
  } else args[field] = word;
  return args;
}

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

  for (const road of ["mail", "order", "own"] as const) {
    for (const [word, field, outside, inside] of subjects) {
      const doubt = word === "QUENNIT";
      const answer = doubt ? "asked" : "refused";
      check(test, "B3 " + road + " / " + field + " / " + answer, async w => {
        const { id } = await policy(w);
        const q = await message(w, road, field, word);
        // Only os.ruling_terms.phrase and the original signed words on
        // os.deals may already contain the word. No job means no brief.
        const seen = await locations(w, word);
        expect(seen).toContainEqual({ location: "os.ruling_terms.phrase", n: 1 });
        for (const row of seen) expect(["os.ruling_terms.phrase", "os.deals.output",
          "os.deals.done", "os.deals.measure"]).toContain(row.location);
        await hit(w, q, answer, [{ ruling_id: id, term: doubt ? 2 : 3 }], road === "mail" ? outside : inside);
        expect(await locations(w, word)).toEqual(seen);
      });
    }
    check(test, "B4 Separate texts pass with one brief / " + road, async w => {
      const rule = await policy(w);
      const q = { ...roads[road](w), words: "Ziv", headline: "Torva" };
      const job = await born(w, q);
      const row = await one(w.reader, "select * from os.screenings where job_id=$1", [job]);
      expect(row).toEqual({ id: expect.any(String), number: expect.any(String), job_id: job, what: "brief", answer: "passed",
        company_id: w.company, client_id: road === "own" ? null : w.client, own: road === "own",
        came_through: q.came_through, source_id: q.source, source_key: q.source_key, ruling_at: rule.number,
        digest: road === "mail" ? "85396239f66a180be60996c4eb9d6f5aac68758a08ccd300b975ae49ccd88e89"
          : "febfc2f6c23e099604c1fabc6853ebb5d89b0db162aa094ff35c90f90608bea4",
        part_id: null, run_id: null, screened_at: expect.any(Date), screened_by: q.actor,
        about: null, follows: null, asked: null });
      await links(w, row.id, "passed", []);
      await retry(w, q, "again", job);
    });
  }

  check(test, "B5 A hit loses to each earlier birth refusal and to committed replay", async w => {
    await policy(w);
    const q = { ...mail(w), words: "ZORBLAT" };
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
    const original = { ...q, words: "Zavro" };
    const job = await born(w, original);
    await stop({}, "birth.source_reused");
    await stop({ source_key: w.id() }, "birth.deal_has_a_job");
    await writeRuling(w.owner, "zavrix", [["zavro", "word", "refuse"]]);
    await retry(w, original, "again", job);
    const inside = { ...own(w), words: q.words };
    const empty = w.id();
    await typeRow(w, empty);
    await stopped(w, { ...inside, job_type: empty }, "birth.no_first_part");
    await one(w.owner, "delete from os.job_type_parts where job_type_id=$1 and place=1 returning place", [w.type]);
    await stopped(w, inside, "birth.no_screening");
    await one(w.owner, "update os.agents set status='suspended' where id=$1 returning id", [w.agent]);
    await stopped(w, inside, "birth.no_master");
  });

  check(test, "B16 Both commission roads use client reach and only internal work uses own", async w => {
    await screeningFirst(w);
    const client = await writeRuling(w.owner, "vurlen", [["zenqu", "word", "ask"]], { reach: "client" });
    const internal = await writeRuling(w.owner, "vurlen-k", [["zenqu", "word", "refuse"]], { reach: "own" });
    for (const road of [mail, order]) {
      await hit(w, { ...road(w), words: "Zenqu" }, "asked", [{ ruling_id: client.id, term: 1 }]);
    }
    await hit(w, { ...own(w), words: "Zenqu" }, "refused", [{ ruling_id: internal.id, term: 1 }]);
    // First by place need not mean place one. Two neighbouring assumptions
    // are separate texts, as are the budget and the first assumption.
    await one(w.owner, "update os.job_type_parts set place=20 where job_type_id=$1 and place=2 returning place", [w.type]);
    await one(w.owner, "update os.job_type_parts set place=5 where job_type_id=$1 and place=1 returning place", [w.type]);
    await writeRuling(w.owner, "velro", [["vex lan", "word", "refuse"]]);
    await born(w, { ...own(w), budget: "Vex", assumptions: ["Lan vex", "Lan"] });
  });
}
