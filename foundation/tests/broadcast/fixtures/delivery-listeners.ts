// The two NOTIFY channels of piece 9's SPEC §5 T2 item 6: os_wake, the new side's, and dxb_ops_live, the old
// system's. A listener is a login's own session over TCP that said LISTEN; it records every notification the server
// hands it, of any channel. A notification is delivered when its sender's transaction commits — each statement here
// is its own transaction. The marks are random hex (fixtures/delivery-senders.ts), so a statement spells one whole.
import type { Client } from "pg";
import type { FoundationLogin } from "@dxb-foundation/bench";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { answerOnItsOwn } from "../../separation/fixtures/attempts-forms.ts";
import { asTheSuperuser } from "../../snapshot/fixtures/superuser.ts";
import { aWatch } from "./delivery-watch.ts";

export const OS_WAKE = "os_wake";
export const DXB_OPS_LIVE = "dxb_ops_live";

/** A notification is heard within this of its commit. Measured, 2026-11-29: a whole case — four sessions opened, four notifications heard — took 30–33 ms. */
const HEARD_WITHIN_MS = 3_000;

export type Heard = { channel: string; payload: string };

export type Listener = {
  /** Every notification the session was handed, of any channel, in the order it came. */
  readonly heard: readonly Heard[];
  /** The first notification whose payload holds the mark, when one comes within the bound. */
  hearing(mark: string): Promise<Heard | undefined>;
};

/** `work` beside a session of the login's own that listens on the channel, closed however the work ends. */
export const withAListener = <T>(login: FoundationLogin, channel: string, work: (listener: Listener) => Promise<T>): Promise<T> =>
  asItself(login, async (session) => {
    const heard = aWatch<Heard>();
    session.on("notification", (notification) => heard.note({ channel: notification.channel, payload: notification.payload ?? "" }));
    await session.query(`listen ${channel}`);
    return work({ heard: heard.seen, hearing: (mark) => heard.first((one) => one.payload.includes(mark), HEARD_WITHIN_MS) });
  });

/** The statement NOTIFY, as SPEC §8 says a wake is sent: "allowed", or the server's refusal. */
export const notify = (session: Client, channel: string, mark: string): Promise<string> => answerOnItsOwn(session, `notify ${channel}, '${mark}'`);

/** The function pg_notify() for the same: what PUBLIC may call on a fresh instance, and may not on the company. */
export const callPgNotify = (session: Client, channel: string, mark: string): Promise<string> =>
  answerOnItsOwn(session, `select pg_catalog.pg_notify('${channel}', '${mark}')`);

/** The server's refusal of pg_notify() to a role that holds no EXECUTE on it, word for word. */
export const PG_NOTIFY_REFUSED = "42501 permission denied for function pg_notify";

const PG_NOTIFY = "pg_catalog.pg_notify(text, text)";

/** Whether PUBLIC and os_engine hold EXECUTE on pg_notify(), as the catalogue says it: `<role> <true|false>`. */
export const whoMayCallPgNotify = (installer: Client): Promise<string[]> =>
  columnOf(
    installer,
    "select r || ' ' || pg_catalog.has_function_privilege(r, $1, 'execute')::text from unnest(array['public', 'os_engine']) with ordinality as asked(r, at) order by at",
    [PG_NOTIFY],
  );

/**
 * `work` while PUBLIC holds no EXECUTE on pg_notify() — the company's state. The bench's superuser takes it away,
 * committed, and gives it back however the work ends: the function is the superuser's, the installer can do neither.
 */
export async function withPgNotifyTakenFromPublic<T>(work: () => Promise<T>): Promise<T> {
  await asTheSuperuser(`revoke execute on function ${PG_NOTIFY} from public`);
  try {
    return await work();
  } finally {
    await asTheSuperuser(`grant execute on function ${PG_NOTIFY} to public`);
  }
}

// The old system's sender of dxb_ops_live is a trigger per table (db/migrations/20260713060000_e83_ops_live_triggers.sql):
// each builds an envelope and hands it to public.fn_opslive_notify, which leaves a receipt in dxb_internal and calls
// pg_notify. One statement of the installer's fires the one on public.decision_log — its three columns that must be
// given are texts, and its row needs no row of any other table. The row's `decided_by` comes back as the envelope's actor.
const A_DECISION_LOGGED = "insert into public.decision_log (decided_by, decision, rationale) values ($1, 'look', 'a trial of the foundation''s delivery cases') returning id::text";

/** The one statement: a decision whose `decided_by` is the mark. Answers the row's id. */
export const aDecisionIsLogged = async (installer: Client, mark: string): Promise<string> => String(await valueOf(installer, A_DECISION_LOGGED, [mark]));

/** What the old system's envelope says, as the cases read it: its type, its actor and the id of its receipt. */
export const envelopeOf = (heard: Heard | undefined): { type?: unknown; actor?: unknown; event_id?: unknown } =>
  heard === undefined ? {} : (JSON.parse(heard.payload) as Record<string, unknown>);

/** The decision's row and its envelope's receipt, removed: what the one statement left in the old system's tables. */
export async function theDecisionIsTakenBack(installer: Client, id: string | undefined, receipt: unknown): Promise<void> {
  if (id !== undefined) await installer.query("delete from public.decision_log where id = $1::bigint", [id]);
  if (typeof receipt === "string") await installer.query("delete from dxb_internal.ops_live_issued where event_id = $1::uuid", [receipt]);
}

/** How many decisions and receipts stand: `<decisions> <receipts>`. */
export const decisionsAndReceipts = async (installer: Client): Promise<string> =>
  String(await valueOf(installer, "select (select count(*) from public.decision_log)::text || ' ' || (select count(*) from dxb_internal.ops_live_issued)::text"));
