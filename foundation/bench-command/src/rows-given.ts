// Step 19, the rows given (piece 13's SPEC §8.4): when the judged repository holds rows.sql, its bytes fed to psql in
// the bench's database container as the platform's superuser, ON_ERROR_STOP on — the container found by the project's
// label and the bench's own names, and inspected by its own id to be the bench's before anything is started in it, so
// that nothing is ever started in another stack's. The rows are seen given by their effect, never by their words: what
// the rows text after the giving holds is not what the one before it held — as the chain reads two rows' texts, not as
// their bytes differ (§9.1 item 13). A later piece replaces the file, and the command must not know its content.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BENCH, PROJECT_LABEL_KEY } from "@dxb-foundation/bench";
import { keptOf } from "@dxb-foundation/chain";
import { ranToZero, whatItSaid, type Judged } from "./judged.ts";
import type { Start } from "./run-directory.ts";
import type { Called } from "./starter.ts";
import { BOUND } from "./steps.ts";

const ROWS_SQL = "foundation/tests/upgrade/real/rows.sql";

/** The Supabase CLI's name for a project's database container, of the bench's project. */
const DATABASE = `supabase_db_${BENCH.project}`;

/** The platform's superuser: the giving's login, inside the container. */
const SUPERUSER = "supabase_admin";

/** A container's full id, as `docker ps --no-trunc` prints it: never an option, whatever docker answered. */
const A_FULL_ID = /^[0-9a-f]{64}$/;

/** Docker by name, bounded as the rows' giving is (§8.3). */
const docker = (args: readonly string[]): Called => ({ file: "docker", args, timeoutMs: BOUND.giving });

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

/** rows.sql's bytes given, when the repository holds the file (`given`); `rows=none` when it does not. */
export async function theRowsGiven(repository: string, start: Start): Promise<Judged & { given: boolean }> {
  let rows: Buffer;
  try {
    rows = readFileSync(join(repository, ROWS_SQL));
  } catch (failure) {
    const none = (failure as NodeJS.ErrnoException).code === "ENOENT";
    return { ok: none, given: false, said: none ? "rows=none" : "rows-unreadable" };
  }
  const container = await theDatabaseContainer(start);
  if (!("id" in container)) return { ...container, given: false };
  // `-i`: psql reads the file's bytes on its stdin; `-X`: no startup file of the container's is read into the giving.
  const psql = ["psql", "-X", "-q", "-v", "ON_ERROR_STOP=1", "-U", SUPERUSER, "-d", "postgres", "-f", "-"];
  const fed = await start({ ...docker(["exec", "-i", container.id, ...psql]), input: rows });
  const given = ranToZero(fed) !== undefined;
  return { ok: given, given, said: whatItSaid(fed) };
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
