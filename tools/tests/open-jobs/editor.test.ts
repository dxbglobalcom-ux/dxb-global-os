import { expect, it } from "vitest";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { a, b, first, job, load, mode, temp } from "./support/fixtures";
import { requests, take } from "./support/editor";

const front = { id: a, at: first, kind: "front", pid: 123 };
const start = {
  id: a,
  at: first,
  kind: "start",
  session: b,
  name: "Sample job",
  model: "model-2.1[wide]",
  effort: "high",
  prompt: "Begin here",
};
const limits = { takeWithin: 2000, answerWithin: 2000 };

it("37. a closed editor leaves no outstanding request after the take deadline", async () => {
  const { askEditor } = await load("editor");
  const dir = join(temp(), "state");
  const pending = askEditor(dir, { kind: "front", pid: 123 }, { ...limits, takeWithin: 100 });
  expect(await pending).toEqual({ ok: false, reason: "closed" });
  expect(requests(dir)).toEqual([]);
});
it("38. a taken request without a reply reports a silent editor", async () => {
  const { askEditor } = await load("editor");
  const dir = temp();
  const pending = askEditor(dir, { kind: "front", pid: 123 }, { ...limits, answerWithin: 80 });
  const received = await take(dir);
  expect(received.request).toMatchObject({ kind: "front", pid: 123 });
  expect(await pending).toEqual({ ok: false, reason: "silent" });
});
it.each([
  { ok: true, result: "shown" },
  { ok: false, reason: "unavailable" },
])("39. private request and answer round trip and cleanup (ok=$ok)", async (reply) => {
  const { askEditor } = await load("editor");
  const dir = join(temp(), "state");
  const { id, at, ...request } = start;
  const pending = askEditor(dir, request, limits);
  const received = await take(dir);
  received.answer(reply);
  expect(await pending).toEqual(reply);
  expect(received.name).toBe(received.request.id + ".json");
  expect(received.request).toEqual({
    ...start,
    id: expect.stringMatching(/^[a-f0-9-]{36}$/),
    at: expect.any(String),
  });
  expect(received.permissions).toBe(0o600);
  for (const folder of [dir, join(dir, "answers"), join(dir, "requests")]) expect(mode(folder)).toBe(0o700);
  expect(existsSync(received.taken)).toBe(false);
  expect(requests(dir)).toEqual([]);
  expect(readdirSync(join(dir, "answers"))).toEqual([]);
});

