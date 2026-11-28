// The cluster's other databases, as a login of the new side finds them (piece 7's SPEC §9.4b): the separation text
// reads the connected database alone, so what a login holds in another is asked there, on a session of its own, to
// the bench's own address and to no other. Everything here only reads.
import type { Client } from "pg";
import { expect } from "vitest";
import { TargetRefused, decide, loginConnectionString, readIdentity, readInstances, type FoundationLogin } from "@dxb-foundation/bench";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { asLogin, howRefused } from "../../roles/fixtures/tcp-logins.ts";
import { rolledBack } from "./attempts-forms.ts";

/** The login's own address on the bench, with another database of the same cluster in the place of the bench's own. */
function addressIn(database: string, role: FoundationLogin): string {
  const address = new URL(loginConnectionString(role));
  address.pathname = `/${database}`;
  return address.href;
}

/**
 * The bench's guard, asked of the cluster alone. `assertFoundationTarget` answers `not-listed` in another database —
 * the list names the instance's own, by its oid and its name — so the guard's own decision is asked with this
 * session's identity listed when, and only when, its cluster is a listed instance's: a refused cluster is still
 * refused by its name, and a cluster no `fresh` made is still `not-listed`.
 */
async function assertTheBenchsCluster(session: Client): Promise<void> {
  const identity = await readIdentity(session);
  const decision = decide(identity, readInstances().some((made) => made.sysid === identity.sysid) ? [identity] : []);
  if (!decision.allowed) throw new TargetRefused(decision.reason, identity);
}

// What the cluster itself keeps in every database, and the sessions' temporary schemas, are no part of what a database holds.
const NOT_THE_SYSTEMS = "n.nspname not in ('pg_catalog', 'information_schema') and n.nspname !~ '^pg_(toast|temp_|toast_temp_)'";

// Every schema, with what the session's role may do in it.
const SCHEMAS = `
select n.nspname::text || ' usage=' || pg_catalog.has_schema_privilege(n.oid, 'USAGE')::text || ' create=' || pg_catalog.has_schema_privilege(n.oid, 'CREATE')::text
  from pg_catalog.pg_namespace n
 where ${NOT_THE_SYSTEMS}
 order by 1`;

// Every relation, sequence and function the session's role holds any privilege on, whatever its schema lets it use.
const HELD = `
select 'relation ' || pg_catalog.format('%I.%I', n.nspname, c.relname)
  from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
 where ${NOT_THE_SYSTEMS} and c.relkind in ('r', 'p', 'v', 'm', 'f', 'S')
   and case when c.relkind = 'S' then pg_catalog.has_sequence_privilege(c.oid, 'USAGE, SELECT, UPDATE')
            else pg_catalog.has_table_privilege(c.oid, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN')
              or pg_catalog.has_any_column_privilege(c.oid, 'SELECT, INSERT, UPDATE, REFERENCES') end
union all
select 'function ' || pg_catalog.format('%I.%I(%s)', n.nspname, p.proname, pg_catalog.oidvectortypes(p.proargtypes))
  from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
 where ${NOT_THE_SYSTEMS} and pg_catalog.has_function_privilege(p.oid, 'EXECUTE')
 order by 1`;

/** What a login finds in a database: each schema as `<name> usage=<true|false> create=<true|false>`, and each object it holds a privilege on. */
export type Found = { schemas: string[]; held: string[] };

/**
 * What `role` finds in `database`, asked on a session of its own there — after the guard on that session, and after
 * it is seen to be that role in that database — in a read-only transaction.
 */
export const foundIn = (database: string, role: FoundationLogin): Promise<Found> =>
  asLogin(addressIn(database, role), async (login) => {
    await assertTheBenchsCluster(login);
    expect(await valueOf(login, "select current_user::text || ' in ' || pg_catalog.current_database()::text")).toBe(`${role} in ${database}`);
    return rolledBack(login, async () => ({ schemas: await columnOf(login, SCHEMAS), held: await columnOf(login, HELD) }), "begin transaction read only");
  });

/** How `role` is refused `database`, as `howRefused` says it — `came in` when it is not. */
export const howRefusedIn = (database: string, role: FoundationLogin): Promise<string> => howRefused(addressIn(database, role));
