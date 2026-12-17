// The rows piece 18's cases write into the ten tables of its SPEC §1 and into os.principals, as statements, and the keys
// and slugs they are written under — by hand from the contract, nothing read from the code. A row is written with every
// column it gives, and an accepted row read back whole by its key equals it: shape/fixtures/the-owners-acts.ts, the
// house's one road to the database for the owner's acts, runs each act and judges it. The shared org has no company,
// so nothing but its own keys sets one case's rows apart from another's: each case writes under keys and slugs of its
// own (`keysOf`, `slugsOf`) — no two cases meet on a key, a slug, a book's path or a model's name, and none is a seeded
// row's. The five rows the chain seeds in os.principals are written here by hand from 0008 and SPEC §2 decision 10 —
// not taken from the principals' own fixture, whose rows piece 18's T2 brings up after these tests are written.
import { ACCEPTED, signingTransaction, type Act, type ReadBack, type Statement } from "../../shape/fixtures/the-owners-acts.ts";

const digits = (n: number, width: number): string => String(n).padStart(width, "0");

/** The keys of the case `nth` of T1.`item`: keysOf(4, 2)(3) is 00040002-0018-4000-8000-000000000003. */
export const keysOf =
  (item: number, nth: number) =>
  (n: number): string =>
    `${digits(item, 4)}${digits(nth, 4)}-0018-4000-8000-${digits(n, 12)}`;

/** The slugs of the case `nth` of T1.`item`: hyphens for every table but os.tools — `t4-2-walled` —, underscores for a tool's — `t4_2_shell`. */
export const slugsOf = (item: number, nth: number) => ({
  slug: (what: string): string => `t${item}-${nth}-${what}`,
  toolSlug: (what: string): string => `t${item}_${nth}_${what}`,
});

/** A row of a table of os, every column a case gives. */
export type Row = Readonly<Record<string, unknown>>;

/** Each table's key (SPEC §4's files): the columns an accepted row is read back by. */
const KEY_OF: Readonly<Record<string, readonly string[]>> = {
  departments: ["id"],
  tools: ["id"],
  seat_roles: ["id"],
  seat_role_tools: ["seat_role_id", "tool_id"],
  agents: ["id"],
  principals: ["id"],
  job_types: ["id"],
  books: ["id"],
  book_tools: ["book_id", "seat_role_id", "tool_id"],
  model_makers: ["id"],
  models: ["id"],
};

/** The row a statement must leave in os.<table>, read back by the table's key: `row`, whole. */
const leaving = (table: string, row: Row): ReadBack => {
  const key = KEY_OF[table];
  if (key === undefined) throw new Error(`no key is written here for os.${table}`);
  return { relation: `os.${table}`, key: Object.fromEntries(key.map((column) => [column, row[column]])), row };
};

/** The insert of `row` into os.<table>: its columns in the order written, each supplied value a parameter. Only the signing transaction comes from the default. */
export const inserted = (table: string, row: Row): Statement => {
  const columns = Object.keys(row).filter((name) => row[name] !== signingTransaction);
  const sql = `insert into os.${table} (${columns.join(", ")}) values (${columns.map((_, at) => `$${at + 1}`).join(", ")})`;
  return [sql, columns.map((name) => row[name]), leaving(table, row)];
};

/**
 * A change of one row of os.<table> — `sql` with its `values` — and the row it must leave, read back whole by the
 * table's key as soon as the change is taken: `row`. Said in an act with `1`, the rows it must touch, the change is
 * judged on both — so a step that touched its row and changed nothing is seen at that step, not hidden by the next.
 */
export const changed = (table: string, sql: string, values: readonly unknown[], row: Row): Statement => [sql, values, leaving(table, row)];

export const department = (id: string, slug: string, name: string = "A department"): Row => ({ id, slug, name });

export const tool = (id: string, slug: string, reach: string | null): Row => ({ id, slug, reach });

export const seatRole = (id: string, slug: string, wall: string | null, does: string = "Does one kind of work.", name: string = "A seat role"): Row => ({ id, slug, name, does, wall });

/** A grant row: the seat role and its wall, the tool and its reach — each written by the case, true or not. */
export const grant = (seat_role_id: string | null, seat_role_wall: string | null, tool_id: string | null, tool_reach: string | null): Row => ({
  seat_role_id,
  seat_role_wall,
  tool_id,
  tool_reach,
});

export const agent = (id: string, slug: string, seat_role_id: string | null, home_department_id: string | null, status: string | null, name: string = "An agent"): Row => ({
  id,
  slug,
  name,
  seat_role_id,
  home_department_id,
  status,
});

