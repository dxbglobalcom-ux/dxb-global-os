// What the cases of piece 9's SPEC §5 T1, read through §9, share: the trial doors, the calls as a statement says them,
// a session of the installer's set to a role, and the rows of realtime.messages as the installer reads them. No login
// of the new side reads that table, so what a call left is always judged from the installer's session.
import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { inTheOwnersSession, theOwnerSays } from "../../liveness/fixtures/the-table.ts";
import { ALLOWED, answerOnItsOwn, whoIs } from "../../separation/fixtures/attempts-forms.ts";

/** The door of doors, the view it writes through, and the two trial doors, as a statement names them. */
export const BROADCAST = "os.broadcast";
export const VIEW = "os.realtime_messages";
export const DOOR = "os.trial_send";
export const DOOR_OF_THE_OLD_FORM = "os.trial_send_of_the_old_form";

/** The door of doors by its whole signature, as the catalogue spells one. */
export const THE_BROADCAST = "os.broadcast(text,text,jsonb)";

// A sender's three arguments, every type with its schema: a type in a signature is fixed when the door is made (§9).
const A_SENDERS_ARGUMENTS = "topic pg_catalog.text, event pg_catalog.text, payload pg_catalog.jsonb";
const A_SENDERS_TYPES = "pg_catalog.text, pg_catalog.text, pg_catalog.jsonb";

/** A trial door of `name`: a definer of os_owner's with this setting and body, EXECUTE taken from PUBLIC and given to os_engine. */
const aTrialDoor = (name: string, settingAndBody: string): string[] => [
  `create function ${name}(${A_SENDERS_ARGUMENTS}) returns void language plpgsql security definer ${settingAndBody}`,
  `revoke all on function ${name}(${A_SENDERS_TYPES}) from public`,
  `grant execute on function ${name}(${A_SENDERS_TYPES}) to os_engine`,
];

// The trial door (SPEC §4.3), made the way every door of os is now made (§9's rule) — by the installer after `set role
// os_owner`, a definer, `search_path = pg_catalog, pg_temp`, every relation and every type named with its schema — and
// handing os.broadcast what it is given. PL/pgSQL looks up no name before the call: the door is made also where
// os.broadcast does not stand, and a call of it then says so.
const THE_DOOR_MADE = aTrialDoor(DOOR, "set search_path = pg_catalog, pg_temp as $door$ begin perform os.broadcast(topic, event, payload); end $door$");

// The control of T1.8: the same door in the OLD house form — an empty search_path, and variables declared with the
// bare types uuid, text and jsonb, which the server then looks for in the caller's temporary schema first (A1).
const THE_DOOR_OF_THE_OLD_FORM_MADE = aTrialDoor(
  DOOR_OF_THE_OLD_FORM,
  "set search_path = '' as $door$ declare made_id uuid := pg_catalog.gen_random_uuid(); its_topic text := topic; its_payload jsonb := payload; begin perform os.broadcast(its_topic, event, its_payload); end $door$",
);

/** The statements in one transaction of the owner's: PUBLIC never holds what they make. */
const madeByTheOwner = (statements: readonly string[]): Promise<void> =>
  inTheOwnersSession(async (owner) => {
    await owner.query("begin");
    for (const statement of statements) await owner.query(statement);
    await owner.query("commit");
  });

export const makeTheDoor = (): Promise<void> => madeByTheOwner(THE_DOOR_MADE);
export const makeTheDoorOfTheOldForm = (): Promise<void> => madeByTheOwner(THE_DOOR_OF_THE_OLD_FORM_MADE);

/** A trial door removed, where it stands: a function of os that no file of the chain makes is an orphan to the chain. */
const removed = (door: string): Promise<void> => theOwnerSays(`drop function if exists ${door}(${A_SENDERS_TYPES})`);

export const removeTheDoor = (): Promise<void> => removed(DOOR);
export const removeTheDoorOfTheOldForm = (): Promise<void> => removed(DOOR_OF_THE_OLD_FORM);

/** An ACL column spelled out, each entry `<grantee> <privilege> by <grantor>`, PUBLIC by its name; one never written is `default`. */
const spelled = (acl: string): string => `
  case when ${acl} is null then 'default' else coalesce((select pg_catalog.string_agg(entry.said, ', ' order by entry.said collate "C") from (
    select case when a.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::text end || ' ' || a.privilege_type
           || case when a.is_grantable then ' with grant option' else '' end || ' by ' || pg_catalog.pg_get_userbyid(a.grantor)::text as said
      from pg_catalog.aclexplode(${acl}) a) entry), 'nobody') end`;

