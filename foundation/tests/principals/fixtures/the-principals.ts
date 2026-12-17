// The principals of piece 15's SPEC §4, written here by hand — never read from the table or from the chain's files —
// and how a case reads os.principals and puts it back: as the owner of os, on the installer's session with `set role
// os_owner` (liveness/fixtures/the-table.ts). No login reads the table, so what a login's act left is judged from here.
import type { Client } from "pg";
import type { FoundationLogin } from "@dxb-foundation/bench";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { inTheOwnersSession, theOwnerSays } from "../../liveness/fixtures/the-table.ts";

/** The CEO's row (§4): a human, no login, his sign-in empty until an install binds it. */
export const THE_CEOS = "00000000-0000-4000-8000-000000000001";

/** Each login's row (§4): the three resident services, then the read login. */
export const KEY_OF: Readonly<Record<FoundationLogin, string>> = {
  os_engine: "00000000-0000-4000-8000-000000000011",
  os_executor: "00000000-0000-4000-8000-000000000012",
  os_intake: "00000000-0000-4000-8000-000000000013",
  os_reader: "00000000-0000-4000-8000-000000000014",
};

/** The logins that may call the door (§2 item 6): those that hold USAGE on os. */
export const CALLERS = ["os_engine", "os_executor", "os_intake"] as const;
export type Caller = (typeof CALLERS)[number];

/** A row whole, as `to_jsonb` spells it and JSON reads it back — since piece 18 with agent_id, and since piece 24 with contact_id for an external principal. */
export type Principal = { id: string; kind: string; login: string | null; sign_in: string | null; is_ceo: boolean; agent_id: string | null; contact_id: string | null };

/** §4's table of rows, by key, as the real chain holds them: each with agent_id and contact_id empty. */
export const THE_FIVE: readonly Principal[] = [
  { id: THE_CEOS, kind: "human", login: null, sign_in: null, is_ceo: true, agent_id: null, contact_id: null },
  { id: KEY_OF.os_engine, kind: "service", login: "os_engine", sign_in: null, is_ceo: false, agent_id: null, contact_id: null },
  { id: KEY_OF.os_executor, kind: "service", login: "os_executor", sign_in: null, is_ceo: false, agent_id: null, contact_id: null },
  { id: KEY_OF.os_intake, kind: "service", login: "os_intake", sign_in: null, is_ceo: false, agent_id: null, contact_id: null },
  { id: KEY_OF.os_reader, kind: "service", login: "os_reader", sign_in: null, is_ceo: false, agent_id: null, contact_id: null },
];

/**
 * The same five rows as a chain that stops before 0012 holds them — the table without agent_id or contact_id:
 * what a case reads on a root of the chain as it stood at an earlier file (the identity's first nine).
 */
export const THE_FIVE_BEFORE_0012: readonly Omit<Principal, "agent_id" | "contact_id">[] = [
  { id: THE_CEOS, kind: "human", login: null, sign_in: null, is_ceo: true },
  { id: KEY_OF.os_engine, kind: "service", login: "os_engine", sign_in: null, is_ceo: false },
  { id: KEY_OF.os_executor, kind: "service", login: "os_executor", sign_in: null, is_ceo: false },
  { id: KEY_OF.os_intake, kind: "service", login: "os_intake", sign_in: null, is_ceo: false },
  { id: KEY_OF.os_reader, kind: "service", login: "os_reader", sign_in: null, is_ceo: false },
];

/** The door, called as a service calls it: the answer as text, or null for nobody. */
export const THE_DOOR = "select os.fn_actor()::pg_catalog.text";

/** A row read whole, with the transaction that wrote it: equal in two readings means the row was not written between them. */
export type Read = { row: Principal; written_by: string };

// Every column, so a column the contract does not name would show; by key, so two readings line up.
const THE_ROWS = "select pg_catalog.to_jsonb(p.*)::pg_catalog.text as whole, p.xmin::pg_catalog.text as written_by from os.principals p order by p.id";

/** Every row of the table, by key, as the owner's session reads it. */
export async function principalsOn(owner: Client): Promise<Read[]> {
  const { rows } = await owner.query<{ whole: string; written_by: string }>(THE_ROWS);
  return rows.map(({ whole, written_by }) => ({ row: JSON.parse(whole) as Principal, written_by }));
}

/** Every row of the table, read by the owner on a session of its own. */
export const thePrincipals = (): Promise<Read[]> => inTheOwnersSession(principalsOn);

/** The rows alone, without who wrote them. */
export const rowsAlone = (read: readonly Read[]): Principal[] => read.map(({ row }) => row);

/** The row of this key whole, as the server spells it: what a case keeps before it removes or changes the row. */
export const thePrincipalKept = (id: string): Promise<unknown> =>
  inTheOwnersSession((owner) => valueOf(owner, "select pg_catalog.to_jsonb(p.*)::pg_catalog.text from os.principals p where p.id = $1::pg_catalog.uuid", [id]));

/** A row kept, put back by the owner as it stood in every column: made again where it was removed, written over where it stands. */
export const putThePrincipalBack = (kept: unknown): Promise<void> =>
  theOwnerSays(
    `insert into os.principals select (pg_catalog.jsonb_populate_record(null::os.principals, $1::pg_catalog.jsonb)).*
       on conflict (id) do update set kind = excluded.kind, login = excluded.login, sign_in = excluded.sign_in, is_ceo = excluded.is_ceo, agent_id = excluded.agent_id, contact_id = excluded.contact_id`,
    [kept],
  );

export { inTheOwnersSession, theOwnerSays };
