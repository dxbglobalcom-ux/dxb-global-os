// A sign-in service whose sign-up is open, behind the bench's own gateway — made without touching config.toml (piece
// 16's SPEC §5 T1.3, `sign-up-open`). The bench reads an instance as standing only while every container of its record
// runs (foundation/bench/src/instance.ts, statusOf), so the bench's own sign-in service is never stopped: it is taken
// off the bench's network — still running — and a sibling takes its place there: the same image, the same command and
// user, every setting of the original's but GOTRUE_DISABLE_SIGNUP=false, at the original's address and under its
// names, so the gateway (which reaches it by the container's name) and everything else find the sibling. Measured on
// the bench 2026-12-08: the gateway answered from the sibling within 0.3 s, and from the original again within 0.1 s
// of its return.
//
// The original's settings hold secrets. They are read into this process's memory (`docker inspect`, its stdout a pipe
// to this process) and handed to the Docker client through a pipe as an env-file (`--env-file /dev/stdin`): never in a
// child's environment, never in a file on disk, never on a command line, never printed (piece 16's audit, Astra (d)).
//
// Every container this fixture runs carries two labels: the fixture's (`dxb.foundation.test.fixture=a-sibling-sign-in-
// service`) and this run's (`dxb.foundation.test.run=<pid>-<random>`, drawn when the module loads). The clean-up removes
// only a container that carries this run's label — never one by its name alone.
//
// WHAT A KILLED RUN LEAVES — a run of the-ceo-step-and-the-sign-in-service.test.ts ended hard in the middle of a case
// (its `finally` and its `afterAll` never ran): the sibling, standing on the bench's network under the bench's names and
// carrying the fixture's label; the bench's own sign-in service running, off its network; and the instance standing.
// While such a sibling stands on the bench's network, `node foundation/bench/src/cli.ts down` cannot remove the network
// — it answers "the removal left network dxb_foundation_bench carrying the label; the list is kept as it was", exit 1,
// and the bench then says INSTANCE_FOREIGN (measured 2026-12-09, a container of the test's own on that network). So the
// module's first step, before its `fresh`, recognises a stale sibling of an earlier run by the fixture's label and
// another run's, removes it and says so; `fresh` then removes the instance so left and makes a new one. By hand, the
// same: `docker rm --force` each container listed by `docker ps --all --filter label=dxb.foundation.test.fixture=
// a-sibling-sign-in-service`, then `node foundation/bench/src/cli.ts down` (or `fresh`).
import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { BENCH } from "@dxb-foundation/bench";
import { asked, spelled } from "../../identity/fixtures/the-platform.ts";

/** The bench's own sign-in service, by the name the stack's tool gives it. */
export const THE_BENCHS = `supabase_auth_${BENCH.project}`;
/** The name of the one container this fixture runs. Never a removal's key: its labels are. */
export const THE_SIBLING = "dxb_foundation_test_open_sign_up";
/** The fixture's label: every container it runs carries it, this run's or an earlier one's. */
export const THE_FIXTURES_LABEL = "dxb.foundation.test.fixture=a-sibling-sign-in-service";
/** The key of the run's label, and this run's value of it — drawn once, when the module loads. */
export const THE_RUNS_LABEL_KEY = "dxb.foundation.test.run";
export const THIS_RUN = `${process.pid}-${randomBytes(6).toString("hex")}`;

const DOCKER_MS = 60_000;

/**
 * `docker <args>`, PATH alone in the client's environment; a failure says the call by its first two words and the
 * client's first line, never a value. With `input`, the client reads it as its standard input through a pipe: a child's
 * standard input from Node is a socket, which the client cannot open as `/dev/stdin` (ENXIO, measured 2026-12-09), so
 * the client stands behind `cat` in a shell's pipe — the arguments passed to the shell as its own, never as its text.
 */
