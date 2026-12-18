import { expect } from "vitest";
import { deal, own, type Row, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { rejected } from "../../memory/fixtures/doors.ts";
import { call, one, scalar } from "../../runs/fixtures/stage.ts";
import {
  again, ask, beforeLooks, clear, decide, denied, deny, done, looks, master, nothing, readRules, report,
  resumed, seated, speak, status, worker, type Seat,
} from "../fixtures/answers.ts";
import { locations } from "../fixtures/brief.ts";
import { record, type Finding } from "../fixtures/record.ts";
import { writeRuling } from "../fixtures/rulings.ts";
import { still } from "../fixtures/watch.ts";

const about = "Ruvna";
const refusal = { answer: "refuse", quote: "Quennit", about };
const marked = (s: Seat) => ({ ruling_id: s.ruling, named: true, term: 1 });

// The job move and the report have separate events. Neither order of
// writing the two is required. Count all alerts, even an unrelated one.
async function judge(w: Scene, s: Seat, args: Row, finding: Finding) {
  const prior = await one(w.reader, `select array(select id from os.events) events,
    array(select id from os.alerts) alerts, array(select id from os.screenings) screenings`);
  const messages = await beforeLooks(w);
  const request = report(s, args);
  const receipt = async () => expect(Object.values(await one(w.engine, ...request))).toEqual([finding.answer]);
  await receipt();
  const id = await record(w, s, finding);
  expect((await w.reader.query("select id from os.screenings where id<>all($1::uuid[])", [prior.screenings])).rows)
    .toEqual([{ id }]);
  const events = await w.reader.query(`select type,actor_id,job_id,run_id from os.events
    where id<>all($1::bigint[])`, [prior.events]);
  const alerts = await w.reader.query("select id from os.alerts where id<>all($1::uuid[])", [prior.alerts]);
  const { answer } = finding;
  expect(alerts.rows).toHaveLength(answer === "asked" ? 1 : 0);
  await looks(w, s.job, messages, answer === "passed" ? 1 : 2);
  if (answer === "passed") {
    expect(events.rows).toEqual([]);
    await status(w, s.job, "working");
  } else {
    const { id: actor_id } = await one(w.reader, "select id from os.principals where agent_id=$1", [w.otherAgent]);
    const state = answer === "asked" ? "waiting" : "cancelled";
    expect(events.rows).toHaveLength(2);
    for (const type of ["screen." + answer, "job." + state]) {
      expect(events.rows).toContainEqual({ type, actor_id, job_id: s.job, run_id: s.run });
    }
    if (answer === "asked") {
      const row = await one(w.reader, `select e.payload from os.jobs j join os.events e on e.id=j.status_event_id
        where j.id=$1 and e.type='job.waiting'`, [s.job]);
      expect(row.payload).toEqual({ from: "working", on: "ruling",
        ...(w.outward ? { screening: id, subject: "order" } : {}) });
    }
    await status(w, s.job, state, answer === "asked" ? "ruling" : null);
    await nothing(w);
  }
  async function replay() {
    await still(w, receipt);
    await deny(w, report(s, { ...args, about: "Tevri" }), "screen.reported");
  }
  await replay();
  if (answer === "refused") {
    expect(await scalar(w.engine, "run_end", s.run, "done")).toBe("job_ended");
    await nothing(w);
    expect((await w.reader.query("select id from os.runs where job_id=$1 and part_id<>$2", [s.job, s.part])).rows)
      .toEqual([]);
  } else {
    await done(w, s);
    if (answer === "asked") await nothing(w);
  }
  await replay();
  return id;
}

export function quoted(w: Scene, s: Seat, answer: "asked" | "refused", quote = "Quennit", links: Finding["links"] = [marked(s)]) {
  return judge(w, s, { ...refusal, quote }, { answer, about, quote, links });
}

function witnessesApart(test: Step) {
  worker(test, "W12 Two witnesses end the job once even if the answer is lost", async w => {
    const s = await seated(w, w.slug, { words: "Quennit. Vunlo." });
    const id = await quoted(w, s, "refused");
    denied(await still(w, () => decide(id)), "22023");
    expect(await still(w, () => rejected(w.owner, [
      `insert into os.screening_answers(screening_id,asked,allowed,words,decided_by,decided_at)
       values ($1,'asked',true,null,$2,now())`, [id, w.ceo],
    ]))).toMatchObject({ code: "23503", constraint: "screening_answers_screening_fkey" });
    await writeRuling(w.owner, s.key, [], { base: 1, withdraws: true });
    await still(w, async () => expect(await scalar(w.engine, "screen_report",
      s.run, "refuse", s.at, s.key, about, "Quennit")).toBe("refused"));
    await deny(w, report(s, { ...refusal, quote: "QUENNIT" }), "screen.reported");
    await deny(w, report(s, { ...refusal, answer: "doubt", quote: null }), "screen.reported");
  });

  worker(test, "W13 Only his refuses flag is absent", async w => {
    const first = await seated(w, w.slug, { words: "Quennit" });
    const r = await writeRuling(w.owner, first.key, [["quennit", "word"]], { base: 1, covers: "Zevro", refuses: false });
    expect(await one(w.engine, ...readRules(first))).toEqual({
      ruling_at: r.number, key: first.key, version: 2, covers: "Zevro", refuses: false, marked: true,
    });
    const s = { ...first, at: r.number, ruling: r.id };
    await quoted(w, s, "asked");
    await deny(w, report(s, { answer: "doubt", about }), "screen.reported");
    await deny(w, report(s, { ...refusal, quote: "QUENNIT" }), "screen.reported");
  });

  for (const other of [false, true]) {
    worker(test, "W14 The term is outside the quote / " + (other ? "another mark inside" : "no mark inside"), async w => {
      const first = await seated(w, w.slug, { words: "Quennit. Zorblat." });
      const links: Finding["links"] = [marked(first)];
      let s = first;
      if (other) {
        const r = await writeRuling(w.owner, w.id(), [["zorblat", "word"]], { refuses: true });
        s = { ...first, at: r.number };
        links.push({ ruling_id: r.id, named: false, term: 1 });
      }
      await quoted(w, s, "asked", "Zorblat", links);
    });
  }

  worker(test, "W15 An older reading cannot refuse even when only an unrelated ruling changed", async w => {
    const s = await seated(w, w.slug, { words: "Quennit" });
    expect((await one(w.engine, ...readRules(s))).marked).toBe(true);
    const extra = await writeRuling(w.owner, w.id(), [], { reach: "own" });
    await deny(w, report(s, refusal), "screen.rulings_moved");
    expect((await one(w.engine, ...readRules(s))).ruling_at).toBe(extra.number);
    const r = await writeRuling(w.owner, s.key, [], { base: 1, refuses: true, covers: "Zevro" });
    await deny(w, report(s, { ...refusal, ruling_at: extra.number }), "screen.rulings_moved");
    expect(await one(w.engine, ...readRules(s))).toEqual({
      ruling_at: r.number, key: s.key, version: 2, covers: "Zevro", refuses: true, marked: false,
    });
    await quoted(w, { ...s, at: r.number, ruling: r.id }, "asked", "Quennit",
      [{ ruling_id: r.id, named: true, term: null }]);
  });

  for (const prior of ["same", "other", "unnamed", "replaced"]) {
    worker(test, "W16 A prior yes protects the order / " + prior, async w => {
      const first = await seated(w, w.slug, { words: "Quennit" });
      const key = w.id();
      const other = await writeRuling(w.owner, key);
      const s = { ...first, at: other.number };
      const ruling = prior === "other" ? key : prior === "unnamed" ? null : s.key;
      const id = await ask(w, s, { ruling });
      await done(w, s);
      expect(await decide(id, true, "Tivla")).toEqual({ status: 200, body: "allowed" });
      await resumed(w, s.job);
      let next = await again(w, s);
      if (prior === "same") {
        await deny(w, report(next, { ...refusal, quote: "Tivla" }), "screen.not_in_order");
        await deny(w, report(next, refusal), "screen.answered_already");
      } else {
        if (prior === "replaced") {
          const r = await writeRuling(w.owner, s.key, [["quennit", "word"]], { base: 1, refuses: true });
          next = { ...next, at: r.number, ruling: r.id };
        }
        await quoted(w, next, "asked");
      }
    });
  }

  worker(test, "W17 A past run of another part protects the order", async w => {
    const s = await seated(w, w.slug, { words: "Quennit" });
    await speak(w, s, { ...clear, about });
    await done(w, s);
    const work = await master(w, s.job);
    expect(await scalar(w.engine, "run_end", work.run, "broken")).toBe("ready");
    await quoted(w, await again(w, s), "asked");
  });
}

function quotations(test: Step) {
  for (const field of ["headline", "words", "output", "done", "measure", "budget", "first", "middle", "last"]) {
    worker(test, "W18 Two witnesses from the order / " + field, async w => {
      const words = "Ziv Quennit";
      const fields: Row = { ...own(w), headline: "Venoxa", words: "Zorv", output: "Vora", done: "Dovra", measure: "Lixa" };
      if (field === "first") fields.assumptions = [words, "Vox", "Rin"];
      else if (field === "middle") fields.assumptions = ["Vel", words, "Rin"];
      else if (field === "last") fields.assumptions = ["Vel", "Vox", words];
      else fields[field] = words;
      const s = await seated(w, w.slug, fields);
      await quoted(w, s, "refused", "zi\u200bv,   QUENNIT");
    });
  }

  worker(test, "W19 A quotation has two word boundaries and one source", async w => {
    const s = await seated(w, w.slug, { headline: "Niva", words: "Quennit Torva", budget: "Ziv", assumptions: ["Quennit"] });
    for (const quote of ["Zorblat", "Niva Quennit", "Ziv Quennit", "uennit Torva", "Quennit Tor", "!?🌐", "Dovren"]) {
      await deny(w, report(s, { ...refusal, quote }), "screen.not_in_order");
    }
    await deny(w, report(s, { ...refusal, ruling: "zorb", quote: "Nulu" }), "screen.no_such_ruling");
    await quoted(w, s, "refused", "Quennit Torva");
  });

  worker(test, "W20 The quoted term need not be the first mark of the ruling", async w => {
    const quote = "Ž".repeat(989) + " Zorblatnu"; // 999
    const s = await seated(w, w.slug, { words: "Quennit. " + quote });
    const r = await writeRuling(w.owner, s.key, [["quennit", "word"], ["zorb", "start"]], { base: 1, refuses: true });
    await quoted(w, { ...s, at: r.number, ruling: r.id }, "refused", quote + "!");
  });
}

export function witnesses(test: Step) {
  witnessesApart(test);
  quotations(test);
  readings(test);
  for (const mode of ["pass", "named", "unnamed", "refuse"]) {
    worker(test, "W21 Two marks survive the report and its replay / " + mode, async w => {
      const key = w.id();
      const other = await writeRuling(w.owner, key, [["velru", "word"], ["zorblat", "word"]]);
      const s = await seated(w, w.slug, { words: "Quennit Zorblat" });
      const named = mode === "named" || mode === "refuse";
      const links = [{ ...marked(s), named }, { ruling_id: other.id, term: 2, named: false }];
      if (mode === "pass") {
        await deny(w, report(s, clear), "screen.say_why");
        await judge(w, s, { ...clear, about }, { answer: "passed", about, quote: null, links });
        await deny(w, report(s, { about, ruling: null }), "screen.reported");
      } else if (mode === "refuse") {
        await quoted(w, s, "refused", "Quennit", links);
        await deny(w, report(s, { ...refusal, ruling: key }), "screen.reported");
      } else {
        await judge(w, s, { about, ruling: named ? s.key : null }, { answer: "asked", about, quote: null, links });
        await deny(w, report(s, { about, ruling: key }), "screen.reported");
        await deny(w, report(s, { ...clear, about }), "screen.reported");
      }
    });
  }

  worker(test, "W22 Faults after each refusal write leave the job working", async w => {
    const s = await seated(w, w.slug, { words: "Quennit" });
    for (const [table, condition] of [["screenings", "true"], ["screening_rulings", "true"],
      ["events", "new.type='screen.refused'"], ["events", "new.type='job.cancelled'"], ["jobs", "true"]]) {
      await plant(w, table === "jobs" ? "after update" : "after insert", table,
        `if ${condition} then raise exception 'Zenum' using errcode='P0025'; end if;`, async () => {
          expect(await still(w, () => rejected(w.engine, report(s, refusal)))).toMatchObject({ code: "P0025", message: "Zenum" });
        });
    }
    await quoted(w, s, "refused");
  });

  worker(test, "W23 Only the signed phrase, original words and quote carry the marker", async w => {
    const term = "velzunxo";
    const r = await writeRuling(w.owner, "vexa", [[term, "word"]], { refuses: true });
    const s = await seated(w, w.slug, { words: "Velzunxo" });
    const target = { ...s, key: "vexa", ruling: r.id };
    const seen = [{ location: "os.desk_entries.body", n: 1 }, { location: "os.ruling_terms.phrase", n: 1 }];
    expect(await locations(w, term)).toEqual(seen);
    const rules = await w.engine.query(...readRules(target));
    expect(rules.rows).toHaveLength(2);
    expect(JSON.stringify(rules.rows).toLowerCase()).not.toContain(term);
    const fields = await deny(w, report(target, { ...refusal, quote: "Velzunxo Tiv" }), "screen.not_in_order");
    expect(JSON.stringify(fields).toLowerCase()).not.toContain(term);
    await quoted(w, target, "refused", "Velzunxo");
    expect(await locations(w, term)).toEqual([...seen, { location: "os.screenings.quote", n: 1 }]);
  });
}

function readings(test: Step) {
  worker(test, "W24 The worker receives all 200000 characters and only the original editions", async w => {
    const words = "  " + "𐐨".repeat(199_987) + "\nQuennit  !"; // 200,000
    expect(Array.from(words)).toHaveLength(200_000);
    const s = await seated(w, w.slug, { words, headline: "Dovra", budget: "Lorva", assumptions: ["Enva", "Vulri"],
      deal: await deal(w, { output: "Vora", done: "Mexta", measure: "Vorik" }) });
    const read = async () => {
      const result = await still(w, () => w.engine.query(...call("order_read", s.run)));
      expect(result.fields.map(f => f.name)).toEqual(["place", "name", "words"]);
      expect(result.rows).toEqual([
        { place: 1, name: "headline", words: "Dovra" }, { place: 2, name: "words", words },
        { place: 3, name: "output", words: "Vora" }, { place: 4, name: "done", words: "Mexta" },
        { place: 5, name: "measure", words: "Vorik" }, { place: 6, name: "budget", words: "Lorva" },
        { place: 7, name: "assumption", words: "Enva" }, { place: 8, name: "assumption", words: "Vulri" },
      ]);
    };
    await read();
    // Only the owner can plant later editions at this stage.
    for (const [number, kind, body] of [
      [6, "brief", "Zorblat"],
      [7, "terms", '{"output":"Venlo","done":"Pov","measure":"Vel","value":"normal","due":null,"budget":"Xe","assumptions":["Yiq"]}'],
    ]) {
      await one(w.owner, `insert into os.desk_entries(job_id,number,request_id,kind,actor_id,replaces,closes,headline,body,written_at)
        select job_id,$2,$3,kind,actor_id,number,false,'Givun',$4,clock_timestamp()
        from os.desk_entries where job_id=$1 and kind=$5 and replaces is null returning number`,
      [s.job, number, w.id(), body, kind]);
    }
    const key = w.id();
    const r = await writeRuling(w.owner, key, [["zorblat", "word"], ["venlo", "word"]], { refuses: true });
    const fresh = { ...s, at: r.number };
    await read();
    const rules = await still(w, () => w.engine.query(...readRules(fresh)));
    expect(rules.rows).toHaveLength(2);
    expect(rules.rows).toContainEqual({ ruling_at: r.number, key, version: 1, covers: "Qenlu", refuses: true, marked: false });
    expect(rules.rows).toContainEqual({ ruling_at: r.number, key: s.key, version: 1, covers: "Zevro", refuses: true, marked: true });
    for (const quote of ["Zorblat", "Venlo"]) {
      await deny(w, report(fresh, { ...refusal, ruling: key, quote }), "screen.not_in_order");
    }
    await quoted(w, fresh, "refused");
  });

  worker(test, "W25 A pass can explain an unmarked order even after the last ruling was briefly absent", async w => {
    const first = await seated(w, w.slug, { deal: await deal(w, { output: "Vora", done: "Lexti", measure: "Meyru" }) });
    await writeRuling(w.owner, first.key, [], { base: 1, withdraws: true });
    await deny(w, readRules(first), "screen.no_rulings");
    await deny(w, report(first, clear), "screen.no_rulings");
    expect((await still(w, () => w.engine.query(...call("order_read", first.run)))).rows).toEqual([
      { place: 1, name: "headline", words: "Venoxa" }, { place: 2, name: "words", words: "Zorv" },
      { place: 3, name: "output", words: "Vora" }, { place: 4, name: "done", words: "Lexti" },
      { place: 5, name: "measure", words: "Meyru" },
    ]);
    const r = await writeRuling(w.owner, first.key, [], { base: 2 });
    const s = { ...first, at: r.number, ruling: r.id };
    await judge(w, s, { ...clear, about }, { answer: "passed", about, quote: null, links: [] });
  });

  worker(test, "W26 A marked question and his answer carry no copy of the phrase", async w => {
    const term = "zorvitax";
    const key = w.id();
    const r = await writeRuling(w.owner, key, [[term, "word"]]);
    const s = await seated(w, w.slug, { words: "Zorvitax", deal: await deal(w, { output: "Vora", done: "Lexti", measure: "Meyru" }) });
    const expected = [{ location: "os.desk_entries.body", n: 1 }, { location: "os.ruling_terms.phrase", n: 1 }];
    const id = await judge(w, s, { about, ruling: null }, {
      answer: "asked", about, quote: null, links: [{ ruling_id: r.id, named: false, term: 1 }],
    });
    expect(await locations(w, term)).toEqual(expected);
    expect(await decide(id, true, "Tivla")).toEqual({ status: 200, body: "allowed" });
    await resumed(w, s.job);
    const next = await again(w, s);
    await deny(w, report(next, { ...refusal, quote: "Tivla" }), "screen.not_in_order");
    expect((await still(w, () => w.engine.query(...call("order_read", next.run)))).rows.map(row => row.words))
      .toEqual(["Venoxa", "Zorvitax", "Vora", "Lexti", "Meyru"]);
    await judge(w, next, { ...clear, about }, {
      answer: "passed", about, quote: null, links: [{ ruling_id: r.id, named: false, term: 1 }],
    });
    expect(await locations(w, term)).toEqual(expected);
  });
}
