// The one road to the writer for piece 19's T4 (its SPEC §2 decision 16, §5 T4: "every call of the writer goes through
// one fixture function"). Every call a case of this directory makes of os.fn_event — the owner's, a login's, one in a
// burst — is the statement `theWriterCalled` says: the one place these calls spell the arguments. These scopes name
// no job, part or run. The privilege sweep and its grant live in cases/nobody-but-the-owner.ts and the revoke and
// grant control in without-the-bench.test.ts. They spell the signature separately.
// Beside it, what a case reads of what the writer wrote, by the number it answered: the event's row and the alerts that
// name it, each whole as to_jsonb spells it, on the caller's own session — its own transaction's rows among them.
import type { Client } from "pg";
import { expect } from "vitest";
import { rowsOf } from "../../shape/fixtures/the-owners-acts.ts";

/** What a door tells the writer: the event's word, who acted, its company and its client where it has them, the payload as JSON text — `null` is SQL's NULL — and whether his eye is asked for. */
export type Told = { type: string | null; actor: string | null; company: string | null; client: string | null; payload: string | null; alert: boolean | null };

/** A statement with its values, as the house's acts take one. */
export type Call = readonly [sql: string, values: readonly unknown[]];

/** The writer called, as one statement whose every argument is a parameter of its declared type: it answers the event's number, as text. */
export const theWriterCalled = ({ type, actor, company, client, payload, alert }: Told): Call => [
  "select os.fn_event($1::pg_catalog.text, $2::pg_catalog.uuid, $3::pg_catalog.uuid, $4::pg_catalog.uuid, $5::pg_catalog.uuid, $6::pg_catalog.uuid, $7::pg_catalog.uuid, $8::pg_catalog.jsonb, $9::pg_catalog.bool)::pg_catalog.text as made",
  [type, actor, company, client, null, null, null, payload, alert],
];

/** The writer called on the session as it stands: the number of the event it wrote. A refusal is thrown as the server said it — and, outside a savepoint, ends the transaction. */
export async function told(session: Client, said: Told): Promise<number> {
  const [sql, values] = theWriterCalled(said);
  const { rows } = await session.query<{ made: string | null }>(sql, [...values]);
  const made = Number(rows[0]?.made);
  if (!Number.isSafeInteger(made) || made <= 0) throw new Error(`the writer answered ${JSON.stringify(rows)}, which is no event's number`);
  return made;
}

/** The event under that number, whole — none where it does not stand. */
export const theEvent = (session: Client, made: number): Promise<Record<string, unknown>[]> => rowsOf(session, "os.events", "t.id = $1", [made]);

/** The alerts that name the event under that number, whole. */
export const itsAlerts = (session: Client, made: number): Promise<Record<string, unknown>[]> => rowsOf(session, "os.alerts", "t.event_id = $1", [made]);

/** An event as a row of os.events reads back once the writer wrote it: the number it answered, its time the server's own (read apart, against the clock), what it was told, and what became of its "look". */
export const asWritten = (made: number, { type, actor, company, client, payload }: Told, lookFailed: string | null): Record<string, unknown> => ({
  id: made,
  happened_at: expect.any(String),
  type,
  actor_id: actor,
  company_id: company,
  client_id: client,
  job_id: null,
  part_id: null,
  run_id: null,
  own: client === null,
  payload: payload === null ? null : JSON.parse(payload),
  look_failed: lookFailed,
});
