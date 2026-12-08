// Step 19, the rows given (piece 13's SPEC §8.4): when the judged repository holds rows.sql, its bytes fed to psql in
// the bench's database container as the platform's superuser, ON_ERROR_STOP on — the container found by the project's
// label and the bench's own names, and inspected by its own id to be the bench's before anything is started in it, so
// that nothing is ever started in another stack's. The rows are given to the instance this run made (piece 14's SPEC
// §6.4 item 2): psql's one input is first a guard, then rows.sql's bytes unchanged — the guard asks the server, in the
// giving's own session, which cluster it is, and ends that session with an error before any statement of the rows runs
// when it is not the one this run's upgrade-up answered (piece 1's rule: the identity proved on the connection that does
// the work). The rows are seen given by their effect, never by their words: what the rows text after the giving holds
// is not what the one before it held — as the chain reads two rows' texts, not as their bytes differ (§9.1 item 13). A
// later piece replaces the file, and the command must not know its content.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BENCH, PROJECT_LABEL_KEY } from "@dxb-foundation/bench";
import { keptOf } from "@dxb-foundation/chain";
import { lastLineOf, ranToZero, whatItSaid, type Answered, type Judged } from "./judged.ts";
import type { Start } from "./run-directory.ts";
import type { Called, Ran } from "./starter.ts";
import { BOUND } from "./steps.ts";

const ROWS_SQL = "foundation/tests/upgrade/real/rows.sql";

/** The Supabase CLI's name for a project's database container, of the bench's project. */
const DATABASE = `supabase_db_${BENCH.project}`;

/** The platform's superuser: the giving's login, inside the container. */
const SUPERUSER = "supabase_admin";

/** A container's full id, as `docker ps --no-trunc` prints it: never an option, whatever docker answered. */
const A_FULL_ID = /^[0-9a-f]{64}$/;

/** A cluster identifier as the bench spells one (bench/src/the-logins-file.ts): ASCII digits, and nothing else. */
const A_CLUSTER_IDENTIFIER = /^[0-9]+$/;

/** What the guard raises: the error psql stops at, read back from psql's own error line (measured: piece-14/evidence/14fix-C-guard.out). */
const NOT_THIS_RUNS_CLUSTER = "the rows refused: this cluster is not the instance the upgrade-up of this run made";

/** Docker by name, bounded as the rows' giving is (§8.3). */
const docker = (args: readonly string[]): Called => ({ file: "docker", args, timeoutMs: BOUND.giving });

/** The word an `up`'s answer names its cluster by — `INSTANCE_UP sysid=<word> …`, its last line — as it is written; whether it is a cluster identifier is the guard's to judge. */
export function sysidAnswered(ran: Ran): string | undefined {
  return /^INSTANCE_UP sysid=(\S+)(?: |$)/.exec(lastLineOf(ran.stdout) ?? "")?.[1];
}

/**
 * The guard (piece 14's SPEC §6.4 item 2): the cluster's identity as the server says it — `system_identifier` of
 * `pg_catalog.pg_control_system()`, as text, as the bench reads it (bench/src/identity.ts) — against `sysid`, the one
 * this run's upgrade-up answered; another cluster ends the session with an error, ON_ERROR_STOP on. Its text holds
 * `sysid` only once it is checked to be digits alone: absent, or anything else, there is no guard — undefined — and
 * nothing is given.
 */
export function theGuard(sysid: string | undefined): string | undefined {
  if (sysid === undefined || !A_CLUSTER_IDENTIFIER.test(sysid)) return undefined;
  return [
    "do $guard$",
    "begin",
    `  if (select system_identifier::pg_catalog.text from pg_catalog.pg_control_system()) is distinct from '${sysid}' then`,
    `    raise exception '${NOT_THIS_RUNS_CLUSTER}';`,
    "  end if;",
    "end",
    "$guard$;",
    "",
  ].join("\n");
}