const THE_FUNCTIONS_OF_OS = `
select f.said from (
  select p.oid::pg_catalog.regprocedure::text || ' (' || pg_catalog.pg_get_function_arguments(p.oid) || ') owner ' || pg_catalog.pg_get_userbyid(p.proowner)::text
         || ' definer=' || p.prosecdef::text || ' settings=' || coalesce(pg_catalog.array_to_string(p.proconfig, ' | '), 'none') || ' acl: ' || ${spelled("p.proacl")} as said
    from pg_catalog.pg_proc p where p.pronamespace = pg_catalog.to_regnamespace('os')) f
 order by f.said collate "C"`;

/**
 * The functions of os whose line begins with `signature`, as the installer reads them from the catalogue: each by its
 * signature and argument names, its owner, whether it is a definer, its settings and its ACL.
 */
export const functionsOfOs = async (signature: string): Promise<string[]> =>
  (await onTheInstance((installer) => columnOf(installer, THE_FUNCTIONS_OF_OS))).filter((line) => line.startsWith(signature));

/** A text as a statement says it; none at all is `null`. */
const literal = (text: string | null): string => (text === null ? "null" : `'${text.replaceAll("'", "''")}'`);

/** One call of os.broadcast or of a trial door, as a statement: a NULL is said `null`, the payload is json in a text. */
export const sending = (through: string, topic: string | null, event: string | null, payload: string | null): string =>
  `select ${through}(${literal(topic)}, ${literal(event)}, ${literal(payload)}::pg_catalog.jsonb)`;

/** The same three given to the platform's own sender, as a private message. */
export const sendingByThePlatform = (topic: string, event: string, payload: string): string =>
  `select realtime.send(${literal(payload)}::pg_catalog.jsonb, ${literal(event)}, ${literal(topic)}, true)`;

/** What a writer gives of a row; the id and the two times are the table's own. */
export const WHAT_A_WRITER_GIVES = "topic, extension, private, event, payload";

/** One row written into `relation` by its name — the view's, the table's or a partition's — as a statement. */
export const aRowInto = (relation: string, values: string, columns = WHAT_A_WRITER_GIVES): string => `insert into ${relation} (${columns}) values (${values})`;

/** The six columns the view carries, in the order a writer of a whole row names them. */
const THE_VIEWS_COLUMNS = ["id", "topic", "extension", "private", "event", "payload"] as const;
type Column = (typeof THE_VIEWS_COLUMNS)[number];

/** In the place of a column's value: the column is not named, and the table's default stands. */
export const LEFT_OUT = Symbol("left out");

/** Where a row is not the right row: a column's value as a statement says it, or LEFT_OUT. */
export type SaidOtherwise = { readonly [column in Column]?: string | typeof LEFT_OUT };

/**
 * One INSERT of the right row — the row os.broadcast writes, and the one row the two send policies take: an os: topic,
 * private, a broadcast, the event `look`, a payload that is an object and carries the row's id (here the id alone) —
 * but for the columns `but` names. A row meant to be refused is said so: it differs from the right row in what the
 * case names and in nothing else, and a refusal has no other reason.
 */
export function aRightRow(id: string, topic: string, but: SaidOtherwise = {}, relation: string = VIEW): string {
  const said: Record<Column, string | typeof LEFT_OUT> = { id: literal(id), topic: literal(topic), extension: "'broadcast'", private: "true", event: "'look'", payload: literal(`{"id":"${id}"}`), ...but };
  const named = THE_VIEWS_COLUMNS.filter((column) => said[column] !== LEFT_OUT);
  return aRowInto(relation, named.map((column) => String(said[column])).join(", "), named.join(", "));
}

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

/** Each statement's answer in order, each a statement of its own in no transaction: what an allowed one did stays done, to be counted. */
export async function answersOnTheirOwn(client: Client, statements: readonly string[]): Promise<string[]> {
  const answers: string[] = [];
  for (const statement of statements) answers.push(await answerOnItsOwn(client, statement));
  return answers;
}

/**
 * One attempt inside the transaction the caller opened. What an allowed statement did stays, to be counted; a refusal
 * is undone to its savepoint, so the next attempt is heard — a failed transaction would answer 25P02 to all of them.
 */
