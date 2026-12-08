// What a made `start` answers (SPEC §8.7 A): a model of the bench, the chain, Docker and pnpm, answering each program
// by its arguments as the real one does — the lines and exit codes of the bench's and the chain's commands (their
// tables, `foundation/bench/src/cli.ts`, `foundation/chain/src/cli.ts`), Docker's `ps`, `inspect` and `exec` with the
// formats a command may ask for — and keeping the state those answers come from: whether an instance stands, which
// one, whether its chain is up, whether the auditor was set, whether the rows were given, and what each inventory it
// printed was taken after, so that `outside --before` reads its inventory as the real one does. git and step 15's
// chain-at are not modelled: the made `start` runs them really, on the throwaway repository. A case changes what is
// answered through its script (fixtures/the-world.ts), never here; what a scripted answer says changes no state.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Ran } from "./the-package.ts";
import {
  AUDITED,
  CLEAN,
  CLEAN_ROWS,
  GIVEN_ROWS,
  NOTHING_OUTSIDE_SINCE,
  OUTSIDE_SINCE_THE_AUDITOR,
  anInventory,
  byBytes,
  digestOf,
  linesAfterTheFirst,
  type Taken,
} from "./the-texts.ts";

export type Container = { id: string; name: string; project: string; image: string };

/** What an inventory the model printed was taken after: on which instance, and before or after its chain was up. */
export type Inventoried = { instance: number; taken: Taken };

export type Giving = {
  /** The container's reference as the command gave it to `docker exec`, and the container it names (none when no container is named so). */
  reference: string;
  container: Container | undefined;
  psqlArgs: string[];
  /** `-i` given to `docker exec`: without it psql reads no stdin. */
  interactive: boolean;
  user: string | undefined;
  onErrorStop: boolean;
  /** psql reads its statements from stdin: no `-c`, and no `-f` but `-f -` or `-f /dev/stdin`. */
  readsStdin: boolean;
  input: Buffer | undefined;
};

export type Model = {
  instance: "absent" | "standing" | "foreign";
  /** How many instances were made: the n-th is answered with its own sysid and its own inventory. */
  made: number;
  /** Whether `chain up` ran on the standing instance. */
  chainUp: boolean;
  auditor: boolean;
  rowsGiven: boolean;
  /** Each inventory text the model printed, and what it was taken after. */
  inventories: Map<string, Inventoried>;
  /** What `pnpm --version` answers; undefined: pnpm is not there. */
  pnpm: string | undefined;
  /** The battery leaves an instance standing (§8.4: whatever it leaves is this run's). */
  batteryLeaves: boolean;
  /** The database container's name and the project its label names — the bench's own unless a case says otherwise. */
  database: { name: string; project: string };
  givings: Giving[];
};

export const aModel = (given: Partial<Model> = {}): Model => ({
  instance: "absent",
  made: 0,
  chainUp: false,
  auditor: false,
  rowsGiven: false,
  inventories: new Map(),
  pnpm: "11.10.0",
  batteryLeaves: false,
  database: { name: "supabase_db_DxB_Foundation", project: "DxB_Foundation" },
  givings: [],
  ...given,
});

export const PROJECT_LABEL = "com.supabase.cli.project";
export const SUMMARY = { answered: 7, slowestMs: 3, timeouts: 0, lagMaxMs: 2, notKept: 0 } as const;

export const sysidOf = (made: number): string => `77000000000000000${String(made).padStart(2, "0")}`;

type Answer = { stdout: string; code: number; stderr: string };
const said = (lines: readonly string[], code = 0, stderr = ""): Answer => ({ stdout: lines.map((line) => `${line}\n`).join(""), code, stderr });
const printed = (text: string, code = 0): Answer => ({ stdout: text, code, stderr: "" });

/** The bytes of a regular file, or nothing — as the chain's commands read a file they are given. */
function bytesAt(path: string | undefined): Buffer | undefined {
  try {
    return path !== undefined && statSync(path).isFile() ? readFileSync(path) : undefined;
  } catch {
    return undefined;
  }
}

/** Every file under `directory`, path below it → bytes; nothing when it does not stand. */
export function filesUnder(directory: string, prefix = ""): Record<string, Buffer> {
  if (!existsSync(join(directory, prefix))) return {};
  const found: Record<string, Buffer> = {};
  for (const entry of readdirSync(join(directory, prefix), { withFileTypes: true })) {
    const path = prefix === "" ? entry.name : `${prefix}/${entry.name}`;
    if (entry.isDirectory()) Object.assign(found, filesUnder(directory, path));
    else found[path] = readFileSync(join(directory, path));
  }
  return found;
}