/** Whether psql stopped at the guard's own error: a line of what it said ends with the guard's words after the server's `<severity>:  `. */
const refusedByTheGuard = (fed: Answered): boolean => "ran" in fed && fed.ran.stderr.split("\n").some((line) => line.endsWith(`:  ${NOT_THIS_RUNS_CLUSTER}`));

/** The bench's database container: the one container of the project's label named so, and inspected by its id to be it. */
async function theDatabaseContainer(start: Start): Promise<{ id: string } | Judged> {
  const listing = await start(docker(["ps", "--no-trunc", "--filter", `label=${PROJECT_LABEL_KEY}=${BENCH.project}`, "--format", "{{.ID}} {{.Names}}"]));
  const listed = ranToZero(listing);
  if (listed === undefined) return { ok: false, said: whatItSaid(listing) };
  const ids = listed.stdout.split("\n").flatMap((line) => {
    const [id = "", name] = line.trim().split(" ");
    return name === DATABASE ? [id] : [];
  });
  const [id] = ids;
  if (ids.length !== 1 || id === undefined || !A_FULL_ID.test(id)) return { ok: false, said: "no-database-container" };
  const inspecting = await start(docker(["inspect", "--type", "container", "--format", `{{.Id}} {{.Name}} {{index .Config.Labels "${PROJECT_LABEL_KEY}"}}`, id]));
  const inspected = ranToZero(inspecting);
  if (inspected === undefined) return { ok: false, said: whatItSaid(inspecting) };
  if (inspected.stdout.trim() !== `${id} /${DATABASE} ${BENCH.project}`) return { ok: false, said: "no-database-container" };
  return { id };
}

/**
 * rows.sql's bytes given, after the guard carrying `sysid`, when the repository holds the file (`given`); `rows=none`
 * when it does not. Refused by the guard: `another-cluster`; no guard to write: `no-sysid`, and nothing is started.
 */
export async function theRowsGiven(repository: string, start: Start, sysid: string | undefined): Promise<Judged & { given: boolean }> {
  let rows: Buffer;
  try {
    rows = readFileSync(join(repository, ROWS_SQL));
  } catch (failure) {
    const none = (failure as NodeJS.ErrnoException).code === "ENOENT";
    return { ok: none, given: false, said: none ? "rows=none" : "rows-unreadable" };
  }
  const guard = theGuard(sysid);
  if (guard === undefined) return { ok: false, given: false, said: "no-sysid" };
  const container = await theDatabaseContainer(start);
  if (!("id" in container)) return { ...container, given: false };
  // `-i`: psql reads its one input on its stdin; `-X`: no startup file of the container's is read into the giving.
  const psql = ["psql", "-X", "-q", "-v", "ON_ERROR_STOP=1", "-U", SUPERUSER, "-d", "postgres", "-f", "-"];
  const fed = await start({ ...docker(["exec", "-i", container.id, ...psql]), input: Buffer.concat([Buffer.from(guard), rows]) });
  const given = ranToZero(fed) !== undefined;
  return { ok: given, given, said: !given && refusedByTheGuard(fed) ? "another-cluster" : whatItSaid(fed) };
}

/** Whether every row and every sequence's place `before` holds, `after` still holds — the chain's own "kept" (piece 6b §5). */
function keeps(before: string, after: string): boolean {
  const { lost, back } = keptOf(before, after);
  return lost.length === 0 && back.length === 0;
}

/**
 * The rows seen given (§8.4, §9.1 item 13): the two texts — each read by the chain's strict reader at its own act — do
 * not hold the same: one of them does not keep the other. `rows=none` when nothing was to be given.
 */
export function seenGiven(given: boolean, before: string, after: string): Judged {
  if (!given) return { ok: true, said: "rows=none" };
  return keeps(before, after) && keeps(after, before) ? { ok: false, said: "rows-not-seen-given" } : { ok: true, said: "rows=given" };
}
