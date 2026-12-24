import { expect } from "vitest";
import { Workspace, bash, criteria, files, initArgs, iso, lines, load, newTool, prompt, open, read, result, text, write, type Agent } from "./workspace";

export * from "./workspace";

export const judges = [1, 2, 3, 4] as const;
type Judge = typeof judges[number];
export const judgeLine = (t: Fixture, j: number) => "PROMPT\tjudge\t" + j + "\t1\t" + prompt(t.judgeFile(j));
export const badScore: Ballot = { edit: (p, n, j) => { if (j === 1 && n === 1) p.scores.A.true = 10.5; } };
export const pairIds = ["p1", "p2", "p3", "p4", "p5"];
export const runIds = ["so1", "so2", "so3", "sn1", "sn2", "sn3", "uo1", "uo2", "un1", "un2"];
type Side = "old" | "new";
type Vote = Side | "tie" | "A" | "B";
export type Ballot = {
  plain?: number,
  votes?: (Vote | [Vote, Vote])[],
  edit?: (pair: any, n: number, j: number, newLetter: "A" | "B") => void,
  transform?: (body: any, j: number) => string,
  judge1?: Agent,
  judge2?: Agent,
  judge3?: Agent,
  judge4?: Agent;
};
export type Options = Ballot & {
  runs?: Record<string, Agent>,
  copy?: (t: Fixture) => void,
  cap?: string,
  skipLock?: boolean;
};
export const better: Options = { votes: ["new"], plain: 9.1 };
export function seen(...runs: Agent[]): Record<string, Agent> {
  return { sn1: runs[0], sn2: runs[1] ?? runs[0], sn3: runs[2] ?? runs[0] };
}
export function old(...runs: Agent[]): Record<string, Agent> {
  return { so1: runs[0], so2: runs[1] ?? runs[0], so3: runs[2] ?? runs[0] };
}
export const unseen = (opts: Agent) => ({ un1: opts, un2: opts });

// The two named stops split BASE step 3 at the copy and seal boundaries.
type Step = 1 | "firstBrief" | 2 | "afterRound" | "beforeBrief" | 3 | 4 | 5 | 6 | 7;

export class Fixture extends Workspace {
  prefix = "";
  first = "";
  second = "";
  paired = "";
  replies: Record<string, string> = {};