export async function answerKeepingWhatItDid(client: Client, statement: string): Promise<string> {
  await client.query("savepoint attempt");
  const answer = await answerOnItsOwn(client, statement);
  await client.query(answer === ALLOWED ? "release savepoint attempt" : "rollback to savepoint attempt");
  return answer;
}

/** A row of realtime.messages whole: every column the table has, as the server spells it in json. */
export type Message = { id: string; topic: string; payload: unknown; [column: string]: unknown };

const EVERY_ROW = "select pg_catalog.to_jsonb(m) as row from realtime.messages m order by m.inserted_at, m.id";

/** Every row of realtime.messages as this session reads it, uncommitted rows of its own transaction among them. */
export const messagesOn = async (client: Client): Promise<Message[]> => (await client.query<{ row: Message }>(EVERY_ROW)).rows.map(({ row }) => row);

/** Every row, read by the installer on a session of its own. */
export const theMessages = (): Promise<Message[]> => onTheInstance(messagesOn);

const stoodIn =
  (earlier: readonly Message[]) =>
  (row: Message): boolean =>
    earlier.some((stood) => stood.id === row.id);

/** The rows on these topics that `after` holds and `before` does not: what was written there between two readings. */
export const writtenBetween = (before: readonly Message[], after: readonly Message[], ...topics: string[]): Message[] =>
  after.filter((row) => topics.includes(row.topic) && !stoodIn(before)(row));

/** The rows of `before` as `after` holds them: equal to `before` means none was changed and none removed. */
export const stillStanding = (before: readonly Message[], after: readonly Message[]): Message[] => after.filter(stoodIn(before));

/** What `act` wrote on `topic`: the rows of it the installer reads after the act and did not read before it. */
export async function writtenOn(topic: string, act: () => Promise<unknown>): Promise<Message[]> {
  const before = await theMessages();
  await act();
  return writtenBetween(before, await theMessages(), topic);
}

/**
 * `act` judged to have written nothing: no row came on these topics, and every row that stood — on any topic — stands
 * as it stood. Rows that came on other topics are not asked: the old system writes its own.
 */
export async function expectNothingWritten(topics: readonly string[], act: () => Promise<void>): Promise<void> {
  const before = await theMessages();
  await act();
  const after = await theMessages();
  expect(writtenBetween(before, after, ...topics)).toEqual([]);
  expect(stillStanding(before, after)).toEqual(before);
}

/** What is tried, the statement, and the answer the contract gives it. */
export type Attempt = readonly [what: string, statement: string, answer: string];

/** Each answer beside what was tried, against the answer written for it: a list that fails names the attempt. */
export function expectAnsweredAsWritten(attempts: readonly Attempt[], answers: readonly string[]): void {
  expect(attempts.map(([what], at) => `${what}: ${answers[at]}`)).toEqual(attempts.map(([what, , answer]) => `${what}: ${answer}`));
}

/** The server's refusal of a row no policy lets its writer insert, word for word. */
export const REFUSED_BY_ROW_SECURITY = '42501 new row violates row-level security policy for table "messages"';

/** The policies of realtime.messages by name, in the order of their names. */
export const thePoliciesByName = (): Promise<string[]> =>
  onTheInstance((installer) =>
    columnOf(installer, `select policyname::text from pg_catalog.pg_policies where schemaname = 'realtime' and tablename = 'messages' order by policyname collate "C"`),
  );

/** The four that stand once the chain's fifth file has run: the old system's one, and the three of os. */
export const THE_FOUR_POLICIES = ["dxb_ceo_broadcast_read", "os_broadcast_read", "os_broadcast_send", "os_broadcast_send_only"];

const A_UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/**
 * A private broadcast as SPEC §4.2 says a row is written — `private` true, `extension` broadcast, no binary payload, an
 * id and two times of the table's own — with the payload the case says it must hold.
 */
export const aPrivateBroadcast = (topic: string, event: string, payload: unknown): Record<string, unknown> => ({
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

/** A row said with `aRightRow` as the installer reads it once written: the id its writer gave, and the payload it gave — the id alone, where none is said. */
export const aRightRowAsWritten = (id: string, topic: string, payload: unknown = { id }): unknown => ({ ...aPrivateBroadcast(topic, "look", payload), id });