/** A principal through file 19, every column written: the agent it stands for, and the login, the sign-in and the CEO's flag a case gives. */
export const principalBeforeBirth = (id: string, kind: string, agent_id: string | null, login: string | null = null, sign_in: string | null = null, is_ceo: boolean = false): Row => ({
  id,
  kind,
  login,
  sign_in,
  is_ceo,
  agent_id,
});

export const principal = (...args: Parameters<typeof principalBeforeBirth>): Row => ({
  ...principalBeforeBirth(...args),
  contact_id: null,
});

export const jobType = (id: string, slug: string, owner_seat_role_id: string | null, name_en: string | null = "A kind of job", name_tr: string | null = "Bir iş türü"): Row => ({
  id,
  slug,
  name_en,
  name_tr,
  owner_seat_role_id,
});

/** The SHA-256 of a text, as a book's row says it: sixty-four small hexadecimal digits — and another. */
export const HASH = "0123456789abcdef".repeat(4);
export const ANOTHER_HASH = "fedcba9876543210".repeat(4);

export const bookBeforeBirth = (id: string, job_type_id: string, version: number | null, path: string | null, hash: string | null = HASH): Row => ({ id, job_type_id, version, path, hash });

// Exercise the default. Read back the exact xid of the enclosing transaction.
export const book = (...args: Parameters<typeof bookBeforeBirth>): Row => ({
  ...bookBeforeBirth(...args), signed_in: signingTransaction,
});

export const need = (book_id: string | null, seat_role_id: string | null, tool_id: string | null): Row => ({
  book_id, seat_role_id, tool_id,
});

/** Sign in the same transaction as the grants whose wall or reach will change. */
export function signedNeed(s: ReturnType<typeof theSeats>, seat: string, tool: string) {
  const type = s.K(8), version = s.K(9);
  const row = need(version, seat, tool);
  const acts: Act[] = [
    ["the seat's type", inserted("job_types", jobType(type, s.slug("site"), seat)), ACCEPTED],
    ["a signed version", inserted("books", book(version, type, 1, `offices/${s.slug("site")}/v1.md`)), ACCEPTED],
    ["its need", inserted("book_tools", row), ACCEPTED],
  ];
  return { version, row, acts };
}

export const maker = (id: string, slug: string | null): Row => ({ id, slug });

export const model = (id: string, maker_id: string | null, maker_ref: string | null, status: string | null, tier: number | null): Row => ({ id, maker_id, maker_ref, status, tier });

/** The CEO's row and each login's row, as 0008 seeds them, by key. */
export const THE_CEOS = "00000000-0000-4000-8000-000000000001";
export const THE_LOGINS_ROWS = {
  os_engine: "00000000-0000-4000-8000-000000000011",
  os_executor: "00000000-0000-4000-8000-000000000012",
  os_intake: "00000000-0000-4000-8000-000000000013",
  os_reader: "00000000-0000-4000-8000-000000000014",
} as const;

/** The five seeded rows' keys, in the order the table is read by key. */
export const THE_FIVE_KEYS: readonly string[] = [THE_CEOS, ...Object.values(THE_LOGINS_ROWS)];

/** The door that names a session's principal, asked as a service asks it: the answer as text, or null for nobody. */
export const WHO_AM_I = "select os.fn_actor()::pg_catalog.text";

/**
 * A case's own department, its walled and its unwalled seat role, a tool whose reach is the machine and a door's tool,
 * under its keys 1 to 5 — and the acts that write them, each to be accepted.
 */
export function theSeats(item: number, nth: number) {
  const K = keysOf(item, nth);
  const { slug, toolSlug } = slugsOf(item, nth);
  const id = { home: K(1), walled: K(2), unwalled: K(3), shell: K(4), deskRead: K(5) };
  const home = department(id.home, slug("studio"), "A studio");
  const walled = seatRole(id.walled, slug("walled"), "walled");
  const unwalled = seatRole(id.unwalled, slug("unwalled"), "unwalled");
  const shell = tool(id.shell, toolSlug("shell"), "machine");
  const deskRead = tool(id.deskRead, toolSlug("desk_read"), "door");
  const acts: Act[] = [
    ["set-up: a department", inserted("departments", home), ACCEPTED],
    ["set-up: a walled seat role", inserted("seat_roles", walled), ACCEPTED],
    ["set-up: an unwalled seat role", inserted("seat_roles", unwalled), ACCEPTED],
    ["set-up: a tool whose reach is the machine", inserted("tools", shell), ACCEPTED],
    ["set-up: a door's tool", inserted("tools", deskRead), ACCEPTED],
  ];
  return { K, slug, toolSlug, id, home, walled, unwalled, shell, deskRead, acts };
}