  init(...args: string[]) {
    const out = this.ok(...initArgs, ...args);
    this.old = files(this.path("sides"))[0];
    return out;
  }
  jobs() {
    for (const job of ["seen", "unseen"]) {
      write(this.path("jobs/" + job + "/job.md"), "Do the " + job + " job.\n");
      write(this.path("jobs/" + job + "/criteria.md"), criteria);
    }
  }
  startRound(time = "10:05") {
    this.time = time;
    const out = this.run("round");
    this.round++;
    const key = this.key;
    this.copy = Object.keys(key.sides).find(k => key.sides[k].round === this.round)!;
    expect(out).toBe(lines("ROUND " + this.round, "COPY " + this.copyPath));
  }
  issue(time = "10:10") {
    this.time = time;
    this.second = this.run("brief");
    return this.second;
  }
  add(id: string, side: "so" | "sn" | "uo" | "un", i: number, start: string, a: Agent = {}) {
    const job = side[0] === "s" ? "seen" : "unseen";
    const which = side[1] === "o" ? "old" : "new";
    const row = (this.second + "\n" + this.first).split("\n").find(s => s.startsWith(`PROMPT\t${job}\t${which}\t`));
    const token = which === "old" ? this.old : this.copy;
    const printed = row?.split("\t")[4];
    expect(printed, side + " prompt").toBe(prompt(this.brief(token, job === "seen" ? 1 : 2)));
    const numbers = { so: [1, 2, 3], sn: [4, 5, 6], uo: [1, 2], un: [3, 4] }[side];
    const k = numbers[i - 1] ?? (7 + i - numbers.length - 1);
    this.agent(this.prefix + id, {
      start,
      prompt: printed,
      output: { so: 100000, sn: 90000, uo: 20000, un: 21000 }[side],
      final: result(`Result of ${job} run ${k}.`),
      ...a,
      calls: [...(a.skipOpen ? [] : [load(this.path("sides/" + token + "/SKILL.md"))]), ...(a.calls ?? [])]
    });
  }
  step4(o: Options = {}, later = false, onlyNew = false) {
    const h = later ? "14" : "11";
    for (const [side, times] of [["sn", ["00", "01", "02"]], ["uo", ["10", "11"]], ["un", ["20", "21"]]] as const) {
      if (onlyNew && side === "uo") continue;
      times.forEach((m, k) => this.add(side + (k + 1), side, k + 1, h + ":" + m, o.runs?.[side + (k + 1)]));
    }
  }
  pairs(time = "11:40") {
    this.time = time;
    this.paired = this.run("pairs");
    return this.paired;
  }
  judge(j: Judge, o: Ballot = {}, id = "j" + j, start = "12:0" + (j - 1)) {
    const row = this.paired.split("\n").find(s => s.startsWith("PROMPT\tjudge\t" + j + "\t"));
    const printed = prompt(this.judgeFile(j));
    expect(row, "pairs output for judge " + j).toBe(judgeLine(this, j));
    const key = this.key.pairs[this.round];
    const pairs = (j <= 2 ? ["p1", "p2", "p3"] : ["p4", "p5"]).map(pair => {
      const n = Number(pair.slice(1)), index = n - 1;
      const newLetter = key[pair]["judge" + j + "A"] === "new" ? "A" : "B";
      const scores = { A: { true: 8, plain: 8 }, B: { true: 8, plain: 8 } };
      if (n <= 3 && o.plain !== undefined) scores[newLetter].plain = o.plain;
      const v = o.votes?.[index] ?? "tie";
      const choice = Array.isArray(v) ? v[(j - 1) % 2] : v;
      const winner = choice === "new" ? newLetter : choice === "old" ? (newLetter === "A" ? "B" : "A") : choice;
      const item = {
        pair,
        scores,
        winner,
        wrong: [],
        reasons: (n <= 3 ? "Seen reason " : "UNSEEN-SECRET ") + pair + " " + j + "."
      };
      o.edit?.(item, n, j, newLetter);
      return item;
    });
    const body = { pairs, closing: (j <= 2 ? "Seen" : "UNSEEN-SECRET") + " closing " + j + "." };
    const reply = o.transform ? o.transform(body, j) : JSON.stringify(body);
    this.replies[this.prefix + id] = reply;
    this.agent(this.prefix + id, {
      start,
      prompt: printed,
      model: "m-kid",
      output: 10000,
      calls: [load(this.judgeFile(j))],
      final: "=== REPLY ===\n" + reply,
      ...o[`judge${j}`]
    });
  }
  judges(o: Ballot = {}, later = false) {
    for (const j of judges) this.judge(j, o, "j" + j, (later ? "15:0" : "12:0") + (j - 1));
  }
  decide(time = "13:00") {
    this.time = time;
    const out = this.run("verdict");
    expect(out).toBe(this.md);
    return this.verdict;
  }
  base(step: Step, o: Options = {}, custom?: string) {
    if (custom) this.loop = custom;
    this.init(...(custom ? ["--loop", custom] : []), ...(o.cap ? ["--cap", o.cap] : []));
    this.jobs();
    this.time = "08:05";
    if (!o.skipLock) this.run("lock");
    this.time = "08:10";
    if (step === 1) return this;
    this.first = this.run("brief");
    if (step === "firstBrief") return this;
    for (const [i, start] of ["09:00", "09:01", "09:02"].entries()) this.add("so" + (i + 1), "so", i + 1, start, o.runs?.["so" + (i + 1)]);
    if (step === 2) return this;
    // CONTRACT? F4/F16 need an invalid old run, but §5.6 requires three valid ones. Add a fourth.
    if (o.runs?.so4) this.add("so4", "so", 4, "09:03", o.runs.so4);
    this.startRound();
    if (step === "afterRound") return this;
    write(this.copyPath + "/tool.sh", newTool);
    o.copy?.(this);
    this.time = "10:10";
    if (step === "beforeBrief") return this;
    this.issue();
    if (step === 3) return this;
    this.step4(o);
    this.time = "11:40";
    if (step === 4) return this;
    this.pairs();
    if (step === 5) return this;
    this.judges(o);
    this.time = "13:00";
    if (step === 7) this.decide();
    return this;
  }
}
export const base = (step: Step, o: Options = {}) => new Fixture().base(step, o);
export function stopped(t: Fixture, second = true) {
  t.add("lateSeen", "sn", 4, "11:30", { unfinished: true });
  if (second) t.add("lateUnseen", "un", 3, "11:31", { unfinished: true });
  t.time = "12:00";
}
export function shortRound(noCall = false) {
  const t = base(3);
  t.add(
    "u1",
    "sn",
    1,
    "11:00",
    { unfinished: true, calls: [{}], child: { calls: [{}, {}], start: "11:03", end: "11:04" } }
  );
  t.add("u2", "sn", 2, "11:01", { unfinished: true, skipOpen: noCall });
  t.time = "13:00";
  return t;
}
export function complete(t: Fixture, id: string) {
  const path = t.transcript(id);
  const rows = read(path).trimEnd().split("\n");
  const last = JSON.parse(rows.pop()!);
  last.message.stop_reason = "end_turn";
  write(path, lines(...rows, JSON.stringify(last)));
}

