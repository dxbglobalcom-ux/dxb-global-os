// What the cases of piece 9's SPEC §5 T1 share: the trial door, the calls as a statement says them, a session of the
// installer's set to a role, and the rows of realtime.messages as the installer reads them. No login of the new side
// reads that table, so what a call left is always judged from the installer's session.
import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { inTheOwnersSession, theOwnerSays } from "../../liveness/fixtures/the-table.ts";
import { whoIs } from "../../separation/fixtures/attempts-forms.ts";

/** The bridge and the trial door, as a statement names them. */
export const BRIDGE = "os_broadcast.send";
export const DOOR = "os.trial_send";

/** Both by their whole signature, as the catalogue spells one. */
export const THE_BRIDGE = "os_broadcast.send(text,text,jsonb)";
const THE_DOOR = "os.trial_send(text,text,jsonb)";

// The trial door (SPEC §4.3): made the way a door of os is made — by the installer after `set role os_owner`, definer,
// empty search path, every name with its schema — and handing the bridge what it is given. PL/pgSQL looks up no name
// before the call: the door is made also where the bridge does not stand, and a call of it then says so.
const THE_DOOR_MADE = [
  `create function os.trial_send(topic text, event text, payload jsonb) returns void
     language plpgsql security definer set search_path = ''
   as $door$ begin perform os_broadcast.send(topic, event, payload); end $door$`,
  `revoke all on function ${THE_DOOR} from public`,
  `grant execute on function ${THE_DOOR} to os_engine`,
];

/** The door made, in one transaction of the owner's: PUBLIC never holds it. */
export const makeTheDoor = (): Promise<void> =>
  inTheOwnersSession(async (owner) => {
    await owner.query("begin");
    for (const statement of THE_DOOR_MADE) await owner.query(statement);
    await owner.query("commit");
  });

/** The door removed, where it stands: a function of os that no file of the chain makes is an orphan to the chain. */
export const removeTheDoor = (): Promise<void> => theOwnerSays(`drop function if exists ${THE_DOOR}`);

/** An ACL column spelled out, each entry `<grantee> <privilege> by <grantor>`, PUBLIC by its name; one never written is `default`. */
const spelled = (acl: string): string => `
  case when ${acl} is null then 'default' else coalesce((select pg_catalog.string_agg(entry.said, ', ' order by entry.said collate "C") from (
    select case when a.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::text end || ' ' || a.privilege_type
           || case when a.is_grantable then ' with grant option' else '' end || ' by ' || pg_catalog.pg_get_userbyid(a.grantor)::text as said
      from pg_catalog.aclexplode(${acl}) a) entry), 'nobody') end`;

const THE_FUNCTIONS_OF = `
select f.said from (
  select p.oid::pg_catalog.regprocedure::text || ' (' || pg_catalog.pg_get_function_arguments(p.oid) || ') owner ' || pg_catalog.pg_get_userbyid(p.proowner)::text
         || ' definer=' || p.prosecdef::text || ' settings=' || coalesce(pg_catalog.array_to_string(p.proconfig, ' | '), 'none') || ' acl: ' || ${spelled("p.proacl")} as said
    from pg_catalog.pg_proc p where p.pronamespace = pg_catalog.to_regnamespace($1)) f
 order by f.said collate "C"`;

/** Every function of a schema, each by its signature and argument names, its owner, whether it is a definer, its settings and its ACL. */
export const functionsOf = (client: Client, schema: string): Promise<string[]> => columnOf(client, THE_FUNCTIONS_OF, [schema]);

/** The trial door as the catalogue holds it, or nothing where it does not stand. */
export const theDoorAsMade = async (): Promise<string[]> => (await onTheInstance((installer) => functionsOf(installer, "os"))).filter((line) => line.startsWith(`${THE_DOOR} `));

const THE_BRIDGES_SCHEMA = `
select n.nspname::text || ' owner ' || pg_catalog.pg_get_userbyid(n.nspowner)::text || ' acl: ' || ${spelled("n.nspacl")}
  from pg_catalog.pg_namespace n where n.nspname = 'os_broadcast'`;

