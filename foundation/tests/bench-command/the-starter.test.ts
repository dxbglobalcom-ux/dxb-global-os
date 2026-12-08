import { existsSync, readFileSync } from "node:fs";
import { userInfo } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { aTemporaryDirectory, removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { asTheyStand, withThePlanted } from "./fixtures/the-callers-variables.ts";
import { expectExported, startClosed, type Ran } from "./fixtures/the-package.ts";

// Piece 13's SPEC §8.3 and §8.7 A.13, as §8.9 items 1–2 and §9.1 item 3 read them: the command's starter,
// `startClosed(programs)`, really started. Every program with an argument array and no shell, from `programs`, in a
// process group of its own, with PATH and HOME — this user's, from the password database — and nothing else of the
// caller's; `env` adds what it names and nothing else; `input` reaches the child. A program still running at its bound
// is stopped with its whole group and the call throws; a program that is not there throws; a program that ends by
// itself and leaves something of its group running has its group stopped, and the call throws; a group still standing
// 10 s after SIGKILL is thrown so. Each throw an Error whose message is `did-not-end`, `left-running`, `did-not-die`, or
// begins `did-not-run`.

const NODE = process.execPath;
const RUNS_ON = fileURLToPath(new URL("./fixtures/a-program-that-runs-on.ts", import.meta.url));
const LEAVES_A_CHILD = fileURLToPath(new URL("./fixtures/a-program-that-leaves-a-child.ts", import.meta.url));
const SAYS_WHAT_IT_SEES = "process.stdout.write(JSON.stringify({ env: process.env, cwd: process.cwd(), argv: process.argv.slice(1) }))";
const ECHOES_ITS_INPUT = "const parts = []; process.stdin.on('data', (part) => parts.push(part)).on('end', () => process.stdout.write(Buffer.concat(parts).toString('hex')))";

const pids: number[] = [];
afterEach(() => {
  for (const pid of pids.splice(0)) {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      // gone already
    }
  }
});
afterAll(() => removeTheRepositories());

const programs = (): string => aTemporaryDirectory("dxb-foundation-bench-command-starter-");
const seen = (ran: Ran): { env: Record<string, string>; cwd: string; argv: string[] } => JSON.parse(ran.stdout) as { env: Record<string, string>; cwd: string; argv: string[] };

async function thrownBy(call: Promise<unknown>): Promise<unknown> {
  try {
    await call;
  } catch (thrown) {
    return thrown;
  }
  throw new Error("the call answered where it must throw");
}

const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (failure) {
    return (failure as NodeJS.ErrnoException).code === "EPERM";
  }
};

