import type { Boxes } from "./boxes.ts";
import { WallRefused, fields, integer, text, type Ask, type Edit, type Hand, type Order, type Read,
  type Shell, type Stop, type Write } from "./contract.ts";
import { hand } from "./rooms.ts";
import { capture, reply } from "./output.ts";
import { diskCause } from "./probe.ts";

type Script = { op: "shell"; script: string; seconds: number };
type Job = Order | Script;
type Answer = Shell | Read | Write | Edit;
type Ticket = { job: Job; answer: (result: Answer) => void };

function empty(job: Job, stopped: "closed" | "start"): Answer {
  if (job.op !== "shell") return { ok: false, why: stopped };
  return { exit: null, stopped, signal: null, out: "", err: "", outBytes: 0, errBytes: 0, ms: 0 };
}

function run(boxes: Boxes, folder: string, job: Job, finish: (result: Answer) => void) {
  const shell = job.op === "shell";
  const out = capture(8000, 16000);
  const err = capture(2000, 8000);
  const frame = Buffer.allocUnsafe(shell ? 0 : 6_000_000);
  let size = 0;
  let stopped: Stop | null = null;
  let timer: NodeJS.Timeout | undefined;
  let start = performance.now();

  function stop(reason: Stop) {
    if (stopped) return;
    stopped = reason;
    box.kill();
  }
  function count() {
    if (out.bytes + err.bytes > 8_000_000) stop("output");
  }

  const box = boxes.start(hand(folder, "hand", !shell), {
    ready(child) {
      start = performance.now();
      timer = setTimeout(() => stop("time"), shell ? job.seconds * 1000 : 60_000);
      child.stdin.end((shell ? job.script : JSON.stringify(job)) + "\0");
    },
    out(data) {
      if (shell) {
        out.push(data);
        count();
      } else {
        if (size + data.length > frame.length) stop("output");
        else size += data.copy(frame, size);
      }
    },
    err(data) {
      err.push(data);
      count();
    },
    failure: started => stop(started ? "machine" : "start"),
    exit(_, signal, started) {
      clearTimeout(timer);
      if (!started) stopped ??= "start";
      else if (signal) stopped ??= "machine";
    },
    close(code, signal) {
      clearTimeout(timer);
      const ms = Math.round(performance.now() - start);
      if (shell) {
        finish({ exit: stopped ? null : code, signal, stopped, out: out.value(), err: err.value(),
          outBytes: out.bytes, errBytes: err.bytes, ms });
      } else if (stopped || code !== 0) {
        finish({ ok: false, why: stopped && stopped !== "output" ? stopped : "failed" });
      } else finish(reply(job, frame.subarray(0, size)));
    },
  });
  return { stop, removed: box.removed };
}

export function hands(ask: Ask, boxes: Boxes, state: () => "closed" | "not_yet" | "working", disk: (cause: string) => void) {
  const folder = ask.folder!;
  const waiting: Ticket[] = [];
  const active = new Set<ReturnType<typeof run>>();
  let writing = false;
  let diskStop = false;
  let looking = 0;
  let interval: NodeJS.Timeout | undefined;

  function check(name: Hand) {
    if (state() === "closed") throw new WallRefused("closed");
    if (!ask.hands.includes(name)) throw new WallRefused("hands");
    if (state() !== "working") throw new WallRefused("not_yet");
  }

  async function look() {
    if (state() !== "working") return;
    looking++;
    const cause = await diskCause(boxes, folder).catch(() => "silent");
    looking--;
    if (cause) disk(cause);
  }

  function pump() {
    while (state() === "working" && active.size < 4 && waiting.length) {
      const { job, answer } = waiting[0];
      const writer = job.op === "edit" || job.op === "write";
      if (writer && writing) break;
      waiting.shift();
      try {
        const task = run(boxes, folder, job, async result => {
          await Promise.all([look(), task.removed.then(ok => { if (!ok) disk("scope"); })]);
          active.delete(task);
          if (!active.size) {
            clearInterval(interval);
            interval = undefined;
          }
          if (writer) writing = false;
          if (diskStop && "stopped" in result && !result.stopped) {
            answer({ ...result, exit: null, stopped: "disk" });
          } else if (diskStop && "ok" in result && result.ok) answer({ ok: false, why: "disk" });
          else answer(result);
          pump();
        });
        if (writer) writing = true;
        active.add(task);
        interval ??= setInterval(() => { if (!looking) void look(); }, 1000);
      } catch { answer(empty(job, "start")); }
    }
  }

  function enqueue<T extends Answer>(job: Job) {
    if (waiting.length >= 16) throw new WallRefused("busy");
    return new Promise<T>(resolve => {
      waiting.push({ job, answer: result => resolve(result as T) });
      pump();
    });
  }

  function stop(disk: boolean) {
    diskStop = disk;
    clearInterval(interval);
    for (const ticket of waiting.splice(0)) ticket.answer(empty(ticket.job, "closed"));
    for (const task of active) task.stop(disk ? "disk" : "closed");
  }

  const pathOK = (p: string) => text(p) && integer(Buffer.byteLength(p), 1, 4096);
  const shape = { ok: false, why: "shape" } as const;
  const tooBig = { ok: false, why: "too_big" } as const;
  return {
    stop,
    async shell(script: string, options: { seconds?: number } = {}) {
      check("shell");
      const { seconds = 120 } = options ?? {};
      if (!fields(options, ["seconds"]) || !integer(seconds, 1, 600) ||
        !text(script) || !integer(Buffer.byteLength(script), 1, 200_000)) throw new WallRefused("shape");
      return enqueue<Shell>({ op: "shell", script, seconds });
    },
    async read(path: string, options: { from?: number; lines?: number } = {}) {
      check("read");
      const { from = 1, lines = 2000 } = options ?? {};
      if (!pathOK(path) || !fields(options, ["from", "lines"]) || !integer(from, 1) || !integer(lines, 1, 2000)) return shape;
      return enqueue<Read>({ op: "read", path, from, lines });
    },
    async write(path: string, value: string) {
      check("write");
      if (!pathOK(path) || !text(value)) return shape;
      if (Buffer.byteLength(value) > 1_000_000) return tooBig;
      return enqueue<Write>({ op: "write", path, text: value });
    },
    async edit(path: string, old: string, replacement: string, options: { all?: boolean } = {}) {
      check("edit");
      const { all = false } = options ?? {};
      if (!pathOK(path) || !text(old) || !old || !text(replacement) ||
        !fields(options, ["all"]) || typeof all !== "boolean") return shape;
      if (Buffer.byteLength(old) > 1_000_000 || Buffer.byteLength(replacement) > 1_000_000) return tooBig;
      return enqueue<Edit>({ op: "edit", path, old, replacement, all });
    },
  };
}