// ——— The bench: node foundation/bench/src/cli.ts <call> ———

export function benchAnswer(words: readonly string[], model: Model): Answer {
  const [call] = words;
  const stderr = `[bench] ${call ?? ""} (made)\n`;
  if (words.length !== 1) return said(["usage: cli.ts <up|down|fresh|status|logins|auditor>"], 1, stderr);
  if (call === "status") {
    if (model.instance === "standing") return said([`INSTANCE_STANDING sysid=${sysidOf(model.made)}`], 0, stderr);
    if (model.instance === "foreign") return said(["INSTANCE_FOREIGN a container of the project that no record explains"], 5, stderr);
    return said(["INSTANCE_ABSENT"], 0, stderr);
  }
  if (call === "down" || call === "fresh") {
    if (model.instance === "foreign") return said(["REMOVAL_REFUSED a container of the project that no record explains"], 4, stderr);
    const was = model.instance;
    model.instance = "absent";
    model.chainUp = false;
    if (call === "down") return said([was === "standing" ? "INSTANCE_DOWN" : "INSTANCE_ABSENT"], 0, stderr);
  }
  if (call === "up" || call === "fresh") {
    if (model.instance !== "absent") return said(["INSTANCE_STANDS"], 3, stderr);
    model.instance = "standing";
    model.made += 1;
    model.chainUp = false;
    model.auditor = false;
    model.rowsGiven = false;
    return said([`INSTANCE_UP sysid=${sysidOf(model.made)} db=127.0.0.1:54522 seconds=1.5`], 0, stderr);
  }
  if (call === "auditor") {
    if (model.instance !== "standing") return said(["AUDITOR_REFUSED no-instance"], 6, stderr);
    model.auditor = true;
    return said([`AUDITOR_SET role=dxb_bench_auditor sysid=${sysidOf(model.made)}`], 0, stderr);
  }
  return said(["usage: cli.ts <up|down|fresh|status|logins|auditor>"], 1, stderr);
}

// ——— The chain: node foundation/chain/src/cli.ts <words…> ———

const linesCount = (text: string): number => text.split("\n").length - 1;

/** A check's answer (6a §5): equal, or each line of a side only, then its red verdict. */
function checked(expected: Buffer | undefined, now: string, equal: string, red: string, refused: string): Answer {
  if (expected === undefined) return said([`${refused} no-expected`], 2);
  const was = expected.toString("utf8");
  if (was === now) return said([`${equal} lines=${linesCount(now)}`], 0);
  const before = new Set(linesAfterTheFirst(was));
  const after = new Set(linesAfterTheFirst(now));
  const minus = [...before].filter((line) => !after.has(line));
  const plus = [...after].filter((line) => !before.has(line));
  return said([...minus.map((line) => `- ${line}`), ...plus.map((line) => `+ ${line}`), `${red} expected_only=${minus.length} database_only=${plus.length}`], 1);
}

const notConnected = (): Answer => ({ stdout: "", code: 1, stderr: "Error: connect ECONNREFUSED 127.0.0.1:54522\n" });

/** A `row` line whose rest is one JSON object, as the chain's rows' text spells one (piece 6b §4). */
function aRowLine(line: string): boolean {
  const found = /^row \S+ (\{.*\})$/.exec(line);
  if (found === null) return false;
  try {
    const value: unknown = JSON.parse(found[1] ?? "");
    return typeof value === "object" && value !== null && !Array.isArray(value);
  } catch {
    return false;
  }
}

/**
 * Whether a file `rows --kept` is given is a rows' text as the real command reads it before any connection (piece 6b
 * §5, `before-malformed` otherwise): `rows-format 1` first, a final newline, no carriage return, no empty line, the
 * lines after the first in the order of their bytes, each a `row` of one JSON object or a `sequence-position` line.
 */
function aRowsTextAsTheChainReadsIt(text: string): boolean {
  if (text.includes("\r") || !text.endsWith("\n")) return false;
  const [first, ...lines] = text.slice(0, -1).split("\n");
  if (first !== "rows-format 1" || lines.includes("")) return false;
  if (lines.some((line, at) => at > 0 && byBytes(lines[at - 1] ?? "", line) > 0)) return false;
  return lines.every((line) => aRowLine(line) || /^sequence-position \S+ (0|-?[1-9]\d*) called [tf] ascending [tf]$/.test(line));
}

/**
 * What `outside --before <inventory>` reads now: since an inventory taken on this instance once its chain was up, what
 * the calls after it changed (§9.1 item 8, as measured: the auditor's two lines, or nothing); since a fresh one, the
 * outside text of the chain — the clean one, or the one with the auditor's lines.
 */
