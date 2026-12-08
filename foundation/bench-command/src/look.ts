// The last look (piece 13's SPEC §8.5) — pure: the three texts read once the auditor stands (steps 10–12) against the
// three committed texts, which steps 05–07 have just shown equal to the database before the call. The look is
// explained when every difference is the auditor's own — its grants, its role, its membership and its two rows of the
// platform's catalogues, written out below as the contract writes them — or a grant line of `default` the platform
// stored on an object the auditor was granted. It is red by each line that breaks that, never cut short: a widened
// auditor is found here (§7.6 item 7). A name or an owner is carried as the text spells it, never unescaped and spelled
// again; one the committed text does not let be read with certainty — a space in it — is red, never guessed.

export type Texts = { snapshot: string; outside: string; separation: string };

/** The snapshot's lines the auditor is granted on (item 2): each read for its name and its owner, neither holding a space. */
const GRANTED = [
  { kind: "relation", shape: /^relation (\S+) kind \S+ owner (\S+) persistence /, privilege: "SELECT" },
  { kind: "schema", shape: /^schema (\S+) owner (\S+)$/, privilege: "USAGE" },
] as const;

/** A `grant` line: the object it names, its kind and its name, read only when the name holds no space. */
const GRANT = /^grant (\S+) (\S+) to /;

/** A grant line's last word: the platform's `default` ACL, or one it stored (item 1). */
const DEFAULT = " default";
const STORED = " stored";

/** The lines of a text, its first among them, without the empty part its final newline leaves. */
function linesOf(text: string): string[] {
  const lines = text.split("\n");
  if (lines.at(-1) === "") lines.pop();
  return lines;
}

/** A multiset of lines: how many times each stands. */
type Counted = Map<string, number>;

function counted(lines: readonly string[]): Counted {
  const counts: Counted = new Map();
  for (const line of lines) counts.set(line, (counts.get(line) ?? 0) + 1);
  return counts;
}

/** One `line` taken out of `counts`: false when none is left to take. */
function takenOut(counts: Counted, line: string): boolean {
  const left = counts.get(line) ?? 0;
  if (left === 0) return false;
  counts.set(line, left - 1);
  return true;
}

/** Whether a line names the role: its name standing alone, never inside a longer name. */
function naming(role: string): (line: string) => boolean {
  const spelled = role.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const alone = new RegExp(`(?<![\\w$])${spelled}(?![\\w$])`);
  return (line) => alone.test(line);
}

/**
 * Item 2: the auditor's grant on every relation and every schema of the committed snapshot, each by the object's
 * owner; the objects they name, as a grant line names an object; and every such line that cannot be read with
 * certainty (item 6).
 */
function theAuditorsGrants(snapshot: readonly string[], auditor: string): { grants: string[]; objects: Set<string>; unread: string[] } {
  const grants: string[] = [];
  const objects = new Set<string>();
  const unread: string[] = [];
  for (const line of snapshot) {
    const granted = GRANTED.find(({ kind }) => line.startsWith(`${kind} `));
    if (granted === undefined) continue;
    const [, name, owner] = granted.shape.exec(line) ?? [];
    if (name === undefined || owner === undefined) {
      unread.push(line);
      continue;
    }
    grants.push(`grant ${granted.kind} ${name} to ${auditor} ${granted.privilege} option f by ${owner} stored`);
    objects.add(`${granted.kind} ${name}`);
  }
  return { grants, objects, unread };
}

/** Item 3: what the separation's text holds of the auditor beside its grants. */
const itsRoleLines = (auditor: string): string[] => [
  `member ${auditor} has postgres admin t inherit f set f by supabase_admin`,
  `power ${auditor} passes-row-security by attribute`,
  `role ${auditor} super f inherit t createrole f createdb f login t replication f bypassrls t connlimit -1 validuntil -`,
];

/** Item 4: what the outside text gains, and all it gains. */
const itsOutsideLines = (auditor: string): string[] => [
  `added row pg_auth_members role membership membership of role postgres in role ${auditor}`,
  `added row pg_authid role ${auditor}`,
];

/** The object a grant line of `default` names, as a grant line names it; nothing for any other line, or one whose name holds a space. */
function objectOfADefault(line: string): string | undefined {
  if (!line.endsWith(DEFAULT)) return undefined;
  const [, kind, name] = GRANT.exec(line) ?? [];
  return kind === undefined || name === undefined ? undefined : `${kind} ${name}`;
}

/** What one text owes the look: the auditor's lines it must hold, exactly; and the objects on which a stored flip is explained — none for the outside text, which loses nothing. */
type Owed = { lines: readonly string[]; flipsOn: ReadonlySet<string> };

/** The lines that break §8.5 in one text, `committed` against `looked`, each said on one line. */
function oneText(which: keyof Texts, committed: readonly string[], looked: readonly string[], owed: Owed, names: (line: string) => boolean): string[] {
  const said: string[] = [];
  for (const line of committed) if (names(line)) said.push(`${which}: the committed text names the auditor: ${line}`);
  const left = counted(committed);
  const gained = looked.filter((line) => !takenOut(left, line));
  const lost = committed.filter((line) => takenOut(left, line));
  const unexplained = counted(gained);
  const inTheLook = counted(looked);
  for (const line of owed.lines) {
    if (!takenOut(unexplained, line) && !inTheLook.has(line)) said.push(`${which}: the auditor's line missing: ${line}`);
  }
  for (const line of lost) {
    const object = objectOfADefault(line);
    if (object !== undefined && owed.flipsOn.has(object) && takenOut(unexplained, `${line.slice(0, -DEFAULT.length)}${STORED}`)) continue;
    said.push(`${which}: gone, and no grant of the auditor's stored it: ${line}`);
  }
  for (const line of gained) {
    if (!takenOut(unexplained, line)) continue;
    said.push(names(line) ? `${which}: names the auditor beyond its own lines: ${line}` : `${which}: added: ${line}`);
  }
  return said;
}

/** §8.5: the lines that break the contract's reading of the looks; none when the look is explained. */
export function theLook(committed: Texts, looked: Texts, auditor: string): string[] {
  const names = naming(auditor);
  const { grants, objects, unread } = theAuditorsGrants(linesOf(committed.snapshot), auditor);
  const owed: Record<keyof Texts, Owed> = {
    snapshot: { lines: grants, flipsOn: objects },
    separation: { lines: [...grants, ...itsRoleLines(auditor)], flipsOn: objects },
    outside: { lines: itsOutsideLines(auditor), flipsOn: new Set() },
  };
  const said = unread.map((line) => `snapshot: a name or an owner the committed text does not let be read with certainty: ${line}`);
  for (const which of ["snapshot", "separation", "outside"] as const) {
    // One by one, never spread into a call's arguments: a look wholly unlike its text is a long list.
    for (const line of oneText(which, linesOf(committed[which]), linesOf(looked[which]), owed[which], names)) said.push(line);
  }
  return said;
}
