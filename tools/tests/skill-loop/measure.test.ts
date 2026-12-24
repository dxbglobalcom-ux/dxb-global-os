import { rmSync } from "node:fs";
import { expect, test } from "vitest";
import { Fixture, open, sessionCopy, answer, block, family, iso, read, response, text, user, write } from "./fixtures";

const outside = { kind: null, job: null, side: null, round: null, judge: null, touchedLive: null, valid: null, why: [] };
const args = ["measure", "--agent", "r"];
test("M1 duplicate responses, distinct actions and timestamp range", () => {
  const t = new Fixture();
  const a = { input: 100, creation: 2000, output: 50 }, b = { input: 10, creation: 500, read: 2000, output: 30 };
  const path = t.raw("r", [
    user,
    response("msg_1", [{ type: "thinking" }], a),
    response("msg_1", [text("thinking done")], a),
    response("msg_1", [block("a")], a),
    answer("a"),
    response("msg_2", [block("b")], b),
    response("msg_2", [block("c")], b),
    answer("b"),
    answer("c"),
    response("msg_3", [text("done")], { input: 5, read: 2500, output: 20 }, "10:07:30", "end_turn"),
    { type: "data-flow-records" }
  ]);
  expect(t.measure("r")).toEqual({
    ...outside,
    agentId: "r",
    transcript: path,
    models: ["m-run"],
    efforts: ["high"],
    start: iso("10:00"),
    end: iso("10:07:30"),
    minutes: 7.5,
    responses: 3,
    tokens: { input: 115, write5m: 2500, write1h: 0, read: 4500, output: 100 },
    startingLoad: 2100,
    actions: 3,
    refusals: 0,
    errors: 0,
    searches: 0,
    finished: true,
    markers: false,
    dollars: 0.065650,
    coldDollars: 0.065650,
    children: [],
    total: { actions: 3, refusals: 0, dollars: 0.065650, coldDollars: 0.065650 }
  });
});

test("M2 cold reads use only the preceding response", () => {
  const t = new Fixture();
  t.raw("r", [
    user,
    ...[[500, 1000], [100, 2500], [0, 2600], [0, 100]].map(([creation, read], i) =>
      response(
        "msg_" + i,
        [text("r")],
        { input: 10, output: 10, creation, read },
        i === 3 ? "10:05" : "10:0" + i,
        i === 3 ? "end_turn" : "tool_use"
      ))
  ]);
  expect(t.measure("r")).toMatchObject({ responses: 4, dollars: 0.022600, coldDollars: 0.060600 });
});

test("M3 split writes and missing cache details", () => {
  const t = new Fixture();
  t.agent("r", { calls: [], creation: 1000, split: [400, 600] });
  expect(t.measure("r")).toMatchObject({ tokens: { write5m: 400, write1h: 600 }, dollars: 0.032000 });
  t.agent("r", { calls: [], creation: 1000 });
  expect(t.measure("r")).toMatchObject({ tokens: { write5m: 1000, write1h: 0 }, dollars: 0.020000 });
});

test("M4 children at two levels exclude unrelated families", () => {
  const t = new Fixture();
  family(t);
  expect(t.measure("r1")).toMatchObject({
    actions: 2,
    refusals: 1,
    dollars: 1,
    coldDollars: 1,
    children: [
      {
        ...outside,
        agentId: "k1",
        actions: 3,
        refusals: 1,
        dollars: 0.5,
        children: [{ ...outside, agentId: "k2", children: [], actions: 1, dollars: 0.2 }]
      }
    ],
    total: { actions: 6, refusals: 2, dollars: 1.7, coldDollars: 1.7 }
  });
  expect(t.measure("k1").total).toEqual({ actions: 4, refusals: 1, dollars: 0.7, coldDollars: 0.7 });
});

test("M5 unknown model in a grandchild", () => {
  const t = new Fixture();
  family(t, "m-none");
  t.command(["measure", "--agent", "r1"], "E_PRICE_UNKNOWN", ["m-none"]);
});

test("M6 price tier changes above the threshold only", () => {
  const t = new Fixture();
  const usage = { creation: 400, read: 500, output: 10 };
  t.raw("r", [
    user,
    response("a", [block("x")], { ...usage, input: 100 }, "10:00", "tool_use", "m-tier"),
    answer("x"),
    response("b", [text("done")], { ...usage, input: 101 }, "10:05", "end_turn", "m-tier")
  ]);
  expect(t.measure("r")).toMatchObject({ dollars: 0.007505, coldDollars: 0.008255 });
});

