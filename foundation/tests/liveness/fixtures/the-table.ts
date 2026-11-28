// How a case reads os.liveness and sets it up (piece 8's SPEC §5 T1): as the owner of os — the installer's session on
// the bench's address, past the bench's guard (chain/fixtures/throwaway-database.ts), with `set role os_owner`. No
// login of the new side reads the table, so what a login's act left is always judged from here.
import type { Client } from "pg";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";

/**
 * A row of os.liveness whole, with the transaction that wrote it: equal in two readings means the row was not written
 * between them — an update to the same values would show. `observed_at` is said in UTC to the microsecond, at one
 * width: two of them, or one and a reading of the clock, compare as texts the way the instants do.
 */
export type Row = {
  id: string;
  kind: string;
  login: string | null;
  observed_at: string | null;
  observed: string | null;
  failure: string | null;
  readiness: string | null;
  written_by: string;
};

/** One spelling of an instant, for a row's time and for the clock alike. */
const instant = (of: string): string => `to_char(${of} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US')`;

const THE_ROWS = `select id, kind, login, ${instant("observed_at")} as observed_at, observed, failure, readiness, xmin::text as written_by from os.liveness order by id collate "C"`;

/** `work` on a session of the installer's that has taken the owner's role. */
export const inTheOwnersSession = <T>(work: (owner: Client) => Promise<T>): Promise<T> =>
  onTheInstance(async (client) => {
    await client.query("set role os_owner");
    return work(client);
  });

/** Every row of the table, by id, as the session reads it. */
export const rowsOn = async (owner: Client): Promise<Row[]> => (await owner.query<Row>(THE_ROWS)).rows;

/** Every row of the table, by id, read by the owner on a session of its own. */
export const theRows = (): Promise<Row[]> => inTheOwnersSession(rowsOn);

/** The row of this id, or none. */
export const rowOf = (rows: readonly Row[], id: string): Row | undefined => rows.find((row) => row.id === id);

/** The server's clock now, or the start of the session's transaction, spelled as a row's `observed_at` is. */
export const instantOn = async (client: Client, of: "clock_timestamp()" | "now()"): Promise<string> => String(await valueOf(client, `select ${instant(of)}`));

/** What the owner reads at one moment: the server's clock, then every row. */
export type Reading = { at: string; rows: Row[] };

export const aReading = (): Promise<Reading> =>
  inTheOwnersSession(async (owner) => ({ at: await instantOn(owner, "clock_timestamp()"), rows: await rowsOn(owner) }));

/** One statement of the owner's, committed: what a case sets up, and what puts it back. */
export const theOwnerSays = (statement: string, values: unknown[] = []): Promise<void> =>
  inTheOwnersSession(async (owner) => void (await owner.query(statement, values)));

/** The row of this id whole, as the server spells it: what a case keeps before it changes or removes the row. */
export const theRowKept = (id: string): Promise<unknown> =>
  inTheOwnersSession((owner) => valueOf(owner, "select pg_catalog.to_jsonb(l)::text from os.liveness l where l.id = $1", [id]));

const EVERY_COLUMN_BUT_THE_KEY = ["kind", "login", "observed_at", "observed", "failure", "readiness"];

/** A row kept, put back by the owner as it stood in every column: made again where it was removed, written over where it stands. */
export const putBack = (kept: unknown): Promise<void> =>
  theOwnerSays(
    `insert into os.liveness select (pg_catalog.jsonb_populate_record(null::os.liveness, $1::jsonb)).*
       on conflict (id) do update set ${EVERY_COLUMN_BUT_THE_KEY.map((column) => `${column} = excluded.${column}`).join(", ")}`,
    [kept],
  );
