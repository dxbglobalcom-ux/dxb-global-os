// A sign-in service whose sign-up is open, behind the bench's own gateway — made without touching config.toml (piece
// 16's SPEC §5 T1.3, `sign-up-open`). The bench reads an instance as standing only while every container of its record
// runs (foundation/bench/src/instance.ts, statusOf), so the bench's own sign-in service is never stopped: it is taken
// off the bench's network — still running — and a sibling takes its place there: the same image, the same command and
// user, every setting of the original's but GOTRUE_DISABLE_SIGNUP=false, at the original's address and under its
// names, so the gateway (which reaches it by the container's name) and everything else find the sibling. Measured on
// the bench 2026-12-08: the gateway answered from the sibling within 0.3 s, and from the original again within 0.1 s
// of its return. The original's settings hold secrets: they are read into memory and handed to the Docker client in
// its own environment, each by name (`-e NAME`), never on its command line, never printed. The sibling carries no
// label of the project and is removed by its literal name; the original goes back at its address with its alias.
import { execFile } from "node:child_process";
import { BENCH } from "@dxb-foundation/bench";
import { asked, spelled } from "../../identity/fixtures/the-platform.ts";

/** The bench's own sign-in service, by the name the stack's tool gives it. */
export const THE_BENCHS = `supabase_auth_${BENCH.project}`;
/** The one container this fixture runs, by its literal name. */
export const THE_SIBLING = "dxb_foundation_test_open_sign_up";

const DOCKER_MS = 60_000;

/** `docker <args>` with `values` in the client's own environment beside PATH; a failure says the call, never a value. */
function docker(args: readonly string[], values: Readonly<Record<string, string>> = {}): Promise<string> {
  return new Promise((resolve, reject) => {
    const options = { timeout: DOCKER_MS, env: { PATH: process.env.PATH, ...values }, maxBuffer: 16 * 1024 * 1024 };
    execFile("docker", [...args], options, (error, stdout, stderr) => {
      if (error === null) return resolve(stdout.trim());
      // The call is said by its first two words only: `-e NAME` lists and a container's settings stay unsaid.
      reject(new Error(`docker ${args.slice(0, 2).join(" ")} failed: ${stderr.trim().split("\n")[0]?.slice(0, 200) ?? "no word"}`));
    });
  });
}

/** Where the bench's own stands now: running or not; its address and aliases on the bench's network, empty when off it. */
export async function whereTheBenchsStands(): Promise<{ running: boolean; address: string; aliases: string[] }> {
  const format = `{{.State.Running}}|{{with index .NetworkSettings.Networks "${BENCH.network}"}}{{.IPAddress}}|{{json .Aliases}}{{end}}`;
  const [running = "", address = "", aliases = ""] = (await docker(["inspect", "--format", format, THE_BENCHS])).split("|");
  return { running: running === "true", address, aliases: aliases === "" || aliases === "null" ? [] : (JSON.parse(aliases) as string[]) };
}

/** Whether a container of the sibling's name stands, running or not. */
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

/** The sibling, made from the bench's own as it stands — every setting of its, sign-up opened — at the address and names `at`. */
export async function aSiblingWhoseSignUpIsOpen(at: TakenOff): Promise<void> {
  const [image, user, command, settings] = await Promise.all(
    ["{{.Config.Image}}", "{{.Config.User}}", "{{json .Config.Cmd}}", "{{json .Config.Env}}"].map((format) => docker(["inspect", "--format", format, THE_BENCHS])),
  );
  const values: Record<string, string> = {};
  for (const line of JSON.parse(settings ?? "[]") as string[]) {
    const name = line.slice(0, line.indexOf("="));
    // PATH stays the image's own: the client's PATH is the one beside these values.
    if (name !== "" && name !== "PATH") values[name] = line.slice(line.indexOf("=") + 1);
  }
  if (values.GOTRUE_DISABLE_SIGNUP !== "true") throw new Error(`${THE_BENCHS} does not say sign-up is disabled: the sibling would prove nothing`);
  values.GOTRUE_DISABLE_SIGNUP = "false";
  const names = Object.keys(values).flatMap((name) => ["-e", name]);
  const aliases = [THE_BENCHS, ...at.aliases.filter((alias) => alias !== THE_BENCHS)].flatMap((alias) => ["--network-alias", alias]);
  const runAs = user === "" ? [] : ["--user", user ?? ""];
  await docker(["run", "--detach", "--name", THE_SIBLING, "--network", BENCH.network, ...aliases, "--ip", at.address, ...runAs, ...names, image ?? "", ...(JSON.parse(command ?? "[]") as string[])], values);
}

/** The sibling removed by its literal name, while it stands. Answers whether one was removed. */
export async function theSiblingRemoved(): Promise<boolean> {
  if (!(await theSiblingStands())) return false;
  await docker(["rm", "--force", THE_SIBLING]);
  return true;
}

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
