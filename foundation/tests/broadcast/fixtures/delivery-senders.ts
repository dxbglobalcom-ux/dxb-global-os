// What a delivery case sends, and by which way (piece 9's SPEC §5 T2, §4.3). A message carries a mark — a random
// value made for it — and a subscriber is asked about marks only. Two ways lead into realtime.messages: the trial
// door — a door of os as every door of os is made, called by os_engine on a session it logged in on itself — and the
// platform's own realtime.send said by the installer: the old system's way, for the dxb: half and for a public row,
// which os.broadcast never writes. A send answers what the server said of the statement. That is a fact of SQL, as a
// count of rows is: neither is ever taken for delivery. A third way writes no row and joins no channel: the realtime
// service's own HTTP door, which answers a status — no more delivery than the others' answers.
import { randomBytes } from "node:crypto";
import { DatabaseError, type Client } from "pg";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { ALLOWED } from "../../separation/fixtures/attempts-forms.ts";
import { postedToTheApi, type Bearer } from "./the-clients.ts";

/** How a subscriber joins a topic, and how a row is written: private as a surface joins, or public as anyone may join any name. */
export type Channel = "private" | "public";

export type Message = { topic: string; event: string; mark: string; payload: unknown };

/** Twelve hex digits drawn now: a mark no other message carries, and a text that needs no quoting anywhere. */
export const aMark = (): string => randomBytes(6).toString("hex");

/** A name for a topic of one case's own: `os:<name>` and `dxb:<name>` are then topics nothing else writes or reads. */
export const aTopicName = (): string => `delivery-${aMark()}`;

/** A message whose payload is an object: its mark, and the content the case gives it. */
export function aMessage(topic: string, event: string, content: Record<string, unknown> = {}): Message {
  const mark = aMark();
  return { topic, event, mark, payload: { mark, ...content } };
}

/** A message whose payload is the mark alone, a JSON string: what realtime.send swallows and os.broadcast refuses. */
export function aScalarMessage(topic: string, event: string): Message {
  const mark = aMark();
  return { topic, event, mark, payload: mark };
}

/** A way of sending: the message goes as one statement, and what the server said of it comes back — "allowed", or `<SQLSTATE> <message>`. */
export type Send = (message: Message) => Promise<string>;

// When each message's statement was started, by its mark: what an arrival's time is measured from.
const startedAt = new Map<string, number>();
export const whenSent = (message: Message): number | undefined => startedAt.get(message.mark);
/** The message's sending starts now: said by every way of sending, the statements below and a client's own broadcast. */
export const startsNow = (message: Message): void => void startedAt.set(message.mark, performance.now());

/** One statement with its values: "allowed", or the server's refusal as `answerOnItsOwn` says one for a statement without values. */
async function answerWith(client: Client, statement: string, values: unknown[]): Promise<string> {
  try {
    await client.query(statement, values);
    return ALLOWED;
  } catch (refusal) {
    if (refusal instanceof DatabaseError) return `${refusal.code ?? "no SQLSTATE"} ${refusal.message}`;
    throw refusal;
  }
}

/** The message as one statement on `client`: its topic, event and payload are $1, $2, $3, and `more` follows them. */
function sent(message: Message, client: Client, statement: string, more: unknown[] = []): Promise<string> {
  startsNow(message);
  return answerWith(client, statement, [message.topic, message.event, JSON.stringify(message.payload), ...more]);
}

/** The trial door, called on `engine` — a session of os_engine's own. */
export const throughTheDoor = (engine: Client): Send => (message) => sent(message, engine, "select os.delivery_trial_send($1, $2, $3::jsonb)");

/** realtime.send, said on the installer's session: a row of the kind asked for, on any topic. */
export const byThePlatform = (installer: Client, as: Channel): Send => (message) =>
  sent(message, installer, "select realtime.send($3::jsonb, $2, $1, $4)", [as === "private"]);

/** The realtime service's HTTP door for broadcasts, behind the instance's API: it takes a list of messages, and no channel is joined. */
const BROADCAST_OVER_HTTP = "/realtime/v1/api/broadcast";

/** The message said over HTTP under that bearer, as a private one: the HTTP status the service answered. */
export function privatelyOverHttp(bearer: Bearer, message: Message): Promise<number> {
  startsNow(message);
  const { topic, event, payload } = message;
  return postedToTheApi(BROADCAST_OVER_HTTP, bearer, { messages: [{ topic, event, payload, private: true }] });
}

/**
 * The id of the one row of the topic that carries the message's mark, as the installer reads it. No such row, or
 * more than one, is answered as that count — `0 rows` — which is no id and equals none.
 */
export async function rowIdOf(installer: Client, message: Message): Promise<string> {
  const ids = await columnOf(installer, "select id::text from realtime.messages where topic = $1 and payload ->> 'mark' = $2", [message.topic, message.mark]);
  return ids.length === 1 ? String(ids[0]) : `${ids.length} rows`;
}

/** How many rows realtime.messages holds on the topic, as the installer counts them. */
export const rowsOn = async (installer: Client, topic: string): Promise<number> =>
  Number(await valueOf(installer, "select count(*)::int from realtime.messages where topic = $1", [topic]));

const THE_DOOR = "os.delivery_trial_send(pg_catalog.text, pg_catalog.text, pg_catalog.jsonb)";

// SPEC §4.3 and §9's rule for every door: made by the installer as os_owner, definer, the temporary schema searched
// last, every relation and every type named with its schema — and EXECUTE for the one login that calls it. It calls
// os.broadcast, the owner's and granted to no one. plpgsql looks os.broadcast up when the door is called, so the door
// can be made before the chain's file of that function stands: without it a call fails — no such function — and says so.
const THE_DOOR_MADE = `
begin;
set local role os_owner;
create function os.delivery_trial_send(topic pg_catalog.text, event pg_catalog.text, payload pg_catalog.jsonb) returns pg_catalog.void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
begin
  perform os.broadcast(topic, event, payload);
end
$door$;
revoke all on function ${THE_DOOR} from public;
grant execute on function ${THE_DOOR} to os_engine;
commit`;

const theInstallerSays = (statements: string): Promise<void> => onTheInstance(async (installer) => void (await installer.query(statements)));

/** The trial door, made by the installer as the owner of os, in one transaction. */
export const theDoorIsMade = (): Promise<void> => theInstallerSays(THE_DOOR_MADE);

/** The trial door, removed by the installer as the owner of os; a door that does not stand is no error. */
export const theDoorIsRemoved = (): Promise<void> => theInstallerSays(`begin; set local role os_owner; drop function if exists ${THE_DOOR}; commit`);

/** How many functions of the door's name the schema os holds, read from the catalogue: one while it stands, none after. */
export const doorsStanding = (): Promise<number> =>
  onTheInstance(async (installer) =>
    Number(
      await valueOf(
        installer,
        "select count(*)::int from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace where n.nspname = 'os' and p.proname = 'delivery_trial_send'",
      ),
    ),
  );
