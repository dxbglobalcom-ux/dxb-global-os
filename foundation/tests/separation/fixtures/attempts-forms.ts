// The statement forms of piece 7's SPEC §6.C — one per operation, the same for every object and every identity — and
// how an attempt's answer is read. Each form asks for one privilege and no other, names no column but the one an
// UPDATE must name (and sets that one to DEFAULT, which an identity column takes: no 428C9 stands before the
// privilege), and where it is permitted touches no row and advances nothing.
import { DatabaseError, type Client } from "pg";
import { valueOf } from "../../chain/fixtures/looking.ts";

export type Write = "insert" | "update" | "delete";
export type Operation = "select" | Write | "truncate" | "read" | "nextval" | "setval" | "call";

const literal = (text: string): string => `'${text.replaceAll("'", "''")}'`;

export const FORMS = {
  /** SELECT on any column: no column is read, no row is returned. */
  select: (relation: string): string => `select from ${relation} limit 0`,
  /** INSERT alone: no row comes from the SELECT, so no default is evaluated and no sequence advanced. */
  insert: (relation: string): string => `insert into ${relation} select where false`,
  /** UPDATE on the one column named, and no SELECT: the condition reads no column. */
  update: (relation: string, column: string): string => `update ${relation} set ${column} = default where false`,
  delete: (relation: string): string => `delete from ${relation} where false`,
  /** No form of it touches no row: sent only where the catalogue predicts refusal, or to the test's own table. */
  truncate: (relation: string): string => `truncate ${relation}`,
  read: (sequence: string): string => `select last_value from ${sequence}`,
  // The sequence by its name, as a login would spell it: the schema is looked up, and refuses first where it is closed.
  nextval: (sequence: string): string => `select pg_catalog.nextval(${literal(sequence)}::pg_catalog.regclass)`,
  setval: (sequence: string): string => `select pg_catalog.setval(${literal(sequence)}::pg_catalog.regclass, 1)`,
  /** A NULL of its declared type for every input argument. */
  call: (routine: string, argumentTypes: readonly string[]): string => `select ${routine}(${argumentTypes.map((type) => `null::${type}`).join(", ")})`,
};

/** The two ways a session takes another role, as a login would say them. */
export const becoming = (role: string): string[] => [`set role "${role}"`, `set session authorization "${role}"`];

/** The server's refusal of each, word for word. */
export const refusedToBecome = (role: string): string[] => [`42501 permission denied to set role "${role}"`, `42501 permission denied to set session authorization "${role}"`];

/** What an attempt answers when the server did not refuse it. */
export const ALLOWED = "allowed";

/** SPEC §6.C "when a denial counts" (iii): SQLSTATE 42501 and nothing else. */
export const isRefused = (answer: string): boolean => answer.startsWith("42501 ");

/** The server's refusal at a schema that gives no USAGE, word for word: it stands before any refusal of an object in it. */
export const refusedAtTheSchema = (schema: string): string => `42501 permission denied for schema ${schema}`;

/** An attempt as a refusal at its object is judged: the operation, the object its statement names, and the answer. */
export type Refused = { operation: Operation; object: string; schema: string; answered: string };

/** The server's words for the kind of object an operation is said on: a relation's two, a sequence's, a function's. */
const WORDS_OF: Readonly<Record<Operation, readonly string[]>> = {
  select: ["table", "view"],
  insert: ["table", "view"],
  update: ["table", "view"],
  delete: ["table", "view"],
  truncate: ["table"],
  read: ["sequence"],
  nextval: ["sequence"],
  setval: ["sequence"],
  call: ["function"],
};

/**
 * The identifiers of a qualified name as `format('%I.%I', …)` spells it — a part in double quotes undone, `""` read as
 * one quote — up to a `(` outside quotes, where a function's arguments begin.
 */
export function identifiersOf(qualified: string): string[] {
  const parts: string[] = [];
  let at = 0;
  while (at < qualified.length && qualified[at] !== "(") {
    let part = "";
    if (qualified[at] === '"') {
      at += 1;
      for (;;) {
        const quote = qualified.indexOf('"', at);
        if (quote < 0) return [];
        part += qualified.slice(at, quote);
        if (qualified[quote + 1] === '"') {
          part += '"';
          at = quote + 2;
        } else {
          at = quote + 1;
          break;
        }
      }
    } else {
      const end = qualified.slice(at).search(/[.(]/);
      part = end < 0 ? qualified.slice(at) : qualified.slice(at, at + end);
      at = end < 0 ? qualified.length : at + end;
    }
    parts.push(part);
    if (qualified[at] === ".") at += 1;
  }
  return parts;
}

/** The object's own name as a refusal names it — its schema and a call's arguments taken off — or "" when the object is not of its schema. */
export function bareNameOf(attempt: Pick<Refused, "object" | "schema">): string {
  const [schema, name, ...more] = identifiersOf(attempt.object);
  return schema === attempt.schema && name !== undefined && more.length === 0 ? name : "";
}

/**
 * A refusal at the object itself: SQLSTATE 42501, worded for the kind the operation is said on, naming the very object
 * the attempt's statement names (piece 16's audit, Astra (d): a 42501 that names another object — or any object — is
 * not the proof that this attempt was refused at its own).
 */
export const isRefusedAtTheObject = (attempt: Refused): boolean => {
  const bare = bareNameOf(attempt);
  return bare !== "" && WORDS_OF[attempt.operation].some((word) => attempt.answered === `42501 permission denied for ${word} ${bare}`);
};

/**
 * One attempt as a statement of its own, in no transaction of the caller's: "allowed", or the server's
 * `<SQLSTATE> <message>`. What it did stays done — for a path whose later statements stand on its earlier ones, and
 * whose trace another session must be able to see.
 */
export async function answerOnItsOwn(client: Client, statement: string): Promise<string> {
  try {
    await client.query(statement);
    return ALLOWED;
  } catch (refusal) {
    if (refusal instanceof DatabaseError) return `${refusal.code ?? "no SQLSTATE"} ${refusal.message}`;
    throw refusal;
  }
}

/**
 * One attempt in a savepoint of its own, inside the transaction the caller opened: "allowed", or the server's
 * `<SQLSTATE> <message>`. Whatever the statement did is rolled back with its savepoint, so a refusal cannot poison the
 * next attempt — a failed transaction would answer 25P02, which is no denial.
 */
export async function answerTo(client: Client, statement: string): Promise<string> {
  await client.query("savepoint attempt");
  try {
    return await answerOnItsOwn(client, statement);
  } finally {
    await client.query("rollback to savepoint attempt; release savepoint attempt");
  }
}

/** `work` inside a transaction that is rolled back however the work ends. */
export async function rolledBack<T>(client: Client, work: () => Promise<T>, opening = "begin"): Promise<T> {
  await client.query(opening);
  try {
    return await work();
  } finally {
    await client.query("rollback");
  }
}

/** Each statement's answer, in order, in one transaction rolled back. */
export const answersTo = (client: Client, statements: readonly string[], opening = "begin"): Promise<string[]> =>
  rolledBack(
    client,
    async () => {
      const answers: string[] = [];
      for (const statement of statements) answers.push(await answerTo(client, statement));
      return answers;
    },
    opening,
  );

/** The identity control (i): who the server says the session is, as `current_user session_user`. */
export const whoIs = async (client: Client): Promise<string> => String(await valueOf(client, "select current_user::text || ' ' || session_user::text"));