/** The bridge's schema by its owner and its ACL, or nothing where it does not stand. */
export const theBridgesSchema = (client: Client): Promise<string[]> => columnOf(client, THE_BRIDGES_SCHEMA);

/** A text as a statement says it; none at all is `null`. */
const literal = (text: string | null): string => (text === null ? "null" : `'${text.replaceAll("'", "''")}'`);

/** One call of the bridge or of the door, as a statement: a NULL is said `null`, the payload is json in a text. */
export const sending = (through: typeof BRIDGE | typeof DOOR, topic: string | null, event: string | null, payload: string | null): string =>
  `select ${through}(${literal(topic)}, ${literal(event)}, ${literal(payload)}::jsonb)`;

/** The same three given to the platform's own sender, as a private message. */
export const sendingByThePlatform = (topic: string, event: string, payload: string): string =>
  `select realtime.send(${literal(payload)}::jsonb, ${literal(event)}, ${literal(topic)}, true)`;

/** The session set to `role`, seen to be so before anything is asked of it. */
export async function become(installer: Client, role: string): Promise<void> {
  await installer.query(`set role ${role}`);
  expect(await whoIs(installer)).toBe(`${role} ${INSTALLER}`);
}

/** `work` on a session of the installer's that has become `role`. */
export const asTheRole = <T>(role: string, work: (client: Client) => Promise<T>): Promise<T> =>
  onTheInstance(async (installer) => {
    await become(installer, role);
    return work(installer);
  });

/** A row of realtime.messages whole: every column the table has, as the server spells it in json. */
export type Message = { id: string; topic: string; payload: unknown; [column: string]: unknown };

const EVERY_ROW = "select pg_catalog.to_jsonb(m) as row from realtime.messages m order by m.inserted_at, m.id";

/** Every row of realtime.messages as this session reads it, uncommitted rows of its own transaction among them. */
export const messagesOn = async (client: Client): Promise<Message[]> => (await client.query<{ row: Message }>(EVERY_ROW)).rows.map(({ row }) => row);

/** Every row, read by the installer on a session of its own: equal in two readings means nothing was written between them. */
export const theMessages = (): Promise<Message[]> => onTheInstance(messagesOn);

/** The rows `after` holds and `before` does not: what was written between two readings. */
export const writtenBetween = (before: readonly Message[], after: readonly Message[]): Message[] =>
  after.filter((row) => !before.some((earlier) => earlier.id === row.id));

/** What `act` wrote: the rows the installer reads after it and did not read before it. */
export async function writtenBy(act: () => Promise<unknown>): Promise<Message[]> {
  const before = await theMessages();
  await act();
  return writtenBetween(before, await theMessages());
}

/** What is tried, the statement, and the answer the contract gives it. */
export type Attempt = readonly [what: string, statement: string, answer: string];

/** Each answer beside what was tried, against the answer written for it: a list that fails names the attempt. */
export function expectAnsweredAsWritten(attempts: readonly Attempt[], answers: readonly string[]): void {
  expect(attempts.map(([what], at) => `${what}: ${answers[at]}`)).toEqual(attempts.map(([what, , answer]) => `${what}: ${answer}`));
}

/** The server's refusal of a row no policy lets its writer insert, word for word. */
export const REFUSED_BY_ROW_SECURITY = '42501 new row violates row-level security policy for table "messages"';

const A_UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/**
 * A private broadcast as SPEC §4.2 says a row is written — `private` true, `extension` broadcast, no binary payload, an
 * id and two times of the table's own — with the payload the case says it must hold.
 */
export const aPrivateBroadcast = (topic: string, event: string, payload: unknown): unknown => ({
  id: expect.stringMatching(A_UUID),
  topic,
  event,
  payload,
  private: true,
  extension: "broadcast",
  binary_payload: null,
  inserted_at: expect.any(String),
  updated_at: expect.any(String),
});