function docker(args: readonly string[], input?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const options = { timeout: DOCKER_MS, env: { PATH: process.env.PATH }, maxBuffer: 16 * 1024 * 1024 };
    const [file, argv] = input === undefined ? ["docker", [...args]] : ["/bin/sh", ["-c", 'cat | docker "$@"', "sh", ...args]];
    const child = execFile(file, argv, options, (error, stdout, stderr) => {
      if (error === null) return resolve(stdout.trim());
      reject(new Error(`docker ${args.slice(0, 2).join(" ")} failed: ${stderr.trim().split("\n")[0]?.slice(0, 200) ?? "no word"}`));
    });
    child.stdin?.end(input ?? "");
  });
}

/** Where the bench's own stands now: running or not; its address and aliases on the bench's network, empty when off it. */
export async function whereTheBenchsStands(): Promise<{ running: boolean; address: string; aliases: string[] }> {
  const format = `{{.State.Running}}|{{with index .NetworkSettings.Networks "${BENCH.network}"}}{{.IPAddress}}|{{json .Aliases}}{{end}}`;
  const [running = "", address = "", aliases = ""] = (await docker(["inspect", "--format", format, THE_BENCHS])).split("|");
  return { running: running === "true", address, aliases: aliases === "" || aliases === "null" ? [] : (JSON.parse(aliases) as string[]) };
}

/** Whether a container of the sibling's name stands, running or not — whoever made it. */
export const theSiblingStands = async (): Promise<boolean> => (await docker(["ps", "--all", "--format", "{{.Names}}"])).split("\n").includes(THE_SIBLING);

export type TakenOff = { address: string; aliases: string[] };

/** The bench's own taken off the bench's network, still running. Answers where it stood, to be put back there. */
export async function theBenchsTakenOffItsNetwork(): Promise<TakenOff> {
  const { running, address, aliases } = await whereTheBenchsStands();
  if (!running || address === "") throw new Error(`${THE_BENCHS} is not running on ${BENCH.network}: nothing to take off`);
  await docker(["network", "disconnect", BENCH.network, THE_BENCHS]);
  return { address, aliases };
}

/** The bench's own put back on the bench's network, at the address it had and with its aliases. */
export async function theBenchsPutBack(at: TakenOff): Promise<void> {
  const aliases = at.aliases.filter((alias) => alias !== THE_BENCHS).flatMap((alias) => ["--alias", alias]);
  await docker(["network", "connect", "--ip", at.address, ...aliases, BENCH.network, THE_BENCHS]);
}

/** The settings as an env-file's lines: `NAME=value`, one a line. A value with a line break cannot be one — refused, unsaid. */
function anEnvFile(values: Readonly<Record<string, string>>): string {
  const broken = Object.entries(values).filter(([, value]) => /[\r\n]/.test(value)).map(([name]) => name);
  if (broken.length > 0) throw new Error(`settings of ${THE_BENCHS} hold a line break and cannot travel as an env-file: ${broken.join(", ")}`);
  return Object.entries(values).map(([name, value]) => `${name}=${value}\n`).join("");
}

/** The sibling, made from the bench's own as it stands — every setting of its, sign-up opened — at the address and names `at`. */
export async function aSiblingWhoseSignUpIsOpen(at: TakenOff): Promise<void> {
  const [image, user, command, settings] = await Promise.all(
    ["{{.Config.Image}}", "{{.Config.User}}", "{{json .Config.Cmd}}", "{{json .Config.Env}}"].map((format) => docker(["inspect", "--format", format, THE_BENCHS])),
  );
  const values: Record<string, string> = {};
  for (const line of JSON.parse(settings ?? "[]") as string[]) {
    const name = line.slice(0, line.indexOf("="));
    // PATH stays the image's own.
    if (name !== "" && name !== "PATH") values[name] = line.slice(line.indexOf("=") + 1);
  }
  if (values.GOTRUE_DISABLE_SIGNUP !== "true") throw new Error(`${THE_BENCHS} does not say sign-up is disabled: the sibling would prove nothing`);
  values.GOTRUE_DISABLE_SIGNUP = "false";
  const aliases = [THE_BENCHS, ...at.aliases.filter((alias) => alias !== THE_BENCHS)].flatMap((alias) => ["--network-alias", alias]);
  const runAs = user === "" ? [] : ["--user", user ?? ""];
  const labels = ["--label", THE_FIXTURES_LABEL, "--label", `${THE_RUNS_LABEL_KEY}=${THIS_RUN}`];
  await docker(
    ["run", "--detach", "--name", THE_SIBLING, ...labels, "--network", BENCH.network, ...aliases, "--ip", at.address, ...runAs, "--env-file", "/dev/stdin", image ?? "", ...(JSON.parse(command ?? "[]") as string[])],
    anEnvFile(values),
  );
}

