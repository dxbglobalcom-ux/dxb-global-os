// Docker as a made `start` answers it (SPEC §8.7 A): `ps`, `inspect` and `exec` with the formats a command may ask for,
// over the model's state (fixtures/the-model.ts). Moved here as it stood from fixtures/the-model.ts — its section
// "Docker: ps, inspect, exec" — when piece 14 took that file past 20,000 bytes; `said` is spelled here a second time.
// What piece 14 added is psql's answer to the guard the command gives first (SPEC §6.4 item 2): as the server answered
// it on a real instance (piece-14/evidence/14fix-C-guard.out), the guard carrying the standing instance's sysid holds and
// what follows it runs; a guard carrying another stops psql at its error, ON_ERROR_STOP on, and nothing after it runs.
// An input with no guard at all runs as psql runs any input: whether the command gave one is the cases' to judge.
import { PROJECT_LABEL, sysidOf, type Container, type Giving, type Model, type ModelAnswer as Answer } from "./the-model.ts";
import { digestOf } from "./the-texts.ts";

const said = (lines: readonly string[], code = 0, stderr = ""): Answer => ({ stdout: lines.map((line) => `${line}\n`).join(""), code, stderr });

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
  const given = giving.input;
  if (isTheBenchs && giving.interactive && giving.readsStdin && given !== undefined && given.length > 0) {
    // Piece 14: the guard first, as the server answers it — refused, psql stops there and nothing is given.
    const refused = theGuardRefuses(given, model, giving.onErrorStop);
    if (refused !== undefined) return refused;
    model.rowsGiven = true;
  }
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

// ——— psql and the guard (piece 14's SPEC §6.4 item 2) ———

/** The guard as it was measured on a real instance (piece-14/evidence/14fix-C-guard.out), carrying `sysid`: what the made server knows of it. */
const theGuardCarrying = (sysid: string): string =>
  "do $guard$\n" +
  "begin\n" +
  `  if (select system_identifier::pg_catalog.text from pg_catalog.pg_control_system()) is distinct from '${sysid}' then\n` +
  "    raise exception 'the rows refused: this cluster is not the instance the upgrade-up of this run made';\n" +
  "  end if;\n" +
  "end\n" +
  "$guard$;\n";

/** What psql answered, measured, when the guard carried another sysid: its error and the error's context on stderr, nothing on stdout, exit 3. */
const THE_GUARDS_ERROR: Answer = {
  stdout: "",
  code: 3,
  stderr: "psql:<stdin>:7: ERROR:  the rows refused: this cluster is not the instance the upgrade-up of this run made\nCONTEXT:  PL/pgSQL function inline_code_block line 4 at RAISE\n",
};

/**
 * psql given `input` as the server answers its first statement when that is a guard: the guard of the standing
 * instance holds — undefined, and what follows it runs; any other guard — another sysid, or the guard spelled otherwise
 * — errs, and with ON_ERROR_STOP psql stops there (without it, psql would go on: the rows given after the error). An
 * input with no guard runs whole — undefined.
 */
function theGuardRefuses(input: Buffer, model: Model, onErrorStop: boolean): Answer | undefined {
  const text = input.toString("utf8");
  if (!text.startsWith("do $guard$\n") || text.startsWith(theGuardCarrying(sysidOf(model.made)))) return undefined;
  return onErrorStop ? THE_GUARDS_ERROR : undefined;
}
