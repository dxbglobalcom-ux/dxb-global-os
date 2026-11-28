// SPEC §4's form and lines, as a test hand reads them — what A.3 holds the real text to. Each kind's shape is its
// row of §4's table written as a pattern; nothing here produces a line, it only judges one and reads one.
import { SHAPES as THE_SNAPSHOTS } from "../../snapshot/fixtures/the-form.ts";
import { byBytes, kindOf } from "../../snapshot/fixtures/the-check.ts";

/** The text's first line, alone of its kind (§4). */
export const FIRST_LINE = "separation-format 1";

/** §4's four powers. */
const POWERS = ["reads-all", "writes-all", "signals", "passes-row-security"] as const;

/** Every privilege a table's ACL can hold, as a `grant relation` line spells it, in the text's order. */
export const EVERY_TABLE_PRIVILEGE = ["DELETE", "INSERT", "MAINTAIN", "REFERENCES", "SELECT", "TRIGGER", "TRUNCATE", "UPDATE"] as const;

/**
 * §4's table, kind by kind: the shape of a whole line. The five the snapshot spells are the snapshot's own shapes —
 * where it already spells a thing, this text spells it the same way.
 */
export const SHAPES: Readonly<Record<string, RegExp>> = {
  role: THE_SNAPSHOTS.role,
  member: THE_SNAPSHOTS.member,
  grant: THE_SNAPSHOTS.grant,
  "default-acl": THE_SNAPSHOTS["default-acl"],
  "default-acl-none": THE_SNAPSHOTS["default-acl-none"],
  // A routine's regprocedure may hold a space (`double precision`): the object ends where the owner's name begins.
  owner: /^owner (schema|relation|function) \S.* \S+$/,
  power: new RegExp(`^power \\S+ (${POWERS.join("|")}) by \\S+$`),
  becomes: /^becomes \S+ \S+$/,
};

/** The kinds §4 names — the line's first word. */
export const KINDS = Object.keys(SHAPES);

/** The lines after the first of a text that ends with its newline. */
export const bodyOf = (text: string): string[] => text.split("\n").slice(1, -1);

/** The lines of one kind, in the text's order. */
export const linesOfKind = (text: string, kind: string): string[] => bodyOf(text).filter((line) => kindOf(line) === kind);

/** Every way a text breaks §4's form or holds a line §4 does not name, said by line number; none for a text in the form. */
export function offencesOf(text: string): string[] {
  const said: string[] = [];
  if (!text.endsWith("\n")) said.push("no final newline");
  if (text.includes("\r")) said.push("a carriage return");
  const lines = text.endsWith("\n") ? text.slice(0, -1).split("\n") : text.split("\n");
  if (lines[0] !== FIRST_LINE) said.push(`line 1 is not "${FIRST_LINE}"`);
  lines.slice(1).forEach((line, at) => {
    const number = at + 2;
    if (line === "") said.push(`line ${number} is empty`);
    if (at > 0 && byBytes(lines[at] ?? "", line) > 0) said.push(`line ${number} is out of order`);
    const kind = kindOf(line);
    const shape = SHAPES[kind];
    if (shape === undefined) said.push(`line ${number} is of no kind §4 names: ${kind}`);
    else if (!shape.test(line)) said.push(`line ${number} is not of its kind's shape: ${line}`);
    if (line.startsWith("grant type ")) said.push(`line ${number} is a grant on a type, which §4 leaves out`);
    if (line.includes("  ")) said.push(`line ${number} has a double space`);
    // Read pair by pair from the left, as the text's escapes are: what is left of a backslash begins none of the three.
    if (line.replaceAll(/\\[\\nr]/g, "").includes("\\")) said.push(`line ${number} holds a backslash that begins no escape`);
  });
  return said;
}

/** The chain's roles, by the chain's own rule (piece 6a's SPEC §4.1): every role whose name begins `os_`. */
export const isAChainRole = (role: string): boolean => role.startsWith("os_");

export type Grant = { kind: string; object: string; grantee: string; privilege: string; option: string; grantor: string; how: string };

const GRANT = /^grant (\S+) (.+) to (\S+) ([A-Z]+(?: [A-Z]+)?) option ([tf]) by (\S+) (stored|default)$/;

/** A `grant` line read into its fields; nothing for a line that is none. */
export function grantOf(line: string): Grant | undefined {
  const read = GRANT.exec(line);
  if (read === null) return undefined;
  const [, kind = "", object = "", grantee = "", privilege = "", option = "", grantor = "", how = ""] = read;
  return { kind, object, grantee, privilege, option, grantor, how };
}

type Owner = { kind: string; object: string; role: string };

/** An `owner` line read into its fields; nothing for a line that is none. */
export function ownerOf(line: string): Owner | undefined {
  const read = /^owner (\S+) (.+) (\S+)$/.exec(line);
  if (read === null) return undefined;
  const [, kind = "", object = "", role = ""] = read;
  return { kind, object, role };
}

/** The words of a line after its kind — the roles of a `power`, a `becomes` or a `member` line stand among them. */
export const wordsOf = (line: string): string[] => line.split(" ").slice(1);

/**
 * The schema an object of a `grant` or `owner` line stands in — itself, when it is a schema; nothing for a kind that
 * stands in no schema (a database, a language). A schema's name the server quoted is read with its quotes.
 */
export function schemaOf(kind: string, object: string): string | undefined {
  if (kind === "schema") return object;
  if (!["relation", "column", "function"].includes(kind)) return undefined;
  return /^("(?:[^"]|"")*"|[^."]+)\./.exec(object)?.[1];
}

/**
 * Whether an object of a line is on the new side, as far as a text alone can say: `os`, `os_chain`, or in one. A
 * further schema `os_owner` came to own would be new too (§4) — the real text holds none.
 */
export const isOnTheNewSide = (kind: string, object: string): boolean => ["os", "os_chain"].includes(schemaOf(kind, object) ?? "");
