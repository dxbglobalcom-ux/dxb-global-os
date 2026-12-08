import { execFile } from "node:child_process";
import { userInfo } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { defaultStatePath } from "@dxb-foundation/bench";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { THE_CANDIDATE } from "./fixtures/the-candidates-repository.ts";
import { asTheyStand, withThePlanted } from "./fixtures/the-callers-variables.ts";
import { expectExported, theRealWorld, wordsOf } from "./fixtures/the-package.ts";

// Piece 13's SPEC §8.2 and §8.7 A.15: the command's words. `wordsOf` reads the words after the CLI's own path
// (`process.argv.slice(2)` — this test hand's reading of "argv"): none is the whole, `--only proof` the proof alone,
// anything else undefined — the usage line, `usage: cli.ts [--only proof]`, exit 2, before anything is started. The
// real cli.ts turns a rejection of theBenchCommand into its last line (§9.1 item 5; its stop, SIGHUP among the
// signals, is a-stopped-proof-on-a-real-instance.test.ts's: it may make an instance). And what the CLI gives the
// command, `theRealWorld()`: the command's own repository as both `programs` and `repository`, `runs` the bench's state
// directory's `runs` (this user's home, from the password database), and the closed starter.

afterAll(() => removeTheRepositories());

const CLI = join(THE_CANDIDATE, "foundation/bench-command/src/cli.ts");
const THROWING = join(THE_CANDIDATE, "foundation/tests/bench-command/fixtures/a-command-that-throws.ts");
const SAYS_WHAT_IT_SEES = "process.stdout.write(JSON.stringify({ env: process.env, cwd: process.cwd() }))";

describe("piece 13d — the command's words (SPEC §8.2, §8.7 A.15)", () => {
  it("the package exports what this file uses: wordsOf, theRealWorld", () => {
    expectExported(["wordsOf", "theRealWorld"]);
  });

  it("none: the whole — {} (only not said)", () => {
    expect(wordsOf()([])).toEqual({});
  });

  it("--only proof: the proof alone — { only: 'proof' }", () => {
    expect(wordsOf()(["--only", "proof"])).toEqual({ only: "proof" });
  });

  it.each<[string, string[]]>([
    ["--only, its value left out", ["--only"]],
    ["--only battery", ["--only", "battery"]],
    ["--only locks", ["--only", "locks"]],
    ["--only Proof, another spelling", ["--only", "Proof"]],
    ["--only=proof, one word", ["--only=proof"]],
    ["a word after --only proof", ["--only", "proof", "now"]],
    ["--only proof said twice", ["--only", "proof", "--only", "proof"]],
    ["proof alone", ["proof"]],
    ["another flag", ["--verbose"]],
    ["another flag before --only proof", ["--keep", "--only", "proof"]],
    ["an empty word", [""]],
  ])("%s: undefined — the usage line", (_what, words) => {
    expect(wordsOf()(words)).toBeUndefined();
  });

  it.each([
    ["--only battery", ["--only", "battery"]],
    ["another flag", ["--whole"]],
  ])("the CLI given %s says the usage line alone, usage: cli.ts [--only proof], and exits 2 — before anything is started", { timeout: 20_000 }, async (_what, words) => {
    wordsOf();
    const ended = await new Promise<{ code: number | string | undefined; stdout: string; stderr: string }>((resolve) => {
      execFile(process.execPath, [CLI, ...words], { cwd: THE_CANDIDATE, timeout: 15_000, killSignal: "SIGKILL", env: { PATH: process.env.PATH, HOME: userInfo().homedir } }, (error, stdout, stderr) =>
        resolve({ code: error === null ? 0 : (error.code ?? error.signal ?? "killed"), stdout, stderr }),
      );
    });
    expect({ stdout: ended.stdout, code: ended.code }, ended.stderr).toEqual({ stdout: "usage: cli.ts [--only proof]\n", code: 2 });
  });

  it("§9.1 item 5, through the real cli.ts: a rejection of theBenchCommand — its command.ts served, by a load hook imported before the CLI, as one that throws an error of two lines — is the last line BENCH_RED step=command said=threw Error: <its first line>, exit 1", { timeout: 20_000 }, async () => {
    wordsOf();
    const ended = await new Promise<{ code: number | string | undefined; stdout: string; stderr: string }>((resolve) => {
      execFile(process.execPath, ["--import", THROWING, CLI, "--only", "proof"], { cwd: THE_CANDIDATE, timeout: 15_000, killSignal: "SIGKILL", env: { PATH: process.env.PATH, HOME: userInfo().homedir } }, (error, stdout, stderr) =>
        resolve({ code: error === null ? 0 : (error.code ?? error.signal ?? "killed"), stdout, stderr }),
      );
    });
    expect({ stdout: ended.stdout, code: ended.code }, ended.stderr).toEqual({ stdout: "BENCH_RED step=command said=threw Error: a throw nobody expected\n", code: 1 });
  });

  it("§8.2 every line the command says is on stdout, one per event: theRealWorld's say, in a process of its own, writes the line and a newline on stdout and nothing on stderr", { timeout: 20_000 }, async () => {
    theRealWorld();
    const script = "const { theRealWorld } = await import('@dxb-foundation/bench-command'); const world = theRealWorld(); world.say('BENCH_ON one line'); world.say('BENCH_REV another');";
    const ended = await new Promise<{ code: number | string | undefined; stdout: string; stderr: string }>((resolve) => {
      execFile(process.execPath, ["--input-type=module", "-e", script], { cwd: join(THE_CANDIDATE, "foundation/tests"), timeout: 15_000, killSignal: "SIGKILL", env: { PATH: process.env.PATH, HOME: userInfo().homedir } }, (error, stdout, stderr) =>
        resolve({ code: error === null ? 0 : (error.code ?? error.signal ?? "killed"), stdout, stderr }),
      );
    });
    expect(ended).toEqual({ code: 0, stdout: "BENCH_ON one line\nBENCH_REV another\n", stderr: "" });
  });

  it("theRealWorld: programs and repository both the command's own repository; runs the bench's state directory's runs, under this user's home from the password database — HOME planted otherwise in the case's process — and its start the closed starter, from the repository, PATH and HOME alone", async () => {
    const make = theRealWorld();
    const planted = { HOME: "/nonexistent/planted-home", PGHOST: "planted.invalid" };
    const before = asTheyStand(planted);
    const { world, seen } = await withThePlanted(planted, async () => {
      const made = make();
      const ran = await made.start({ file: process.execPath, args: ["-e", SAYS_WHAT_IT_SEES], timeoutMs: 20_000 });
      return { world: made, seen: JSON.parse(ran.stdout) as { env: Record<string, string>; cwd: string } };
    });
    expect(asTheyStand(planted)).toEqual(before);
    expect({ programs: world.programs.replace(/\/$/, ""), repository: world.repository.replace(/\/$/, "") }).toEqual({ programs: THE_CANDIDATE, repository: THE_CANDIDATE });
    expect(world.runs.replace(/\/$/, "")).toBe(join(dirname(defaultStatePath()), "runs"));
    expect(world.runs.startsWith(`${userInfo().homedir}/`)).toBe(true);
    expect(seen).toEqual({ env: { PATH: process.env.PATH, HOME: userInfo().homedir }, cwd: THE_CANDIDATE });
  });
});
