import { expect } from "vitest";
import { call, job, move, needs, one, part, ready, scalar, stage, take, type Stage } from "../../runs/fixtures/stage.ts";
import { args, brief, deny, serverFields, snapshot, write, type Entry, type Step } from "../fixtures/desk.ts";
import { asHeadline, line, open, page, read, type Reader, type Row } from "../fixtures/slice.ts";

type Desk = Reader & {
  mark: string; planner: Reader; check: string; source: string; spare: string; request: string;
};

// Same service, same owner, same request identifiers, same positions and kinds.
// Even the companies' own jobs have a twin with different words.
async function mirror(w: Stage, company_id: string, client_id: string | null, mark: string, ids: string[]): Promise<Desk> {
  const parent = await job(w, { company_id, client_id, owner_id: w.worker });
  await move(w, "job", parent, "routed");
  const add = async (kind = "work") => {
    const row = await ready(w, parent, { company_id, kind, agent_id: w.agent });
    return { ...row, run: await take(w, row.part) };
  };
  const planner = await add("plan");
  const maker = await add();
  const inspector = await add("check");
  const target = await part(w, parent, { company_id });
  const spare = await part(w, parent, { company_id });
  const put = async (n: number, run: string, e: Entry) =>
    expect(await write(w, run, { headline: mark + n, body: mark + "b" + n, request: ids[n], ...e })).toBe(n);
  expect(await brief(w, parent, mark + 1, mark + "b1")).toBe(1);
  await put(2, planner.run, { kind: "decision" });
  await put(3, planner.run, { kind: "plan" });
  await put(4, maker.run, { kind: "result" });
  expect(await scalar(w.engine, "run_end", maker.run, "done")).toBe("done");
  await needs(w, parent, target, maker.part);
  await put(5, planner.run, { kind: "spec", part: target, inputs: [4, 2],
    places: [null, mark + "p"], reasons: [mark + "a", mark + "z"] });
  await put(6, inspector.run, { kind: "note", part: target });
  await put(7, planner.run, { kind: "note", part: target });
  await put(8, planner.run, { kind: "open_item" });
  await move(w, "part", target, "ready");
  const run = await take(w, target);
  await put(9, run, { kind: "handover" });
  await put(10, run, { kind: "result" });
  return { job: parent, part: target, run, mark, spare, planner, check: inspector.part,
    source: maker.part, request: ids[10] };
}

function expected(d: Desk, at: number) {
  function row(section: string, ordinal: number, n: number, values: Row = {}) {
    return line(section, at, { ordinal, entry: n, kind: section, headline: d.mark + n,
      body: d.mark + "b" + n, whole: true, ...values });
  }
  const done = { kind: "result", part: d.source, outcome: "done", stands: true };
  const extra = row("open_item", 11, 11, { part: d.part });
  const rows = [
    row("spec", 1, 5, { part: d.part }), row("brief", 1, 1), row("decision", 2, 2), row("plan", 1, 3),
    row("handover", 1, 9, { part: d.part }), row("check_note", 6, 6, { kind: "note", part: d.check }),
    row("input", 1, 4, { ...done, why: d.mark + "a" }),
    row("input", 2, 2, { kind: "decision", place: d.mark + "p", why: d.mark + "z", body: null }),
    row("own_result", 1, 10, { kind: "result", part: d.part, stands: false }),
    row("note", 7, 7, { part: d.planner.part }), row("open_item", 8, 8, { part: d.planner.part }),
    ...(at === 11 ? [extra] : []), row("result", 1, 4, { ...done, body: null }),
  ];
  const all = [row("brief", 1, 1), row("decision", 2, 2), row("plan", 3, 3), row("result", 4, 4, done),
    row("spec", 5, 5, { part: d.part }), row("note", 6, 6, { part: d.check }), row("note", 7, 7, { part: d.planner.part }),
    row("open_item", 8, 8, { part: d.planner.part }), row("handover", 9, 9, { part: d.part }),
    row("result", 10, 10, { part: d.part, stands: false }), ...(at === 11 ? [extra] : [])];
  return { rows, all };
}

