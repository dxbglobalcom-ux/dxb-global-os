// A superuser session's answer (SPEC §7.4 item 3: "its row count equals the count a superuser session sees"): the
// bench's superuser, supabase_admin, reached as snapshot/fixtures/superuser.ts reaches it — `docker exec` into the one
// container that is the bench's database container, first seen to be that by its name and its project label, so this
// can never exec into another stack's — `psql` there, its answer read back. The only write is the owner
// planting the kept rows in a transaction rolled back before the connection closes.
import { execFile } from "node:child_process";
import { homedir } from "node:os";
import { READ_THE_KEPT_ROWS } from "./the-kept-rows.ts";

const DATABASE_CONTAINER = "supabase_db_DxB_Foundation";
const PROJECT_LABEL = "label=com.supabase.cli.project=DxB_Foundation";

type Ran = { code: number; stdout: string; stderr: string };

function docker(args: string[], timeoutMs = 30_000): Promise<Ran> {
  return new Promise((resolve, reject) => {
    execFile("docker", args, { timeout: timeoutMs, env: { PATH: process.env.PATH, HOME: homedir() } }, (error, stdout, stderr) => {
      if (error === null) resolve({ code: 0, stdout, stderr });
      else if (typeof error.code === "number") resolve({ code: error.code, stdout, stderr });
      else reject(new Error(`docker ${args[0]} did not end by itself within ${timeoutMs} ms, or could not be started`));
    });
  });
}

/** The bench's database container: the one of the project's running containers named so, and labelled the project's. */
async function theDatabaseContainer(): Promise<string> {
  const listed = await docker(["ps", "--filter", PROJECT_LABEL, "--format", "{{.Names}}"]);
  const names = listed.stdout.split("\n").map((name) => name.trim()).filter((name) => name.startsWith("supabase_db_") && name.endsWith("_DxB_Foundation"));
  if (names.length !== 1 || names[0] !== DATABASE_CONTAINER) throw new Error(`not exactly one bench database container: ${JSON.stringify(names)}`);
  const facts = await docker(["inspect", "--format", '{{.Name}} {{index .Config.Labels "com.supabase.cli.project"}}', DATABASE_CONTAINER]);
  if (facts.stdout.trim() !== `/${DATABASE_CONTAINER} DxB_Foundation`) throw new Error(`refusing to exec into ${DATABASE_CONTAINER}: it is "${facts.stdout.trim()}"`);
  return DATABASE_CONTAINER;
}

/** What the superuser was answered: the rows, each a line of `|`-separated values — or the server's refusal, `<SQLSTATE> <message>`. */
export type SuperusersAnswer = { rows: string[] } | { refused: string };

/** One statement as the bench's superuser in the database `postgres`, in a read-only transaction. */
export const askTheSuperuser = (sql: string): Promise<SuperusersAnswer> => readBack("set default_transaction_read_only = on", sql);

/** The one transaction that must see the same uncommitted rows as owner, superuser and auditor. */
export const readTheKeptRows = (): Promise<SuperusersAnswer> => readBack(...READ_THE_KEPT_ROWS);

async function readBack(...statements: string[]): Promise<SuperusersAnswer> {
  const container = await theDatabaseContainer();
  const psql = ["psql", "-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=verbose", "-U", "supabase_admin", "-d", "postgres"];
  const ran = await docker(["exec", container, ...psql, ...statements.flatMap((statement) => ["-c", statement])]);
  if (ran.code === 0) return { rows: ran.stdout.split("\n").filter((line) => line !== "") };
  const refused = /ERROR: +([0-9A-Z]{5}): (.*)$/m.exec(ran.stderr);
  if (refused === null) throw new Error(`as the superuser, "${statements.join("; ")}" ended ${ran.code} without the server's refusal: ${ran.stderr.trim().slice(-400)}`);
  return { refused: `${refused[1]} ${refused[2]}` };
}

/** How many rows of `relation` a superuser session sees — `refused <SQLSTATE> <message>` when it is refused. */
export async function countAsTheSuperuser(relation: string): Promise<string> {
  const answer = await askTheSuperuser(`select count(*) from ${relation}`);
  return "rows" in answer ? String(answer.rows[0]) : `refused ${answer.refused}`;
}
