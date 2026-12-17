// Piece 26b §5. Compare the chain's own readings. Where a digest covers a value
// allocated at installation, read the same object with that field typed below.
// SQL returns digests, counts and truth values only, even on a failed check.
import { execFile } from "node:child_process";
import { expect } from "vitest";
import { connectionString } from "@dxb-foundation/bench";
import { inLinesOf, inventoryOf, rowsOf, snapshotOf } from "@dxb-foundation/chain";
import { LOOK_MS } from "../roles/fixtures/the-run.ts";

// A full container id from the standing record, checked against both server
// identities before the first question. Never target a mutable container name.
export function sql(id: string, statement: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const args = ["exec", id, "psql", "-XAtq", "-v", "ON_ERROR_STOP=1", "-U", "supabase_admin", "-d", "postgres", "-c", statement];
    execFile("docker", args, { timeout: LOOK_MS }, (error, stdout) => {
      if (error) reject(new Error("the database container refused the equivalence probe"));
      else resolve(stdout.trim());
    });
  });
}

// Preserve row multiplicity and every remaining field, including future ones.
// No raw settings, verifier, platform key or account leaves the database.
async function reading(id: string, name: string, query: string): Promise<string> {
  const digest = await sql(id, `
    select encode(sha256(convert_to(coalesce(jsonb_agg(q order by to_jsonb(q))::text, '[]'), 'UTF8')), 'hex')
    from (${query}) q`);
  if (!/^[0-9a-f]{64}$/.test(digest)) throw new Error(`no digest of ${name}`);
  return digest;
}

const access = {
  memberships: "select * from pg_auth_members",
  defaults: "select * from pg_db_role_setting",
  settings: "select name, setting, source, pending_restart from pg_settings",
  autoConf: "select pg_read_file('postgresql.auto.conf')",
  databases: "select datname, datallowconn, datconnlimit, datacl::text from pg_database",
  schemas: "select nspname, nspowner, nspacl::text from pg_namespace",
  extensions: "select extname, extversion, extnamespace from pg_extension",
};

// The three migration histories record when this stack installed each version.
// Realtime also assigns local UUIDs. The tenant's external key, the extension's
// reference to it, their entire configurations and every version stay exact.
const histories = ["_realtime.schema_migrations", "realtime.schema_migrations", "supabase_functions.migrations"];
const generated = ["_realtime.tenants", "_realtime.extensions"];
async function platform(id: string, result: Map<string, string>): Promise<void> {
  for (const table of [...histories, ...generated]) {
    const localId = generated.includes(table);
    const valid = `inserted_at is not null and isfinite(inserted_at)${localId
      ? " and id is not null and pg_typeof(id) = 'uuid'::regtype and updated_at is not null and isfinite(updated_at) and updated_at >= inserted_at"
      : ""}`;
    expect(await sql(id, `select bool_and(${valid}) from ${table}`), table).toBe("t");
    const fields = localId ? "- 'id' - 'updated_at'" : "";
    result.set(table, await reading(id, table, `select to_jsonb(t) - 'inserted_at' ${fields} as stable from ${table} t`));
  }
}

async function roles(id: string): Promise<string> {
  // A new salt and keys for each password. Keep password presence, algorithm
  // and work factor, and check the four real logins over TCP after installation.
  const valid = await sql(id, `select bool_and(rolpassword is null or rolpassword ~
    '^SCRAM-SHA-256[$]4096:[A-Za-z0-9+/]{22}==[$][A-Za-z0-9+/]{43}=:[A-Za-z0-9+/]{43}=$') from pg_authid`);
  expect(valid, "each stored password is a complete SCRAM verifier").toBe("t");
  return reading(id, "roles", "select to_jsonb(r) - 'rolpassword', rolpassword is not null as password_set from pg_authid r");
}