async function observe(w: Stage, d: Desk, at: number, other: Desk) {
  const { rows, all } = expected(d, at);
  const slice = await read(w, d, at);
  expect(slice).toEqual(rows);
  for (const section of new Set(rows.map((r) => r.section))) {
    expect(await page(w, d, at, section)).toEqual(rows.filter((r) => r.section === section).map(asHeadline));
  }
  expect(await page(w, d, at, "all")).toEqual(all.map(asHeadline));
  // The planner sees the same note from the other side. Both jobs have a
  // note numbered 7, each addressed to a different part.
  const sent = line("own_note", at, { ordinal: 7, entry: 7, kind: "note", part: d.part,
    headline: d.mark + 7, body: d.mark + "b7", whole: true });
  expect((await read(w, d.planner, at)).filter((row) => row.section === "own_note")).toEqual([sent]);
  expect(await page(w, d.planner, at, "own_note")).toEqual([asHeadline(sent)]);
  const opened = [];
  for (const row of all) {
    const answer = await open(w, d, at, row.entry);
    expect(answer).toMatchObject({ kind: row.kind, headline: row.headline, body: row.body,
      outcome: row.outcome, stands: row.stands });
    if (row.entry === 5) expect(answer).toMatchObject({
      inputs: [4, 2], places: [null, d.mark + "p"], reasons: [d.mark + "a", d.mark + "z"],
    });
    opened.push(answer);
  }
  const before = await snapshot(w);
  expect(await write(w, d.run, { kind: "result", request: d.request, headline: d.mark + 10, body: d.mark + "b10" })).toBe(10);
  expect(await snapshot(w)).toEqual(before);
  const failures = [];
  for (const kind of ["note", "spec"]) {
    const request = w.id();
    const ask = async (part: string) => {
      const values = args(w, d.run, { kind, part, headline: "canary_caller", body: "canary_body", request });
      const failure = await deny(w, "desk_write", values, "desk.no_such_part");
      return serverFields(failure);
    };
    const absent = await ask(w.missing);
    expect(await ask(other.spare)).toEqual(absent);
    expect(await ask(other.part)).toEqual(absent);
    failures.push(absent);
  }
  const missing = at + 1;
  failures.push(serverFields(await deny(w, "desk_open", [d.run, missing], "desk.no_such_entry")));
  for (const e of [
    { kind: "open_item", replaces: missing },
    { kind: "spec", part: d.spare, body: "instructions", inputs: [missing], places: [null], reasons: ["canary_input"] },
  ]) {
    const error = await deny(w, "desk_write", args(w, d.run, e), "desk.no_such_entry");
    failures.push(serverFields(error));
  }
  return { slice, opened, failures };
}

async function pair(w: Stage, company: string, client: string | null) {
  const ids = Array.from({ length: 13 }, () => w.id());
  const a = await mirror(w, w.company, w.client, "canary_east", ids);
  const b = await mirror(w, company, client, "canary_west", ids);
  const more = (d: Desk, n: number) => write(w, d.run, { kind: "open_item", request: ids[n],
    headline: d.mark + n, body: d.mark + "b" + n });
  const east = await observe(w, a, 10, b);
  await observe(w, b, 10, a);
  expect(await more(b, 11)).toBe(11);
  expect(await observe(w, a, 10, b)).toEqual(east);
  const west = await observe(w, b, 11, a);
  expect(await more(a, 11)).toBe(11);
  expect(await more(a, 12)).toBe(12);
  expect(await observe(w, b, 11, a)).toEqual(west);
  expect(await one(w.reader, "select headline from os.desk_entries where job_id=$1 and number=12", [a.job]))
    .toEqual({ headline: "canary_east12" });
}

// Keep the numbers aligned while the two lines have different successors.
async function differentLines(w: Stage, company_id: string, client_id: string | null) {
  async function desk(company_id: string, client_id: string | null, mark: string) {
    const parent = await job(w, { company_id, client_id, owner_id: w.worker });
    await move(w, "job", parent, "routed");
    const planner = await ready(w, parent, { company_id, agent_id: w.agent });
    const run = await take(w, planner.part);
    const put = (n: number, replaces?: number) =>
      write(w, run, { kind: "decision", replaces, headline: mark + n, body: mark });
    expect(await put(1)).toBe(1);
    return { ...planner, run, mark, put };
  }
  const east = await desk(w.company, w.client, "east");
  const west = await desk(company_id, client_id, "west");
  expect(await east.put(2, 1)).toBe(2);
  expect(await west.put(2)).toBe(2);

  async function inspect(d: typeof east, at: number, live: number[], successor: number | null) {
    const expected = live.map((n) => line("decision", at, { ordinal: n, entry: n, kind: "decision",
      headline: d.mark + n, body: d.mark, whole: true }));
    expect(await read(w, d, at)).toEqual([
      line("spec", at, { ordinal: 1 }), line("brief", at, { ordinal: 1 }), ...expected,
    ]);
    for (const section of ["decision", "all"]) {
      expect(await page(w, d, at, section)).toEqual(expected.map(asHeadline));
    }
    expect(await one(w.engine, ...call("desk_open", d.run, 1))).toMatchObject({
      kind: "decision", headline: d.mark + 1, body: d.mark, from_part: d.part, replaced_by: successor,
    });
  }

  await inspect(east, 2, [2], 2);
  await inspect(west, 2, [1, 2], null);
  await deny(w, "desk_write", args(w, east.run, { kind: "decision", replaces: 1 }), "desk.not_in_force");
  expect(await west.put(3, 1)).toBe(3);
  await inspect(east, 2, [2], 2);
  expect(await east.put(3, 2)).toBe(3);
  await inspect(east, 3, [3], 2);
  await inspect(west, 3, [2, 3], 3);
}

export function separation(test: Step) {
  test("D Same company, different clients", 120_000, () => stage((w) => pair(w, w.company, w.neighbour)));
  test("D Different companies", 120_000, () => stage((w) => pair(w, w.otherCompany, w.foreign)));
  test("D Different jobs of one client", 120_000, () => stage((w) => pair(w, w.company, w.client)));
  test("D Company work beside a client's job", 120_000, () => stage((w) => pair(w, w.company, null)));
  for (const scope of ["different clients", "different companies", "one client", "company and client"]) {
    test("D Equal numbers, separate replacements across " + scope, 60_000, () => stage((w) => {
      if (scope === "different companies") return differentLines(w, w.otherCompany, w.foreign);
      const client = scope === "different clients" ? w.neighbour : scope === "one client" ? w.client : null;
      return differentLines(w, w.company, client);
    }));
  }
}
