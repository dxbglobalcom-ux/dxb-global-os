import { spawn } from "node:child_process";
import { expect } from "vitest";
import { ready, take, move, scalar } from "../../runs/fixtures/stage.ts";
import { suspend } from "../../runs/cases/ends.ts";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { scene } from "../fixtures/scene.ts";
import { env, inspect, privateOutput, type Room } from "../fixtures/process.ts";
import { interval, limit, until } from "../fixtures/time.ts";

// Act as the engine for this one child. No simultaneous sweep can make a
// refusal look like a stop from the engine. Only the IPC pipe carries a login.
async function frame(room: Room, given: object, check: (pid: number, close: () => void) => Promise<void>, wrong = false) {
  const seat = spawn(process.execPath, [room.program], {
    cwd: room.dir, env: { PATH: env.PATH, LANG: env.LANG }, stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
  const messages: boolean[] = [];
  let output = "";
  let closed = false;
  seat.on("message", value => messages.push(JSON.stringify(value) === '{"begun":true}'));
  seat.stdout!.on("data", data => { output += data; });
  seat.stderr!.on("data", data => { output += data; });
  seat.on("close", () => { closed = true; });
  // Node says no "close" for a child whose channel its parent has closed.
  let left = false;
  seat.on("exit", () => { if (left) closed = true; });
  seat.on("error", () => { closed = true; });
  try {
    inspect(seat.pid!, room.address());
    seat.send({ ...given, name: room.name, parent: wrong ? 1 : process.pid, connection: room.address() });
    await check(seat.pid!, () => { left = true; seat.disconnect(); });
    await until("frame process ended", () => closed, limit.exit);
    expect(messages, "only begun, once after parent check").toEqual(wrong ? [] : [true]);
    expect(privateOutput(output.replaceAll(/private-seat-(output|error)/g, ""), room.address()), "login on child stream").toBe(false);
    return seat.exitCode;
  } finally {
    if (!closed) seat.kill("SIGKILL");
    await until("frame child reaped", () => closed, limit.exit);
  }
}

export function frames(test: Step) {
  scene(test, "trial validates the actual parent, never works or connects, says begun once and exits zero", async s => {
    const room = s.room();
    const trial = { run: null, job: null, part: null, agent: null };
    await frame(room, trial, async () => {}, true);
    expect(await frame(room, trial, async () => {}), "trial exit").toBe(0);
    expect(room.pids("work")).toEqual([]);
    expect(s.net.attempts).toEqual([]);
  });

  for (const [reason, code] of [
    ["job_ended", 1], ["agent_not_active", 1], ["not_current", 0], ["not_yours", 0], ["channel", 1],
  ] as const) {
    scene(test, `running frame loses ${reason}: exits ${code} without run_end`, async (s, w) => {
      w.life = await scalar(w.engine, "engine_start");
      const part = await ready(w);
      const run = await take(w, part.part);
      const room = s.room();
      const exit = await frame(room, { ...part, run, agent: w.agent }, async (pid, close) => {
        await until("working frame and first renewal", () => room.saw(pid, "work") &&
          !!s.net.calls("run_renew")[0]?.committed);
        if (reason === "channel") { close(); return; }
        if (reason === "job_ended") await move(w, "job", part.job, "cancelled");
        if (reason === "agent_not_active") await suspend(w);
        if (reason === "not_current") await scalar(w.engine, "run_end", run, "done");
        if (reason === "not_yours") s.net.trap("run_renew", { code: "OS001", rule: "run.not_yours" });
        await until("work aborted after " + reason, () => room.saw(pid, "aborted"));
        const renewals = s.net.calls("run_renew");
        expect(renewals).toHaveLength(2);
        interval("periodic renewal", renewals[1].at - renewals[0].at, 30000);
        expect(renewals[1].state).toBe("OS001");
      });
      expect(exit, "frame exit after " + reason).toBe(code);
      expect(s.net.calls("run_end"), "the frame leaves the end to its parent").toHaveLength(0);
      await s.outcome(part.part, reason === "not_current" ? "done" : null);
      if (reason === "job_ended" || reason === "agent_not_active") {
        const outcome = reason === "job_ended" ? "job_ended" : "withdrawn";
        expect(await scalar(w.engine, "run_end", run, "broken")).toBe(outcome);
        await s.outcome(part.part, outcome);
      }
    });
  }
}

export function frameRetry(test: Step) {
  scene(test, "renewal and end collisions retry, lost end echo is success and never a second loss", async (s, w) => {
    const room = s.room();
    const { part } = await ready(w);
    const renewal = s.net.trap("run_renew", { code: "40001" }, "seat");
    const child = room.start(1);
    const first = await renewal();
    const worker = await room.seat(part);
    await until("successful renewal after serialization error", () => !!s.net.calls("run_renew")[1]?.committed);
    interval("renew retry", s.net.calls("run_renew")[1].at - first.at, 1000);
    for (const code of ["55P03", "40P01", "57014"]) s.net.trap("run_end", { code }, "seat");
    const lost = s.net.trap("run_end", "lose", "seat");
    room.order(worker.pid, "failed");
    const answer = await lost();
    await until("repeat of committed end", () => s.net.calls("run_end").some(a => a.state === "OS001"));
    expect(answer.committed).toBeDefined();
    await room.empty();
    expect(room.read(worker.pid, "exit")).toBe(0);
    expect(await s.outcome(part, "failed")).toBe("failed");
    const ends = s.net.calls("run_end");
    expect(ends.map(a => a.state)).toEqual(["55P03", "40P01", "57014", undefined, "OS001"]);
    for (let i = 1; i < 4; i++) interval("end retry " + i, ends[i].at - ends[i - 1].at, 1000 * 2 ** (i - 1));
    expect(ends.every(a => a.line.role === "seat")).toBe(true);
    await s.stop(child);
  });
}