test("M7 basis mismatch, null and absent speed", () => {
  const t = new Fixture();
  t.agent("r", { calls: [], speed: "fast" });
  t.command(args, "E_PRICE_BASIS", ["speed", "fast"]);
  for (const speed of [null, undefined]) {
    t.agent("r", { calls: [], speed, output: 10000 });
    expect(t.measure("r")).toMatchObject({ responses: 1, dollars: 1 });
  }
});

test("M8 search fees", () => {
  const t = new Fixture();
  t.agent("r", { calls: [{ search: 1 }, { search: 2 }], output: 10000 });
  expect(t.measure("r")).toMatchObject({ searches: 3, dollars: 1.03, coldDollars: 1.03 });
});

test("M9 hook refusals and errors are disjoint", () => {
  const t = new Fixture();
  t.agent("r", { calls: [{ error: true, hook: true }, { error: true }, { error: true, reject: true }, { hook: true }] });
  expect(t.measure("r")).toMatchObject({ refusals: 2, errors: 2 });
});

test("M10 unfinished and synthetic endings", () => {
  const t = new Fixture();
  t.agent("r", { unfinished: true });
  expect(t.measure("r")).toMatchObject({ finished: false, markers: false });
  const path = t.agent("r");
  write(path, read(path) + JSON.stringify(response("fake", [], { output: 10000 }, "10:06", "end_turn", "<synthetic>", "medium")) + "\n");
  expect(t.measure("r")).toMatchObject({ finished: false, markers: false, models: ["m-run"], efforts: ["high"], responses: 2, dollars: 0 });
});

test("M11 each model priced independently", () => {
  const t = new Fixture();
  t.raw("r", [
    user,
    response("a", [block("a")], { output: 10000 }),
    answer("a"),
    response("b", [text("done")], { output: 10000 }, "10:05", "end_turn", "m-kid", "medium")
  ]);
  expect(t.measure("r")).toMatchObject({ models: ["m-run", "m-kid"], efforts: ["high", "medium"], dollars: 1.1 });
});

test("M12 choose by bytes then path unless session or transcript is explicit", () => {
  const t = new Fixture();
  t.command(["measure", "--agent", "absent123"], "E_NO_TRANSCRIPT", ["absent123"]);
  const first = t.agent("duplicate");
  const second = t.agent("duplicate", { session: "s2", output: 10000 });
  expect(t.measure("duplicate")).toMatchObject({ transcript: second, dollars: 1 });
  for (const [session, transcript, dollars] of [["s1", first, 0], ["s2", second, 1]] as const) {
    const record = t.measure("duplicate", "--session", session);
    expect(record).toMatchObject({ agentId: "duplicate", transcript, dollars });
    expect(JSON.parse(t.ok("measure", "--transcript", transcript))).toEqual(record);
  }
  t.agent("duplicate", { output: 20000 });
  expect(t.measure("duplicate")).toMatchObject({ transcript: first, dollars: 2 });
});

test("M13 interior corruption and partial last line", () => {
  const t = new Fixture();
  const path = t.agent("r");
  const body = read(path), rows = body.trimEnd().split("\n");
  rows.splice(2, 0, "{");
  write(path, rows.join("\n") + "\n");
  t.command(args, "E_TRANSCRIPT", ["agent-r.jsonl", "3"]);
  write(path, body + "{");
  expect(t.measure("r")).toMatchObject({ responses: 2, finished: true, markers: true });
});

test("M14 child survives parent selection and missing metadata across sessions", () => {
  const t = new Fixture();
  const first = t.agent("r", { output: 10000, calls: [open()] });
  const child = t.agent("k", { model: "m-kid", output: 100000, parent: "r", via: "tu_a" });
  const second = sessionCopy(t, "r", "long");
  const check = (record: any, transcript: string) => expect(record).toMatchObject({
    transcript, children: [{ agentId: "k", transcript: child }], total: { actions: 2, dollars: 2 }
  });
  check(t.measure("r"), second);
  check(t.measure("r", "--session", "s1"), first);
  for (const path of [first, second]) check(JSON.parse(t.ok("measure", "--transcript", path)), path);
  const cut = sessionCopy(t, "k", "cut");
  check(t.measure("r"), second);
  for (const path of [second, cut]) rmSync(path.replace(".jsonl", ".meta.json"));
  check(t.measure("r"), second);
  expect(t.ok("actions", "--agent", "r").split("\n")[1]).toBe("1.1\tt+0s\tRead\t2 ch\t-\t/x");
});

test("M15 add exact fractional costs before rounding the total", () => {
  const t = new Fixture();
  const half = { model: "m-kid", calls: [], read: 249 };
  t.agent("k", half);
  expect.soft(t.measure("k")).toMatchObject({ dollars: 0.000125, coldDollars: 0.000498 });
  t.agent("r", { ...half, child: half });
  expect(t.measure("r").total).toMatchObject({ dollars: 0.000249 });
});