function outsideSince(inventory: string, model: Model, texts: { outside: string }): string {
  const taken = model.inventories.get(inventory);
  if (taken?.taken !== "chain-up" || taken.instance !== model.made) return texts.outside;
  return model.auditor ? OUTSIDE_SINCE_THE_AUDITOR : NOTHING_OUTSIDE_SINCE;
}

export function chainAnswer(words: readonly string[], model: Model): Answer {
  const [call, ...rest] = words;
  const standing = model.instance === "standing";
  const texts = model.auditor ? AUDITED() : CLEAN();
  if (call === "up") {
    if (!(rest.length === 0 || (rest.length === 2 && rest[0] === "--root"))) return said(["usage: cli.ts up [--root <dir>] [--wait <seconds>]"], 2);
    if (!standing) return said(["CHAIN_REFUSED target-no-instance"], 2);
    model.chainUp = true;
    return said(["CHAIN_GREEN applied=7 standing=7 functions=2 reference=0"]);
  }
  if (!standing) return notConnected();
  if (call === "inventory") {
    if (rest.length !== 0) return said(["usage: cli.ts inventory"], 2);
    const taken: Taken = model.chainUp ? "chain-up" : "fresh";
    const text = anInventory(model.made, {}, taken);
    model.inventories.set(text, { instance: model.made, taken });
    return printed(text);
  }
  if (call === "snapshot") {
    if (rest.length === 0) return printed(texts.snapshot);
    return checked(bytesAt(rest[1]), texts.snapshot, "SNAPSHOT_EQUAL", "SNAPSHOT_RED", "SNAPSHOT_REFUSED");
  }
  if (call === "separation") {
    if (rest.length === 0) return printed(texts.separation);
    return checked(bytesAt(rest[1]), texts.separation, "SEPARATION_EQUAL", "SEPARATION_RED", "SEPARATION_REFUSED");
  }
  if (call === "outside") {
    const before = bytesAt(rest[1]);
    if (rest[0] !== "--before" || before === undefined) return said(["OUTSIDE_REFUSED no-before"], 2);
    const now = outsideSince(before.toString("utf8"), model, texts);
    if (rest.length === 2) return printed(now);
    return checked(bytesAt(rest[3]), now, "OUTSIDE_EQUAL", "OUTSIDE_RED", "OUTSIDE_REFUSED");
  }
  if (call === "rows") {
    const now = model.rowsGiven ? GIVEN_ROWS : CLEAN_ROWS;
    if (rest.length === 0) return printed(now);
    const before = bytesAt(rest[1]);
    if (before === undefined) return said(["ROWS_REFUSED no-before"], 2);
    if (!aRowsTextAsTheChainReadsIt(before.toString("utf8"))) return said(["ROWS_REFUSED before-malformed"], 2);
    if (before.toString("utf8") === now) return said(["ROWS_KEPT rows=4 sequences=0"]);
    return said(["ROWS_RED lost=1 back=1"], 1);
  }
  return said(["usage: cli.ts up [--root <dir>] [--wait <seconds>]"], 2);
}

// ——— Docker: ps, inspect, exec ———

const hex64 = (seed: string): string => digestOf(seed);

/** The containers Docker shows: the bench's two while an instance stands, and one of another stack always. */
export function containersOf(model: Model): Container[] {
  const another: Container = { id: hex64("another stack's database"), name: "another_stack_db", project: "Another_Project", image: "postgres:17" };
  if (model.instance !== "standing") return [another];
  return [
    { id: hex64(`database of instance ${model.made}`), name: model.database.name, project: model.database.project, image: "public.ecr.aws/supabase/postgres:17.6.1" },
    { id: hex64(`rest of instance ${model.made}`), name: "supabase_rest_DxB_Foundation", project: "DxB_Foundation", image: "public.ecr.aws/supabase/postgrest:v13" },
    another,
  ];
}