describe("piece 13d — startClosed, really started (SPEC §8.3, §8.7 A.13)", () => {
  it("the package exports what this file uses: startClosed", () => {
    expectExported(["startClosed"]);
  });

  it("a child sees PATH and HOME alone — HOME this user's from the password database — with variables planted in the case's own process (HOME among them, PG…, GIT_…, NODE_OPTIONS) — every variable put back", async () => {
    const start = startClosed()(programs());
    const planted: Record<string, string> = { HOME: "/nonexistent/planted-home", PGHOST: "planted.invalid", PGOPTIONS: "-c dxb_planted=on", GIT_DIR: "/nonexistent/planted.git", NODE_OPTIONS: "--no-deprecation", DXB_PLANTED: "1" };
    const before = asTheyStand(planted);
    const ran = await withThePlanted(planted, () => start({ file: NODE, args: ["-e", SAYS_WHAT_IT_SEES], timeoutMs: 20_000 }));
    expect(asTheyStand(planted)).toEqual(before);
    expect(ran.code).toBe(0);
    expect(seen(ran).env).toEqual({ PATH: process.env.PATH, HOME: userInfo().homedir });
  });

  it("env adds what it names and nothing else: the child sees PATH, HOME and those two", async () => {
    const ran = await startClosed()(programs())({ file: NODE, args: ["-e", SAYS_WHAT_IT_SEES], timeoutMs: 20_000, env: { LC_ALL: "C", GIT_CONFIG_NOSYSTEM: "1" } });
    expect(seen(ran).env).toEqual({ PATH: process.env.PATH, HOME: userInfo().homedir, LC_ALL: "C", GIT_CONFIG_NOSYSTEM: "1" });
  });

  it("the working directory is programs — the starter's, not the caller's", async () => {
    const where = programs();
    const ran = await startClosed()(where)({ file: NODE, args: ["-e", SAYS_WHAT_IT_SEES], timeoutMs: 20_000 });
    expect(seen(ran).cwd).toBe(where);
    expect(process.cwd()).not.toBe(where);
  });

  it("the arguments reach the child as given — no shell between: $HOME, a space, a glob, a semicolon, a command substitution, each one word, unread", async () => {
    const words = ["$HOME", "a b", "*", ";", "$(id)", "'quoted'"];
    const ran = await startClosed()(programs())({ file: NODE, args: ["-e", SAYS_WHAT_IT_SEES, ...words], timeoutMs: 20_000 });
    expect(seen(ran).argv).toEqual(words);
  });

  it("input reaches the child, byte for byte: a text, and bytes that are not UTF-8", async () => {
    const start = startClosed()(programs());
    const text = await start({ file: NODE, args: ["-e", ECHOES_ITS_INPUT], timeoutMs: 20_000, input: "update os.liveness set observed = 'answers';\n" });
    expect(Buffer.from(text.stdout, "hex").toString("utf8")).toBe("update os.liveness set observed = 'answers';\n");
    const bytes = Buffer.from([0xff, 0x00, 0x0d, 0x0a, 0x41]);
    const raw = await start({ file: NODE, args: ["-e", ECHOES_ITS_INPUT], timeoutMs: 20_000, input: bytes });
    expect(raw.stdout).toBe(bytes.toString("hex"));
  });

  it("given no input, a child that reads its stdin reads nothing and is not kept waiting: it ends, exit 0", async () => {
    const ran = await startClosed()(programs())({ file: NODE, args: ["-e", ECHOES_ITS_INPUT], timeoutMs: 10_000 });
    expect(ran).toEqual({ code: 0, stdout: "", stderr: "" });
  });

  it("a program that ends by itself with exit 3 is answered, not thrown: its code, its stdout and its stderr", async () => {
    const ran = await startClosed()(programs())({ file: NODE, args: ["-e", "process.stdout.write('said on stdout\\n'); process.stderr.write('said on stderr\\n'); process.exitCode = 3"], timeoutMs: 20_000 });
    expect(ran).toEqual({ code: 3, stdout: "said on stdout\n", stderr: "said on stderr\n" });
  });

  it("a program over its bound (1.5 s) — run in a process group of its own — is stopped with the child it started, and the call throws did-not-end", { timeout: 15_000 }, async () => {
    const pidFile = join(programs(), "pids");
    const began = Date.now();
    const thrown = await thrownBy(startClosed()(programs())({ file: NODE, args: [RUNS_ON, pidFile], timeoutMs: 1_500 }));
    const took = Date.now() - began;
    expect(existsSync(pidFile), "the program wrote its pids").toBe(true);
    const [pid = 0, child = 0, group = 0] = readFileSync(pidFile, "utf8").trim().split(" ").map(Number);
    pids.push(pid, child);
    expect(thrown instanceof Error ? thrown.message : String(thrown)).toBe("did-not-end");
    expect(took, "stopped at its bound").toBeGreaterThanOrEqual(1_400);
    expect(took, "stopped at its bound, not long after").toBeLessThan(6_000);
    expect(group, "a process group of its own").toBe(pid);
    const deadline = Date.now() + 3_000;
    while ((alive(pid) || alive(child)) && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 20));
    expect({ program: alive(pid), itsChild: alive(child) }).toEqual({ program: false, itsChild: false });
  });

  it.each([
    ["by a name no directory of PATH holds", "dxb-foundation-no-such-program"],
    ["by an absolute path that does not stand", "/nonexistent/dxb-foundation/no-such-program"],
  ])("a program that is not there — %s — throws: did-not-run", async (_how, file) => {
    const thrown = await thrownBy(startClosed()(programs())({ file, args: [], timeoutMs: 10_000 }));
    expect(thrown instanceof Error ? thrown.message : String(thrown)).toMatch(/^did-not-run/);
  });

  it("§9.1 item 3: a program that ends by itself, exit 0, and leaves a child of its group running: the group asked, found standing, stopped as at a bound — the child gone — and the call throws left-running, promptly", { timeout: 15_000 }, async () => {
    const pidFile = join(programs(), "pids");
    const began = Date.now();
    const thrown = await thrownBy(startClosed()(programs())({ file: NODE, args: [LEAVES_A_CHILD, pidFile], timeoutMs: 10_000 }));
    const took = Date.now() - began;
    expect(existsSync(pidFile), "the program wrote its pids").toBe(true);
    const [pid = 0, child = 0] = readFileSync(pidFile, "utf8").trim().split(" ").map(Number);
    pids.push(pid, child);
    expect(thrown instanceof Error ? thrown.message : String(thrown)).toBe("left-running");
    expect(took, "the child ends on SIGTERM: no grace waited out").toBeLessThan(8_000);
    const deadline = Date.now() + 3_000;
    while (alive(child) && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 20));
    expect({ program: alive(pid), itsChild: alive(child) }).toEqual({ program: false, itsChild: false });
  });

  it("§9.1 item 3: a program whose group ends with it is answered as before — a child it waited for leaves nothing", async () => {
    const waited = "const { spawnSync } = require('node:child_process'); spawnSync(process.execPath, ['-e', '']); process.stdout.write('waited\\n')";
    const ran = await startClosed()(programs())({ file: NODE, args: ["-e", waited], timeoutMs: 20_000 });
    expect(ran).toEqual({ code: 0, stdout: "waited\n", stderr: "" });
  });

  describe("§9.1 item 3: a group that still stands 10 s after SIGKILL — the kernel's answer planted (process.kill spied: asked a signal of 0 for a group, it says the group stands), the clock run fast (fake timers): the starter rejects with did-not-die", () => {
    /** The starter's call, its group answered standing whatever is sent to it, the clock advanced a second at a time until the call settles. */
    async function withAGroupThatDoesNotDie(called: { args: string[]; timeoutMs: number }): Promise<{ settled: { ran?: Ran; thrown?: unknown }; signals: unknown[] }> {
      const realKill = process.kill.bind(process);
      const realSetTimeout = globalThis.setTimeout;
      vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date"] });
      const kill = vi.spyOn(process, "kill").mockImplementation(((pid: number, signal?: string | number) => {
        if (pid < 0 && signal === 0) return true;
        return realKill(pid, signal);
      }) as typeof process.kill);
      try {
        let settled: { ran?: Ran; thrown?: unknown } | undefined;
        const call = startClosed()(programs())({ file: NODE, args: called.args, timeoutMs: called.timeoutMs }).then(
          (ran) => (settled = { ran }),
          (thrown: unknown) => (settled = { thrown }),
        );
        for (let second = 0; settled === undefined && second < 2_000; second += 1) {
          await new Promise((resolve) => realSetTimeout(resolve, 5));
          await vi.advanceTimersByTimeAsync(1_000);
        }
        await call;
        const signals = kill.mock.calls.filter(([pid]) => Number(pid) < 0).map(([, signal]) => signal);
        return { settled: settled ?? {}, signals };
      } finally {
        kill.mockRestore();
        vi.useRealTimers();
      }
    }

    it("a program that ends by itself at once: its group asked, standing; SIGTERM, the 200 s grace, SIGKILL, 10 s more — did-not-die", { timeout: 15_000 }, async () => {
      const { settled, signals } = await withAGroupThatDoesNotDie({ args: ["-e", ""], timeoutMs: 3_600_000 });
      expect(settled.thrown instanceof Error ? settled.thrown.message : settled).toBe("did-not-die");
      const sent = signals.filter((signal) => signal !== 0);
      expect(sent).toEqual(["SIGTERM", "SIGKILL"]);
    });

    it("a program stopped at its bound (5 s on the clock) whose group never ends: did-not-die, not did-not-end", { timeout: 15_000 }, async () => {
      const { settled, signals } = await withAGroupThatDoesNotDie({ args: ["-e", "setInterval(() => undefined, 1000)"], timeoutMs: 5_000 });
      expect(settled.thrown instanceof Error ? settled.thrown.message : settled).toBe("did-not-die");
      expect(signals.filter((signal) => signal !== 0)).toEqual(["SIGTERM", "SIGKILL"]);
    });
  });
});
