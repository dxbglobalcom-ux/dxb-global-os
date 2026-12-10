// 13fix hand L — the second measurement for SPEC §9.2 (2026-12-08): a relation of os owned by another role on which the
// owner of os holds SELECT without its grant option — what the call of today answers; who owns the database
// `postgres` and whether the installer may take CONNECT from PUBLIC; and whether a login event trigger of the
// platform's superuser turns the auditor's own login away while the call's work stands. Started by
// 13fix-L-measure-2.sh, which makes the instance, applies the chain and removes the instance on every path. It speaks
// as the bench's installer and, through `docker exec`, as its superuser; it reads no file of passwords.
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
async function asTheInstaller(sql: string, values: unknown[] = []): Promise<string> {
  const client = new Client({ connectionString: ADDRESS, connectionTimeoutMillis: 10_000 });
  client.on("error", () => undefined);
  await client.connect();
  try {
    return JSON.stringify((await client.query(sql, values)).rows);
  } catch (refusal) {
    return `refused ${(refusal as { code?: string }).code} ${(refusal as Error).message}`;
  } finally {
    await client.end().catch(() => undefined);
  }
}
const asTheSuperuser = async (sql: string): Promise<string> => {
  const ran = await run("docker", ["exec", "supabase_db_DxB_Foundation", "psql", "-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", "-U", "supabase_admin", "-d", "postgres", "-c", sql], 30_000);
  return ran.code === 0 ? `ok ${ran.stdout.trim()}` : `refused ${ran.stderr.trim().split("\n").at(-1)}`;
};
const auditorCall = async (): Promise<string> => {
  const ran = await run(process.execPath, ["foundation/bench/src/cli.ts", "auditor"], 120_000);
  const said = ran.stderr.split("\n").filter((line) => line.startsWith("[bench]") && !/ …$| — [\d.]+ s$/.test(line)).join(" | ");
  return `${lastLine(ran)} (exit ${ran.code})${said === "" ? "" : ` stderr: ${said}`}`;
};

say(`auditor → ${await auditorCall()}`);

say("== 1. a relation of os owned by supabase_admin, SELECT on it granted to os_owner without the grant option");
say(`  made: ${await asTheSuperuser("create table os.aud_owned_elsewhere (n integer); grant select on os.aud_owned_elsewhere to os_owner")}`);
say(`  auditor → ${await auditorCall()}`);
say(`  auditor holds SELECT on it: ${await asTheInstaller("select pg_catalog.has_table_privilege($1, 'os.aud_owned_elsewhere', 'SELECT') as selects, relacl::text as acl from pg_catalog.pg_class where oid = 'os.aud_owned_elsewhere'::regclass", [AUDITOR])}`);
say(`  dropped: ${await asTheSuperuser("drop table os.aud_owned_elsewhere")}`);

say("== 2. the database postgres: its owner and ACL; may the installer take CONNECT from PUBLIC");
say(`  ${await asTheInstaller("select datdba::regrole::text as owner, datacl::text as acl from pg_catalog.pg_database where datname = 'postgres'")}`);
say(`  explicit CONNECT holders: ${await asTheInstaller("select string_agg(r.rolname::text, ',' order by r.rolname) as holders from pg_catalog.pg_database d cross join lateral pg_catalog.aclexplode(d.datacl) a join pg_catalog.pg_roles r on r.oid = a.grantee where d.datname = 'postgres' and a.privilege_type = 'CONNECT'")}`);

say("== 3. a login event trigger of the superuser's that turns the auditor alone away");
say(`  made: ${await asTheSuperuser(`create function public.aud_turned_away() returns event_trigger language plpgsql as $f$ begin if session_user = '${AUDITOR}' then raise exception 'the auditor is turned away'; end if; end $f$; create event trigger aud_turned_away on login execute function public.aud_turned_away()`)}`);
say(`  the installer comes in: ${await asTheInstaller("select current_user::text as who")}`);
say(`  auditor → ${await auditorCall()}`);
say(`  dropped: ${await asTheSuperuser("drop event trigger aud_turned_away; drop function public.aud_turned_away()")}`);
say(`  auditor → ${await auditorCall()}`);
say("== done");