it("39. first prompt references the job and optional archive and asks for a short Turkish handover", async () => {
  const { firstPrompt } = await load("editor");
  for (const talkFile of [null, join(temp(), "last talk.md")]) {
    const prompt = firstPrompt({ job: job.id, talkFile });
    expect(prompt.slice(0, 300)).toContain('Skill("dxb-team3")');
    expect(prompt).toContain("node tools/scripts/open-jobs/jobs.mjs show atlas");
    if (talkFile) expect(prompt).toContain(talkFile);
    expect(prompt).toMatch(/stopp|left off|progress|stand/i);
    expect(prompt).toMatch(/Turkish/i);
    expect(prompt).toMatch(/(?:four|4).{0,12}(?:five|5)(?: plain)?\s+lines/i);
    expect(prompt).toMatch(/next/i);
    expect(prompt).toMatch(/wait|before|until|nothing/i);
  }
});
it("39. decisions accept timely, complete requests and reject malformed or stale ones", async () => {
  const { readRequest } = await load("decisions");
  const now = Date.parse(first);
  const options = { now, roots: [temp()] };
  const parse = (req: object) => readRequest(JSON.stringify(req), options);
  expect(readRequest("{", options)).toBeNull();
  expect(parse(front)).toEqual(front);
  for (const effort of ["low", "medium", "high", "xhigh", "max"])
    expect(parse({ ...start, effort })).toEqual({ ...start, effort });
  for (const sign of [-1, 1]) {
    const limit = { ...front, at: new Date(now + sign * 15000).toISOString() };
    expect(parse(limit)).toEqual(limit);
    expect(parse({ ...front, at: new Date(now + sign * 15001).toISOString() })).toBeNull();
  }
  for (const request of [
    {},
    { ...front, id: "other" },
    { ...front, at: "yesterday" },
    { ...front, kind: "unknown" },
    { ...front, pid: undefined },
    { ...start, session: "wrong" },
    { ...start, prompt: undefined },
    { ...start, name: undefined },
    { ...start, effort: "huge" },
    ...["-bad", "A", "two words", "bad/model", ""].map((model) => ({ ...start, model })),
  ]) {
    expect(parse(request)).toBeNull();
  }
});
it("39. show checks absolute resolved paths against all roots with directory boundaries", async () => {
  const { readRequest } = await load("decisions");
  const roots = [temp(), temp()];
  const check = (path: string) =>
    readRequest(JSON.stringify({ id: a, at: first, kind: "show", path }), { now: Date.parse(first), roots });
  expect(check(join(roots[1], "notes", "file.md"))).toMatchObject({ kind: "show" });
  expect(check(roots[0] + "/notes/../file.md")).not.toBeNull();
  expect(check(roots[0] + "/../outside.md")).toBeNull();
  expect(check(roots[0] + "-other/file.md")).toBeNull();
  expect(check("file.md")).toBeNull();
});
it("39. launch produces exactly the separate scope, model, name and prompt arguments", async () => {
  const { launch } = await load("decisions");
  const folder = temp();
  const claude = join(folder, "sample program");
  const prompt = 'Say "two words"\nthen wait';
  expect(launch({ ...start, prompt }, { claude, folder })).toEqual({
    name: "Sample job",
    shellPath: "systemd-run",
    cwd: folder,
    shellArgs: [
      "--user",
      "--scope",
      "--quiet",
      "--collect",
      "-p",
      "MemoryMax=16G",
      "-p",
      "MemorySwapMax=4G",
      "--",
      claude,
      "--session-id",
      b,
      "--model",
      "model-2.1[wide]",
      "--effort",
      "high",
      "--name",
      "Sample job",
      prompt,
    ],
  });
  const prefix = "word ".repeat(14) + "sample";
  const long = launch({ ...start, name: prefix + " another" }, { claude, folder });
  expect(long.name).toBe(prefix);
  expect(long.shellArgs.at(-2)).toBe(prefix);
  const odd = launch({ ...start, name: "-Sample\nnew title" }, { claude, folder });
  expect(odd.name).toMatch(/^[^-\r\n][^\n\r]{0,79}$/);
  expect(odd.shellArgs.at(-2)).toBe(odd.name);
});
it("39. terminal lookup follows parents and ends on loops, zero and missing parents", async () => {
  const { terminalOf } = await load("decisions");
  const parents = new Map([
    [11, 12],
    [12, 44],
    [21, 22],
    [22, 21],
    [31, 0],
  ]);
  let calls = 0;
  const parentOf = (pid: number) => {
    if (++calls > 30) throw new Error("Parent walk did not terminate");
    return parents.get(pid) ?? null;
  };
  expect(terminalOf(11, [33, 44], parentOf)).toBe(1);
  for (const pid of [21, 31, 41]) expect(terminalOf(pid, [33, 44], parentOf)).toBe(-1);
});
it("39. the editor window must contain the repository itself", async () => {
  const { isOurWindow } = await load("decisions");
  const root = temp();
  const repo = join(root, "repo");
  expect(isOurWindow([root, join(repo, "docs"), repo + "2"], repo)).toBe(false);
  expect(isOurWindow([], repo)).toBe(false);
  expect(isOurWindow([root, repo], repo)).toBe(true);
});
it("79. a closed VS Code is opened once, asked again until it is there, and the request is done once", async () => {
  const { askWaking } = await load("editor");
  const dir = temp(), woken: number[] = [];
  let taken: ReturnType<typeof take> | undefined;
  const wake = async () => { woken.push(1); setTimeout(() => { taken = take(dir); taken.then((t) => t.answer({ ok: true, result: "opened" })); }, 250); return true; };
  expect(await askWaking(dir, { kind: "front", pid: 123 }, { takeWithin: 100, answerWithin: 2000, wake, wakeWithin: 3000 })).toEqual({ ok: true, result: "opened" });
  expect(woken).toHaveLength(1);
  expect((await taken)!.request).toMatchObject({ kind: "front", pid: 123 });
  expect(requests(dir)).toEqual([]);
});
it("79. an open VS Code is brought forward after it did what was asked; one that does not come is given up", async () => {
  const { askWaking } = await load("editor");
  const dir = temp(), order: string[] = [];
  const pending = askWaking(dir, { kind: "front", pid: 123 }, { ...limits, wake: async () => order.push("forward") });
  const received = await take(dir);
  order.push("asked");
  received.answer({ ok: true, result: "front" });
  expect(await pending).toEqual({ ok: true, result: "front" });
  expect(order).toEqual(["asked", "forward"]);
  const closed = { ok: false, reason: "closed" }, within = { takeWithin: 60, answerWithin: 500, wakeWithin: 300 };
  expect(await askWaking(dir, { kind: "front", pid: 123 }, { ...within, wake: async () => true })).toEqual(closed);
  expect(await askWaking(dir, { kind: "front", pid: 123 }, { ...within, wake: async () => false })).toEqual(closed);
  expect(await askWaking(dir, { kind: "front", pid: 123 }, within)).toEqual(closed);
  expect(requests(dir)).toEqual([]);
});
