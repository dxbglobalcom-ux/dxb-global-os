// 13fix hand L — measured on a throwaway instance for SPEC §9.2 and §9.3 (2026-12-08), before any case of the two was
// written: what the auditor's call leaves of the role's attributes and what VALID UNTIL can be put back to; the
// relations outside the three schemas that carry row security, and those a login with no grant may read; whether the
// call grants a relation of os that another role owns; and whether a session of `logins` and one of a chain run can be
// caught in pg_stat_activity, each held at a lock the probe holds. Started by 13fix-L-measure.sh, which makes the
// instance, applies the chain and removes the instance on every path. Nothing here reads a file of passwords or prints
// a password or a verifier: it speaks as the bench's installer, whose address is the bench's fixed local one.
import { execFile } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire("/home/dxb/DxB Global OS/foundation/tests/package.json");
const { Client } = require("pg") as typeof import("pg");
const ROOT = "/home/dxb/DxB Global OS";
const ADDRESS = "postgresql://postgres:postgres@127.0.0.1:54522/postgres";
const AUDITOR = "dxb_bench_auditor";

type Ran = { code: number; stdout: string; stderr: string };
function run(file: string, args: string[], timeoutMs: number): Promise<Ran> {
  return new Promise((resolve) => {
    execFile(file, args, { cwd: ROOT, timeout: timeoutMs, env: { PATH: process.env.PATH, HOME: process.env.HOME } }, (error, stdout, stderr) =>
      resolve({ code: error === null ? 0 : typeof error.code === "number" ? error.code : -1, stdout, stderr }),
    );
  });
}
const lastLine = (ran: Ran): string => ran.stdout.split("\n").filter((line) => line.trim() !== "").at(-1) ?? "";
const say = (line: string): void => console.log(line);

async function session<T>(work: (client: InstanceType<typeof Client>) => Promise<T>): Promise<T> {
  const client = new Client({ connectionString: ADDRESS, connectionTimeoutMillis: 10_000 });
  client.on("error", () => undefined);
  await client.connect();
  try {
    return await work(client);
  } finally {
    await client.end().catch(() => undefined);
  }
}
const rows = (sql: string, values: unknown[] = []): Promise<Record<string, unknown>[]> => session(async (client) => (await client.query(sql, values)).rows);
const asTheSuperuser = (sql: string): Promise<Ran> =>
  run("docker", ["exec", "supabase_db_DxB_Foundation", "psql", "-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", "-U", "supabase_admin", "-d", "postgres", "-c", sql], 30_000);
const bench = async (call: string): Promise<string> => {
  const ran = await run(process.execPath, ["foundation/bench/src/cli.ts", call], 120_000);
  return `${lastLine(ran)} (exit ${ran.code})`;
};
const ATTRIBUTES = `select rolcanlogin, rolsuper, rolinherit, rolcreatedb, rolcreaterole, rolreplication, rolbypassrls, rolconnlimit, rolvaliduntil::text as rolvaliduntil
  from pg_catalog.pg_roles where rolname = $1`;
const attributes = async (): Promise<string> => JSON.stringify((await rows(ATTRIBUTES, [AUDITOR]))[0]);

say("== 1. the auditor's attributes as the call leaves them");
say(`auditor → ${await bench("auditor")}`);
say(`attributes: ${await attributes()}`);

say("== 2. VALID UNTIL, CONNECTION LIMIT, NOINHERIT left by a hand, and the call of today run after each");
for (const [what, change] of [
  ["valid until a day past", `alter role ${AUDITOR} valid until '2001-01-01'`],
  ["valid until 'infinity'", `alter role ${AUDITOR} valid until 'infinity'`],
  ["connection limit 0", `alter role ${AUDITOR} connection limit 0`],
  ["noinherit", `alter role ${AUDITOR} noinherit`],
] as const) {
  await session((client) => client.query(change));
  say(`${what}: ${await attributes()}`);
  say(`  auditor → ${await bench("auditor")}; then ${await attributes()}`);
  await session((client) => client.query(`alter role ${AUDITOR} valid until 'infinity' connection limit -1 inherit`));
}
const nullTried = await session((client) => client.query(`alter role ${AUDITOR} valid until null`).then(() => "allowed", (refusal: { code?: string; message?: string }) => `${refusal.code} ${refusal.message}`));
say(`alter role … valid until null: ${nullTried}`);
say(`after valid until 'infinity': ${await attributes()}`);

