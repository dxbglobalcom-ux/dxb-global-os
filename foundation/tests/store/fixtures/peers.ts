import { spawn } from "node:child_process";
import { join } from "node:path";
import assert from "node:assert/strict";
import { limits } from "./trial.ts";
import { checkAnswer, type Site } from "./disk.ts";
import type { Answer, Version } from "./door.ts";

export type Job = { action: "take" | "limited" | "grow" | "swap" | "link swap" | "redirect" | "trace" }
  | { action: "layout" | "limited layout"; version: Version };
type Reply = { answer?: Answer; code?: string; cause?: string; trace?: string[] };
type Result = { signal: NodeJS.Signals | null; code: number | null; log: string; reply?: Reply };

function peer(site: Site, job: Job) {
  const cmd = [process.execPath, join(import.meta.dirname, "../cases/peer.ts")];
  if (job.action.startsWith("limited")) cmd.unshift("/usr/bin/prlimit", "--fsize=4096:4096", "--");
  const child = spawn(cmd[0], cmd.slice(1), {
    cwd: site.base, env: { HOME: site.base, PATH: "/usr/bin:/bin", TMPDIR: site.base },
    stdio: ["ignore", "pipe", "pipe", "ipc"], timeout: limits.child, killSignal: "SIGKILL",
  });
  let log = "";
  let reply: Reply | undefined;
  let ready = false;
  child.on("message", message => {
    if (message === "ready") ready = true;
    else reply = message as Reply;
  });
  child.on("error", error => { log += String(error); });
  for (const stream of [child.stderr!, child.stdout!]) {
    stream.on("data", chunk => { log = (log + chunk).slice(-4096); });
  }
  const done = new Promise<Result>(resolve => {
    child.once("close", (code, signal) => resolve({ signal, code, log, reply }));
  });
  const stop = () => {
    if (child.exitCode === null && !child.signalCode) child.kill("SIGKILL");
  };
  child.send({ site, job });
  return {
    done, stop, ready: () => ready, go: () => child.send("go"),
    async result() {
      const result = await done;
      checkAnswer(site.marker, result);
      assert.equal(result.code, 0, JSON.stringify(result));
      assert(result.reply, "no child reply");
      return result.reply;
    },
  };
}

type Peer = ReturnType<typeof peer>;
export async function observe(what: string, seen: () => boolean, peers: Peer[]) {
  const until = Date.now() + limits.observe;
  let ended = false;
  for (const p of peers) void p.done.then(() => { ended = true; });
  while (!seen()) {
    assert(!ended && Date.now() < until, "never observed " + what);
    await new Promise<void>(resolve => setImmediate(resolve));
  }
}

export async function together<T>(site: Site, jobs: Job[], run: (group: Peer[]) => Promise<T>) {
  const group: Peer[] = [];
  try {
    for (const job of jobs) group.push(peer(site, job));
    await observe("all children ready", () => group.every(p => p.ready()), group);
    for (const p of group) p.go();
    return await run(group);
  } finally {
    for (const p of group) p.stop();
    const results = await Promise.all(group.map(p => p.done));
    checkAnswer(site.marker, results);
  }
}

export function one(site: Site, job: Job = { action: "take" }) {
  return together(site, [job], ([p]) => p.result());
}