async function signingColumn(id: string): Promise<string> {
  // Schema 0020 adds an xid8 default. The stored missing value is the
  // transaction of that ALTER TABLE, allocated independently on each server.
  const column = "from pg_attribute a where attrelid = 'os.books'::regclass and attname = 'signed_in'";
  const valid = await sql(id, `select atttypid = 'xid8'::regtype and atthasmissing
    and attmissingval::text = '{' || xmin::text || '}' ${column}`);
  expect(valid, "the install transaction backfills books.signed_in").toBe("t");
  return reading(id, "books.signed_in", `select to_jsonb(a) - 'attmissingval' ${column}`);
}

export async function state(id: string, installed: boolean): Promise<Map<string, string>> {
  const target = { connectionString: connectionString() };
  const inventory = await inventoryOf(target);
  expect(inLinesOf(inventory) > 0).toBe(installed);
  const result = new Map<string, string>();
  for (const [name, query] of Object.entries(access)) result.set(name, await reading(id, name, query));
  result.set("roles", await roles(id));
  await platform(id, result);
  if (installed) {
    result.set("books.signed_in", await signingColumn(id));
    result.set("snapshot", await snapshotOf(target));
    result.set("rows", await rowsOf(target));
  }

  // Substitute only the digests re-read above. Keep the mark, object name,
  // count, every ACL and every other digest. Re-sort because the digest is
  // part of the original ordering. Never use a set for this comparison.
  const lines = inventory.split("\n").map(line => {
    const row = /^(row (?:in|out) (?:pg_authid|pg_attribute)|held out rows) [0-9a-f]{64} (.+)$/.exec(line);
    if (!row) return line;
    const [, prefix, key] = row;
    if (prefix.endsWith(" pg_authid") && key.startsWith("role ")) return `${prefix} roles ${key}`;
    if (installed && prefix === "row in pg_attribute" && key === "table column os.books.signed_in") return `${prefix} books.signed_in ${key}`;
    if (prefix === "held out rows" && (histories.includes(key) || generated.includes(key))) return `${prefix} platform ${key}`;
    return line;
  });
  result.set("inventory", lines.sort().join("\n"));
  return result;
}

export function sameState(cold: Map<string, string>, copy: Map<string, string>): void {
  expect([...copy.keys()]).toEqual([...cold.keys()]);
  for (const [name, expected] of cold) expect(copy.get(name) === expected, `matches cold: ${name}`).toBe(true);
}

export async function plant(id: string): Promise<void> {
  for (const statement of [
    "create table public.warm_leftover (x int)",
    "insert into public.warm_leftover values (1)",
    "create role warm_leftover_role",
    "alter system set work_mem = '7MB'",
    "select pg_reload_conf()",
    "alter database postgres set statement_timeout = '77s'",
    "alter role authenticator set lock_timeout = '9s'",
    "insert into auth.schema_migrations (version) values ('warm_leftover')",
  ]) await sql(id, statement);
}

export async function checkPlants(id: string, present: boolean): Promise<void> {
  const seen = await sql(id, `select
    to_regclass('public.warm_leftover') is not null,
    to_regrole('warm_leftover_role') is not null,
    pg_read_file('postgresql.auto.conf') like '%work_mem%',
    exists (select from pg_db_role_setting where setdatabase = (select oid from pg_database where datname = 'postgres')
      and setrole = 0 and 'statement_timeout=77s' = any(setconfig)),
    exists (select from pg_db_role_setting where setdatabase = 0 and setrole = 'authenticator'::regrole and 'lock_timeout=9s' = any(setconfig)),
    exists (select from auth.schema_migrations where version = 'warm_leftover'),
    current_setting('work_mem') = '7MB'`);
  expect(seen === (present ? "t|t|t|t|t|t|t" : "f|f|f|f|f|f|f"), "table, role, server file, database, role setting, platform row, live server setting").toBe(true);
  if (present) expect(await sql(id, "select count(*) = 1 and min(x) = 1 from public.warm_leftover")).toBe("t");
}