/** Every container carrying the fixture's label, running or not: its id, its name, and the run its label names. */
export async function theFixturesContainers(): Promise<{ id: string; name: string; run: string }[]> {
  const listed = await docker(["ps", "--all", "--filter", `label=${THE_FIXTURES_LABEL}`, "--format", `{{.ID}}|{{.Names}}|{{.Label "${THE_RUNS_LABEL_KEY}"}}`]);
  return listed === "" ? [] : listed.split("\n").map((line) => {
    const [id = "", name = "", run = ""] = line.split("|");
    return { id, name, run };
  });
}

/** This run's sibling removed — only a container carrying the fixture's label and this run's. Answers whether one was removed. */
export async function theSiblingRemoved(): Promise<boolean> {
  const ours = (await theFixturesContainers()).filter((container) => container.run === THIS_RUN);
  for (const { id } of ours) await docker(["rm", "--force", id]);
  return ours.length > 0;
}

/**
 * Every stale sibling — a container carrying the fixture's label and another run's, left by a run that was killed —
 * removed, and said on the test's stderr. Answers each one removed as `<name> of run <run>`.
 */
export async function theStaleSiblingsRemoved(): Promise<string[]> {
  const stale = (await theFixturesContainers()).filter((container) => container.run !== THIS_RUN);
  for (const { id } of stale) await docker(["rm", "--force", id]);
  const said = stale.map(({ name, run }) => `${name} of run ${run === "" ? "(none named)" : run}`);
  for (const one of said) console.warn(`a stale sibling of an earlier run was removed: ${one}`);
  return said;
}

/** A container of the test's own, made and never started, under the sibling's name with `labels`: the instrument of the clean-up. Answers its id. */
export const aContainerUnderTheSiblingsName = async (labels: readonly string[]): Promise<string> =>
  docker(["create", "--name", THE_SIBLING, ...labels.flatMap((label) => ["--label", label]), await docker(["inspect", "--format", "{{.Config.Image}}", THE_BENCHS])]);

/** A container removed by the id its maker was given. */
export const theContainerRemovedById = (id: string): Promise<string> => docker(["rm", "--force", id]);

/** What the sign-in service behind the gateway says of sign-up now: `<status> disable_signup=<value>`, or its answer spelled. */
export async function whatTheSignInServiceSays(): Promise<string> {
  try {
    const answer = await asked({ method: "GET", path: "/auth/v1/settings" });
    const disabled = (answer.body as { disable_signup?: unknown } | null)?.disable_signup;
    return disabled === undefined ? spelled(answer) : `${answer.status} disable_signup=${String(disabled)}`;
  } catch {
    return "no answer";
  }
}

/**
 * Waits FOR the sign-in service behind the gateway to say `wanted` — asked every quarter second, for `withinMs` at
 * most. Answers what it said last; the caller's expectation names what was waited for.
 */
export async function untilTheSignInServiceSays(wanted: string, withinMs: number): Promise<string> {
  const deadline = performance.now() + withinMs;
  let said = await whatTheSignInServiceSays();
  while (said !== wanted && performance.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    said = await whatTheSignInServiceSays();
  }
  return said;
}