/** A container by a name, a full id or an id's prefix, as Docker resolves a reference. */
export const containerNamed = (model: Model, reference: string): Container | undefined =>
  containersOf(model).find((container) => container.name === reference || container.name === reference.replace(/^\//, "") || (reference.length >= 4 && container.id.startsWith(reference)));

/** What a Go template's `{{…}}` reaches: a field path, `index <path> "key"`, `.Label "key"`, `json <path>`. */
function evaluated(template: string, object: Record<string, unknown>, labels: Record<string, string>): string {
  const reach = (path: string): unknown => (path === "." ? object : path.split(".").slice(1).reduce<unknown>((at, key) => (at as Record<string, unknown> | undefined)?.[key], object));
  const shown = (value: unknown): string =>
    value === undefined || value === null ? "<no value>" : typeof value === "object" ? `map[${Object.entries(value).map(([key, item]) => `${key}:${String(item)}`).join(" ")}]` : String(value);
  return template.replaceAll(/\{\{\s*(.*?)\s*\}\}/g, (_whole, expression: string) => {
    const json = /^json\s+(\S+)$/.exec(expression);
    if (json !== null) return JSON.stringify(reach(json[1] ?? "."));
    const index = /^index\s+(\S+)\s+"([^"]*)"$/.exec(expression);
    if (index !== null) return shown((reach(index[1] ?? ".") as Record<string, unknown> | undefined)?.[index[2] ?? ""]);
    const label = /^\.Label\s+"([^"]*)"$/.exec(expression);
    if (label !== null) return labels[label[1] ?? ""] ?? "";
    return shown(reach(expression));
  });
}

const labelsOf = (container: Container): Record<string, string> => ({ [PROJECT_LABEL]: container.project, "com.docker.compose.project": container.project });

/**
 * Options of a Docker subcommand or of psql: the flags given, each option's values, and the words left. With
 * `stopAtTheFirstWord` (Docker's `exec`), every argument after the first word — the container — is a word: the
 * program's own arguments are never read as `exec`'s.
 */
function optionsOf(args: readonly string[], withValues: readonly string[], stopAtTheFirstWord = false): { flags: Set<string>; values: Map<string, string[]>; words: string[] } {
  const flags = new Set<string>();
  const values = new Map<string, string[]>();
  const words: string[] = [];
  for (let at = 0; at < args.length; at += 1) {
    const arg = args[at] ?? "";
    if (stopAtTheFirstWord && words.length > 0) {
      words.push(arg);
      continue;
    }
    const [name, inline] = arg.startsWith("--") && arg.includes("=") ? [arg.slice(0, arg.indexOf("=")), arg.slice(arg.indexOf("=") + 1)] : [arg, undefined];
    if (withValues.includes(name)) {
      const value = inline ?? args[(at += 1)] ?? "";
      values.set(name, [...(values.get(name) ?? []), value]);
    } else if (arg.startsWith("-") && words.length === 0) flags.add(arg);
    else words.push(arg);
  }
  return { flags, values, words };
}

function ps(args: readonly string[], model: Model): Answer {
  const { flags, values } = optionsOf(args, ["-f", "--filter", "--format", "-n", "--last"]);
  const filters = [...(values.get("-f") ?? []), ...(values.get("--filter") ?? [])];
  const kept = containersOf(model).filter((container) =>
    filters.every((filter) => {
      const [key, ...value] = filter.split("=");
      const wanted = value.join("=");
      if (key === "label") return wanted.includes("=") ? `${PROJECT_LABEL}=${container.project}` === wanted || `com.docker.compose.project=${container.project}` === wanted : Object.keys(labelsOf(container)).includes(wanted);
      if (key === "name") return container.name.includes(wanted.replace(/^\^\/?|\$$/g, ""));
      if (key === "id") return container.id.startsWith(wanted);
      if (key === "status") return wanted === "running";
      return false;
    }),
  );
  const long = flags.has("--no-trunc");
  const idOf = (container: Container): string => (long ? container.id : container.id.slice(0, 12));
  if (flags.has("-q") || flags.has("--quiet")) return said(kept.map(idOf));
  const format = values.get("--format")?.at(-1);
  if (format === undefined) return said(["CONTAINER ID   IMAGE   STATUS   NAMES", ...kept.map((container) => `${idOf(container)}   ${container.image}   Up 2 minutes   ${container.name}`)]);
  return said(
    kept.map((container) => {
      const labels = labelsOf(container);
      const row = { ID: idOf(container), Names: container.name, Image: container.image, Status: "Up 2 minutes", State: "running", Labels: Object.entries(labels).map(([key, value]) => `${key}=${value}`).join(",") };
      return evaluated(format, row, labels);
    }),
  );
}

function inspect(args: readonly string[], model: Model): Answer {
  const { values, words } = optionsOf(args, ["-f", "--format", "--type"]);
  const format = [...(values.get("-f") ?? []), ...(values.get("--format") ?? [])].at(-1);
  const found = words.map((reference) => containerNamed(model, reference));
  const missing = words.filter((_, at) => found[at] === undefined);
  const objects = found.flatMap((container) =>
    container === undefined ? [] : [{ Id: container.id, Name: `/${container.name}`, Config: { Image: container.image, Labels: labelsOf(container) }, State: { Status: "running", Running: true } }],
  );
  const stderr = missing.map((reference) => `Error: No such object: ${reference}\n`).join("");
  const code = missing.length === 0 ? 0 : 1;
  if (format === undefined) return { stdout: `${JSON.stringify(objects, null, 4)}\n`, code, stderr };
  const lines = objects.map((object) => evaluated(format, object, object.Config.Labels));
  return { ...said(lines, code), stderr };
}