export function family(t: Fixture, model = "m-kid") {
  t.agent("r1", {
    output: 10000,
    calls: [
      { at: "10:00:02.900", hook: true, error: true, answer: "refused" },
      { ...open(), at: "10:00:05", answer: [text("four"), { type: "image" }, { type: "image" }] }
    ]
  });
  t.agent("k1", {
    start: "10:00:08",
    parent: "r1",
    via: "tu_a",
    model: "m-kid",
    output: 50000,
    calls: [
      { ...bash("echo a\necho b"), at: "10:00:09", answer: "abc" },
      { at: "10:00:10", hook: true, error: true },
      { ...open("tu_b"), at: "10:00:11" }
    ]
  });
  t.agent("k2", { start: "10:00:12", parent: "k1", via: "tu_b", model, output: 20000 });
  t.agent("z1", { output: 10000, calls: [open("call_0")] });
  t.agent("z2", { output: 10000, parent: "z1", via: "call_0" });
}
export const user = { type: "user", timestamp: iso("10:00"), message: { content: "Say hello." } };

export function sessionCopy(t: Fixture, id: string, kind: "cut" | "long" | "whole") {
  const source = t.transcript(id), dest = t.transcript(id, "s2");
  const body = read(source);
  write(dest, kind === "cut" ? lines(...body.split("\n").slice(0, 2))
    : kind === "long" ? body + '{"type":"data-flow-records"}\n' : body);
  write(dest.replace(".jsonl", ".meta.json"), read(source.replace(".jsonl", ".meta.json")));
  return dest;
}

export function changeRun(t: Fixture, id: string, kind: "cut" | "replace") {
  const path = t.transcript(id), body = read(path);
  const updated = kind === "cut" ? lines(...body.trimEnd().split("\n").slice(0, -1))
    : body.replace(/Result of (?:un)?seen run \d+\./, "Another text.");
  expect(updated).not.toBe(body);
  write(path, updated);
}

export function nextCopy(cap?: string) {
  const t = base(7, { plain: 6.9, cap });
  expect(t.verdict.outcome).toBe("lost");
  const firstLock = read(t.path("lock.json"));
  expect(JSON.parse(firstLock).at).toBe(iso("08:05"));
  const prior = t.copy;
  t.startRound("13:05");
  expect(t.copy).not.toBe(prior);
  expect(t.info.round).toBe(2);
  expect(read(t.copyPath + "/tool.sh")).toBe(newTool);
  expect(read(t.path("lock.json"))).toBe(firstLock);
  write(t.copyPath + "/tool.sh", newTool + "echo next\n");
  t.prefix = "second";
  t.time = "13:10";
  return t;
}

export function secondRuns() {
  const t = nextCopy();
  t.issue("13:10");
  t.step4({}, true, true);
  t.time = "14:40";
  return t;
}
