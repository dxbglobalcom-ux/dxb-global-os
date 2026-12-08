// SPEC §7.4 item 5: outside the three schemas the auditor holds what PUBLIC holds and no more — piece 7's sweep
// (separation's C.2: every relation, sequence and function outside, every operation, held against the catalogue) run
// for the auditor with the same expectations, on its own session made through the one rule; what PUBLIC gives every
// login, read on the databases of the cluster; and the writes of a kind PUBLIC leaves open, tried. The separation's
// own pieces are used as they stand; only the session is the auditor's — its `sweptAs` knows the four logins alone.
import { Client } from "pg";
import { expect } from "vitest";
import { TargetRefused, closedToTheEnvironment, decide, readIdentity, readInstances } from "@dxb-foundation/bench";
import { connectSayingWhereItStopped } from "../../bench/fixtures/where-a-connect-stopped.ts";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { howRefused } from "../../roles/fixtures/tcp-logins.ts";
import { asTheInstaller } from "../../snapshot/fixtures/changes.ts";
import { type Attempt, type Predicted, attempted, cataloguedFor, objectsPredicted, sentAndUntried, said } from "../../separation/fixtures/attempts-catalogue.ts";
import { OUTSIDE } from "../../separation/fixtures/attempts-classes.ts";
import { EVERYTHING_GRANTED, FIXTURE_SCHEMA, makeTheFixture, removeTheFixture } from "../../separation/fixtures/attempts-fixtures.ts";
import { answerTo, rolledBack, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { formsOnTheFixture } from "../../separation/fixtures/attempts-sweep.ts";
import { THE_TESTS_NAME, asTheAuditor, theAuditorsAddress } from "./the-auditor.ts";
import { AUDITOR, type Open } from "./the-lists.ts";
import { asTheThrowaway, type Throwaway } from "./throwaway-logins.ts";

/** What the fixture's grants give the four, given the auditor too: every form is first seen to succeed on it (§6.C (ii)). */
const GIVEN_THE_AUDITOR = [
  `grant usage on schema ${FIXTURE_SCHEMA} to ${AUDITOR}`,
  `grant select, insert, update, delete, truncate on ${FIXTURE_SCHEMA}.sep_rows, ${FIXTURE_SCHEMA}.sep_total to ${AUDITOR}`,
  `grant select, usage, update on sequence ${FIXTURE_SCHEMA}.sep_numbers, ${FIXTURE_SCHEMA}.sep_rows_id_seq to ${AUDITOR}`,
  `grant execute on function ${FIXTURE_SCHEMA}.sep_echo(integer, text) to ${AUDITOR}`,
];

/** The separation's fixture made and granted to the auditor beside the four, for the length of `work`; removed, and seen gone, however it ends. */
export async function withTheSeparationsFixture<T>(work: () => Promise<T>): Promise<T> {
  await makeTheFixture();
  try {
    await asTheInstaller(...GIVEN_THE_AUDITOR);
    return await work();
  } finally {
    await removeTheFixture();
    expect(await onTheInstance((installer) => valueOf(installer, "select count(*)::int from pg_catalog.pg_namespace where nspname = $1", [FIXTURE_SCHEMA]))).toBe(0);
  }
}

export type Swept = { counted: string[]; met: string[]; attempts: Attempt[]; untried: Predicted[] };

/**
 * `work` on the auditor's session inside a transaction rolled back, once every statement form was seen to succeed on
 * the fixture granted to it — the auditor seen to be itself before and after (separation's `afterEveryFormSucceeded`,
 * on the auditor's session).
 */
const afterEveryFormSucceeded = <T>(work: (client: Client) => Promise<T>): Promise<T> =>
  asTheAuditor(async (client) => {
    const done = await rolledBack(client, async () => {
      expect((await formsOnTheFixture(client, AUDITOR)).map(said), "the auditor: every form on the fixture, before the attempts").toEqual(EVERYTHING_GRANTED.answers);
      return work(client);
    });
    expect(await whoIs(client)).toBe(`${AUDITOR} ${AUDITOR}`);
    return done;
  });

/** The sweep as the auditor: the predictions read now, as the installer, for the auditor; every statement a sweep sends, sent. */
export async function sweptAsTheAuditor(): Promise<Swept> {
  const { predicted, counted } = await cataloguedFor(AUDITOR, OUTSIDE);
  const { sent, untried } = sentAndUntried(predicted);
  const attempts = await afterEveryFormSucceeded((client) => attempted(client, sent));
  return { counted, met: objectsPredicted(predicted), attempts, untried };
}

/** Each statement's answer as the auditor, as a denial counts (§6.C), on the sweep's kind of session. */
export const answeredAsTheAuditor = (statements: readonly string[]): Promise<string[]> =>
  afterEveryFormSucceeded(async (client) => {
    const answers: string[] = [];
    for (const statement of statements) answers.push(await answerTo(client, statement));
    return answers;
  });

/** What a role holds on each database of the cluster: `<database> <privilege>`. */
export const heldOnTheDatabases = (role: string): Promise<string[]> =>
  onTheInstance((installer) =>
    columnOf(
      installer,
      `select said from (select d.datname::text || ' ' || w.privilege as said from pg_catalog.pg_database d cross join unnest(array['CONNECT', 'TEMPORARY', 'CREATE']) as w(privilege)
         where pg_catalog.has_database_privilege($1::name, d.oid, w.privilege)) s order by said collate "C"`,
      [role],
    ),
  );

// ——— The cluster's other databases, as separation's attempts-other-databases.ts asks them of the four ———

const NOT_THE_SYSTEMS = "n.nspname not in ('pg_catalog', 'information_schema') and n.nspname !~ '^pg_(toast|temp_|toast_temp_)'";
const SCHEMAS_THERE = `select n.nspname::text || ' usage=' || pg_catalog.has_schema_privilege(n.oid, 'USAGE')::text || ' create=' || pg_catalog.has_schema_privilege(n.oid, 'CREATE')::text
  from pg_catalog.pg_namespace n where ${NOT_THE_SYSTEMS} order by 1`;
const HELD_THERE = `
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

/** The auditor's own address, with another database of the same cluster in the place of the bench's own. Never printed. */
function theAuditorsAddressIn(database: string): string {
  const address = new URL(theAuditorsAddress());
  address.pathname = `/${database}`;
  return address.href;
}

/** The bench's guard asked of the cluster alone, as the separation asks it in another database: the list names the instance's own database. */
async function assertTheBenchsCluster(session: Client): Promise<void> {
  const identity = await readIdentity(session);
  const decision = decide(identity, readInstances().some((made) => made.sysid === identity.sysid) ? [identity] : []);
  if (!decision.allowed) throw new TargetRefused(decision.reason, identity);
}

/** What the auditor finds in `database`: each schema as `<name> usage=… create=…`, and each object it holds a privilege on — on a session of its own there, made through the one rule. */
export async function foundByTheAuditorIn(database: string): Promise<{ schemas: string[]; held: string[] }> {
  const client = new Client(closedToTheEnvironment({ connectionString: theAuditorsAddressIn(database), connectionTimeoutMillis: 10_000, applicationName: THE_TESTS_NAME }));
  client.on("error", () => undefined);
  try {
    await connectSayingWhereItStopped(client);
    await assertTheBenchsCluster(client);
    expect(await valueOf(client, "select current_user::text || ' in ' || pg_catalog.current_database()::text")).toBe(`${AUDITOR} in ${database}`);
    return await rolledBack(client, async () => ({ schemas: await columnOf(client, SCHEMAS_THERE), held: await columnOf(client, HELD_THERE) }), "begin transaction read only");
  } finally {
    await client.end().catch(() => undefined);
  }
}

/** How the auditor is refused `database`, as `howRefused` says it — `came in` when it is not. */
export const howTheAuditorIsRefusedIn = (database: string): Promise<string> => howRefused(theAuditorsAddressIn(database));

// ——— What PUBLIC leaves open: each statement tried, in a savepoint of a transaction rolled back ———

/** Each of `opens` said by the session, `<what>: <answer>` — in one transaction rolled back, a savepoint each. */
async function triedOn(client: Client, self: string, opens: readonly Open[]): Promise<string[]> {
  return rolledBack(client, async () => {
    const answers: string[] = [];
    for (const open of opens) answers.push(`${open.what}: ${await answerTo(client, open.statement(self))}`);
    return answers;
  });
}

/** The list tried by the throwaway login with no grant at all — the seen-first: what PUBLIC leaves open is PUBLIC's. */
export const triedByTheThrowaway = (login: Throwaway, opens: readonly Open[]): Promise<string[]> => asTheThrowaway(login, (client) => triedOn(client, login.name, opens));

/** The list tried by the auditor, on its own session. */
export const triedByTheAuditor = (opens: readonly Open[]): Promise<string[]> => asTheAuditor((client) => triedOn(client, AUDITOR, opens));