say("== 3. relations outside os, os_clock, os_chain that carry row security — all, and those a login with no grant may read");
await session((client) => client.query("create role aud_probe_bare login"));
const SECURED = `select pg_catalog.format('%I.%I', n.nspname, c.relname) as relation, c.relkind::text as kind, c.relforcerowsecurity as forced,
       pg_catalog.has_schema_privilege('aud_probe_bare', n.oid, 'USAGE') as usage,
       pg_catalog.has_table_privilege('aud_probe_bare', c.oid, 'SELECT') or pg_catalog.has_any_column_privilege('aud_probe_bare', c.oid, 'SELECT') as selects
  from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
 where c.relrowsecurity and n.nspname <> all (array['os', 'os_clock', 'os_chain']) order by 1`;
for (const row of await rows(SECURED)) say(`  ${JSON.stringify(row)}`);
say(`  readable by the bare login: ${JSON.stringify((await rows(SECURED)).filter((row) => row["usage"] === true && row["selects"] === true).map((row) => row["relation"]))}`);
await session((client) => client.query("drop role aud_probe_bare"));

say("== 4. a relation of os owned by another role than os_owner: does the call of today grant it?");
say(`superuser makes os.aud_probe_other: exit ${(await asTheSuperuser("create table os.aud_probe_other (n integer)")).code}`);
say(`its owner: ${JSON.stringify(await rows("select relowner::regrole::text as owner from pg_catalog.pg_class where oid = 'os.aud_probe_other'::regclass"))}`);
say(`auditor → ${await bench("auditor")}`);
say(`auditor holds SELECT on it: ${JSON.stringify(await rows("select pg_catalog.has_table_privilege($1, 'os.aud_probe_other', 'SELECT') as selects", [AUDITOR]))}`);
say(`its ACL: ${JSON.stringify(await rows("select relacl::text as acl from pg_catalog.pg_class where oid = 'os.aud_probe_other'::regclass"))}`);
say(`superuser drops it: exit ${(await asTheSuperuser("drop table os.aud_probe_other")).code}`);

say("== 5. pg_stat_activity: a session waiting on a lock the probe holds, asked from a session of its own");
const WAITING = "select application_name, backend_type, usename::text as usename, wait_event_type, wait_event from pg_catalog.pg_stat_activity where wait_event_type = 'Lock' and pid <> pg_catalog.pg_backend_pid()";
async function heldWhile(hold: string[], started: () => Promise<Ran>, label: string): Promise<void> {
  const holder = new Client({ connectionString: ADDRESS, connectionTimeoutMillis: 10_000 });
  holder.on("error", () => undefined);
  await holder.connect();
  await holder.query("begin");
  for (const statement of hold) await holder.query(statement);
  const running = started();
  const asked = performance.now();
  let seen: Record<string, unknown>[] = [];
  while (seen.length === 0 && performance.now() - asked < 20_000) {
    seen = await rows(WAITING);
    if (seen.length === 0) await new Promise((resolve) => setTimeout(resolve, 25));
  }
  say(`  ${label}: seen waiting after ${Math.round(performance.now() - asked)} ms: ${JSON.stringify(seen)}`);
  await holder.query("rollback");
  await holder.end();
  const ran = await running;
  say(`  ${label}: then ${lastLine(ran)} (exit ${ran.code})`);
}
await heldWhile(["alter role os_reader connection limit -1"], () => run(process.execPath, ["foundation/bench/src/cli.ts", "logins"], 60_000), "logins, os_reader's row held");
await heldWhile(["lock table os_chain.ledger in access exclusive mode"], () => run(process.execPath, ["foundation/chain/src/cli.ts", "up", "--wait", "30"], 60_000), "chain up, the ledger held");
say("== done");
