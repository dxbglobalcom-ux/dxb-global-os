import { expect } from "vitest";
import { born, deal, mail, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { doubt, screening } from "../../birth/fixtures/screened.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { open as entry, page, read, type Reader } from "../../desk/fixtures/slice.ts";
import { quoted } from "../../halal/cases/witnesses.ts";
import { decide, master, resumed, seated } from "../../halal/fixtures/answers.ts";
import { locations } from "../../halal/fixtures/brief.ts";
import { writeRuling } from "../../halal/fixtures/rulings.ts";
import { call, move, one } from "../../runs/fixtures/stage.ts";
import { give, message } from "../fixtures/answers.ts";
import { pair, pear, respond } from "../fixtures/decision.ts";
import { work } from "../fixtures/versions.ts";
import { ask, check, end, gate, make, rpc, still } from "../fixtures/world.ts";

async function current(w: Scene, reader: Reader, n: number, headline: string, expected: object[], more = 0) {
  const { job } = reader;
  const row = await one(w.reader, `select e.number,e.headline,e.body,e.replaces,e.run_id,e.from_part_id
    from os.desk_entries e where e.job_id=$1 and e.kind='answer' and not exists
    (select from os.desk_entries d where d.job_id=e.job_id and d.replaces=e.number)`, [job]);
  expect(row).toMatchObject({ number: n, headline, replaces: n === 6 ? null : n - 1, run_id: null, from_part_id: null });
  expect(await one(w.owner, ...call("fn_answers", job))).toEqual({ headline, body: row.body });
  const body = JSON.parse(row.body);
  expect(body).toEqual({ answers: expected, more });
  for (const item of body.answers) expect(Object.keys(item)[0]).toBe("of");
  expect(await entry(w, reader, n, n)).toMatchObject({ headline, body: row.body, kind: "answer" });
  expect(await page(w, reader, n, "answer")).toMatchObject([{ entry: n, headline, artifact: null }]);
  const rows = await read(w, reader, n, 20000);
  expect(rows[1]).toMatchObject({ section: "answer", kind: "answer", entry: n, headline, artifact: null });
  if (Array.from(row.body).length <= 8000) expect(rows[1]).toMatchObject({ body: row.body, whole: true });
  else expect(rows[1]).toMatchObject({ body: null, whole: false });
  return row.body as string;
}

const at = "2024-01-03T10:00:00.001200Z";
const later = "2024-01-03T10:00:00.001800Z";
const stamp = (w: Scene, table: string, column: string, time: string, body: () => Promise<void>) =>
  plant(w, "before insert", table, "new." + column + " := '" + time + "';", body);

async function add(w: Scene, job: string, words: string) {
  const q = { request: w.id(), job, artifact: 1, level: "praised", words };
  const reply = await rpc("verdict_write", q);
  expect(reply).toEqual({ status: 200, body: expect.any(Number) });
  expect(await still(w, () => rpc("verdict_write", q))).toEqual(reply);
  return { of: "verdict", about: "Sheet", artifact: 1, level: "praised", words, at: expect.any(String) };
}

export function letters(test: Step) {
  check(test, "D7 Stop at the first overflow, keep an oversized newest verdict whole", async w => {
    const job = await pair(w);
    const reader = await work(w, job);
    await add(w, job, "Tiny");
    await add(w, job, "A".repeat(4000));
    const b = await add(w, job, "🌿".repeat(3800));
    const c = await add(w, job, "C".repeat(3800));
    const text = await current(w, reader, 9, "Answered by the CEO: 4", [c, b], 2);
    expect(Array.from(text).length).toBeLessThanOrEqual(8000);
    const huge = await add(w, job, "D" + "\x01".repeat(3999));
    const last = await current(w, reader, 10, "Answered by the CEO: 5", [huge], 4);
    expect(last.length).toBeGreaterThan(20000);
  });

  for (const target of [8000, 8001]) {
    check(test, "D9 Two verdicts measured in characters / " + target, async w => {
      // The short pair lives on a separate desk. Fix both clocks so that
      // only the newer verdict's ASCII padding changes the encoded length.
      const probe = await pair(w);
      const job = await pair({ ...w, deal: await deal(w) });
      const reader = await work(w, job);
      await stamp(w, "verdicts", "given_at", at, async () => {
        const words = "Ü" + "A".repeat(3999);
        const first = await add(w, probe, words);
        const short = await add(w, probe, "V");
        const { body, size } = await one(w.owner,
          "select body, char_length(body) as size from os.fn_answers($1)", [probe]);
        expect(JSON.parse(body)).toEqual({ answers: [short, first], more: 0 });
        const length = short.words.length + target - size;
        expect(length).toBeGreaterThan(0);
        expect(length).toBeLessThanOrEqual(4000);
        const older = await add(w, job, words);
        const newer = await add(w, job, "V".repeat(length));
        const fits = target === 8000;
        const text = await current(w, reader, 7, "Answered by the CEO: 2",
          fits ? [newer, older] : [newer], fits ? 0 : 1);
        if (fits) expect(Array.from(text)).toHaveLength(target);
      });
    });
  }

  check(test, "D10 A refused screening adds nothing to the verdict already on the desk", async w => {
    const job = await pair(w);
    const verdict = await add(w, job, "Velva");
    const { part_id } = await one(w.reader, "select part_id from os.artifacts where job_id=$1 and number=1", [job]);
    await move(w, "part", part_id, "waiting");
    const part = await screening(w, job);
    await move(w, "part", part, "waiting");
    await move(w, "part", part, "ready");
    const id = await doubt(w, job);
    expect(await decide(id, false, "Rovena")).toEqual({ status: 200, body: "refused" });
    const answer = await one(w.owner, ...call("fn_answers", job));
    expect(answer.headline).toBe("Answered by the CEO: 1");
    expect(JSON.parse(answer.body)).toEqual({ answers: [verdict], more: 0 });
    expect((await w.reader.query("select headline,body from os.desk_entries where job_id=$1 and kind='answer'", [job])).rows)
      .toEqual([answer]);
  });

  check(test, "D10b A direct screening refusal leaves no answer", async w => {
    const seat = await seated(w, w.slug, { words: "Quennit ziv" });
    try {
      await quoted(w, seat, "refused");
      const answer = await one(w.owner, ...call("fn_answers", seat.job));
      expect(answer.headline).toBe("Answered by the CEO: 0");
      expect(JSON.parse(answer.body)).toEqual({ answers: [], more: 0 });
      expect((await w.reader.query("select number from os.desk_entries where job_id=$1 and kind='answer'", [seat.job])).rows)
        .toEqual([]);
    } finally { await writeRuling(w.owner, seat.key, [], { base: 1, withdraws: true }); }
  });

}

export function voicesAt22(test: Step) {
  check(test, "D6 Four voices in event order despite reversed clocks, client text confined to its row", async w => {
    const job = await born(w, mail(w));
    const screening = await doubt(w, job);
    await stamp(w, "screening_answers", "decided_at", later, async () => {
      expect(await decide(screening, true, "Proceed")).toEqual({ status: 200, body: "allowed" });
    });
    await resumed(w, job);
    const maker = await master(w, job);
    const screen = { of: "screen", about: "Ziv torva", words: "Proceed", rulings: [], at: later };
    await current(w, maker, 6, "Answered by the CEO: 1", [screen]);
    await stamp(w, "artifacts", "made_at", "2023-01-01T00:00:00Z", async () => {
      await make(w, maker.run);
      await make(w, maker.run, "pear", 0, "Pear", pear);
    });
    await end(w, maker.run);
    const g = await gate(w, job, "choice");
    const id = await ask(w, g.run, "choice", [2, 1], "Select");
    await stamp(w, "choices", "decided_at", at, () => respond(w, "choice", id, 1, true, "Left"));
    const choice = { of: "choice", about: "Select", words: "Left", picked: 1, offered: [2, 1], at };
    await current(w, g, 7, "Answered by the CEO: 2", [choice, screen]);
    await resumed(w, job);
    await end(w, g.run);
    const next = await gate(w, job, "approval");
    const q = await ask(w, next.run, "approval", [1], "Review");
    const privateLine = "Yuvona";
    await stamp(w, "approvals", "given_at", later, async () => {
      expect(await give(w, { ...message(w, q), artifact: 1, words: privateLine })).toEqual(["approved"]);
    });
    const approval = { of: "approval", about: "Review", artifact: 1, words: null, unread: true, approved: true, at: later };
    await current(w, next, 8, "Answered by the CEO: 2, by the client: 1", [approval, choice, screen]);
    const v = { request: w.id(), job, artifact: 2, level: null, words: 'Tall "leaf"\n\\' };
    await stamp(w, "verdicts", "given_at", at, async () => {
      expect(await rpc("verdict_write", v)).toEqual({ status: 200, body: expect.any(Number) });
    });
    const verdict = { of: "verdict", about: "Pear", artifact: 2, words: v.words, level: null, at };
    await resumed(w, job);
    await end(w, next.run);
    const other = await work(w, job, "check", w.otherSeat);
    await current(w, other, 9, "Answered by the CEO: 3, by the client: 1", [verdict, approval, choice, screen]);
    expect(await locations(w, privateLine)).toEqual([{ location: "os.approvals.words", n: 1 }]);
  });
}

export function refusalAt22(test: Step) {
  check(test, "D8 None and a client refusal still reach both desks without the private reason", async w => {
    const job = await pair(w);
    const choice = await gate(w, job, "choice");
    const approval = await gate(w, job, "approval");
    const id = await ask(w, choice.run, "choice", [1, 2]);
    await respond(w, "choice", id, 1, false);
    await resumed(w, job);
    const q = await ask(w, approval.run, "approval", [2]);
    await respond(w, "approval", q, 2, false, "Kalivo");
    for (const r of [choice, approval]) await current(w, r, 7, "Answered by the CEO: 1, by the client: 1", [
      { of: "approval", about: "Choose", words: null, at: expect.any(String), unread: true, approved: false, artifact: 2 },
      { of: "choice", about: "Choose", words: "Revise", at: expect.any(String), picked: null, offered: [1, 2] },
    ]);
    expect(await locations(w, "Kalivo")).toEqual([{ location: "os.approvals.words", n: 1 }]);
  });
}