const ON = /^(1|on|true|yes)$/i;

function exec(args: readonly string[], input: string | Buffer | undefined, model: Model): Answer {
  const { flags, values, words } = optionsOf(args, ["-u", "--user", "-e", "--env", "-w", "--workdir", "--env-file", "--detach-keys"], true);
  const [reference = "", program, ...programArgs] = words;
  const container = containerNamed(model, reference);
  if (container === undefined) return { stdout: "", code: 1, stderr: `Error response from daemon: No such container: ${reference}\n` };
  if (program !== "psql") return said([]);
  const psql = optionsOf(programArgs, ["-U", "--username", "-v", "--set", "--variable", "-d", "--dbname", "-h", "--host", "-p", "--port", "-c", "--command", "-f", "--file"]);
  const glued = (prefix: string): string[] => programArgs.filter((arg) => arg.startsWith(prefix) && arg.length > prefix.length).map((arg) => arg.slice(prefix.length));
  const users = [...(psql.values.get("-U") ?? []), ...(psql.values.get("--username") ?? []), ...glued("-U")];
  const fromTheEnvironment = [...(values.get("-e") ?? []), ...(values.get("--env") ?? [])].filter((pair) => pair.startsWith("PGUSER=")).map((pair) => pair.slice("PGUSER=".length));
  const variables = [...(psql.values.get("-v") ?? []), ...(psql.values.get("--set") ?? []), ...(psql.values.get("--variable") ?? []), ...glued("-v")];
  const files = [...(psql.values.get("-f") ?? []), ...(psql.values.get("--file") ?? []), ...glued("-f")];
  const commands = [...(psql.values.get("-c") ?? []), ...(psql.values.get("--command") ?? [])];
  const interactive = flags.has("-i") || flags.has("--interactive") || flags.has("-it") || flags.has("-ti");
  const giving: Giving = {
    reference,
    container,
    psqlArgs: programArgs,
    interactive,
    user: users.at(-1) ?? fromTheEnvironment.at(-1),
    onErrorStop: variables.some((variable) => /^ON_ERROR_STOP=/i.test(variable) && ON.test(variable.slice(variable.indexOf("=") + 1))),
    readsStdin: commands.length === 0 && files.every((file) => file === "-" || file === "/dev/stdin"),
    input: input === undefined ? undefined : Buffer.from(input),
  };
  model.givings.push(giving);
  const isTheBenchs = container.name === "supabase_db_DxB_Foundation" && container.project === "DxB_Foundation";
  if (isTheBenchs && giving.interactive && giving.readsStdin && (giving.input?.length ?? 0) > 0) model.rowsGiven = true;
  const quiet = psql.flags.has("-q") || psql.flags.has("--quiet") || programArgs.includes("-q");
  return said(quiet ? [] : ["UPDATE 1", "UPDATE 1"]);
}

export function dockerAnswer(args: readonly string[], input: string | Buffer | undefined, model: Model): Answer {
  const [sub, ...rest] = args;
  if (sub === "ps") return ps(rest, model);
  if (sub === "inspect") return inspect(rest, model);
  if (sub === "exec") return exec(rest, input, model);
  if (sub === "container" && (rest[0] === "ls" || rest[0] === "list" || rest[0] === "ps")) return ps(rest.slice(1), model);
  if (sub === "container" && rest[0] === "inspect") return inspect(rest.slice(1), model);
  if (sub === "container" && rest[0] === "exec") return exec(rest.slice(1), input, model);
  if (sub === "version" || sub === "--version") return said(["Docker version 29.0.0, build made"]);
  return { stdout: "", code: 1, stderr: `docker: '${sub ?? ""}' is not a docker command.\n` };
}

/** The made battery: green, and — when a case says so — leaving an instance standing. */
export function batteryAnswer(model: Model): Answer {
  if (model.batteryLeaves) {
    model.instance = "standing";
    model.made += 1;
  }
  return said(["RUN v3.2.6 the made battery", "Tests 900 passed (900)"]);
}

export const LOCKS_ANSWER = (): Answer => said(["LOCK_GREEN piece-1 cases=10", "LOCKS_GREEN pieces=12"]);
export const TYPECHECK_ANSWER = (): Answer => ({ stdout: "", code: 0, stderr: "" });
export type { Answer as ModelAnswer, Ran };
