// How piece 19's T4.10 reads a file of the chain (its SPEC §2 decision 19, §5 T4.10): as the server reads a name, not
// as a line of text spells one. A text is taken apart the way the server's own reader takes it: a `--` comment to the
// line's end and a `/* … */` comment, which nests, are dropped; a word is folded to small letters; a name in double
// quotes is taken as written, `""` one quote; and nothing but white space and comments need stand between a name, its
// dot and the next name. So os.events, OS.Events, "os"."events", os . events and os/* */./* */events are one name.
// A string — in single quotes, behind E, or between dollar tags, a function's body among them — is read again as code
// of its own, as far as it goes: a statement held in a literal is found, and one cut off inside a literal is read up
// to the cut — a verb in one literal and its relation in the next are not put together, which is why a file that runs
// what it builds is refused whole. Three things are asked of a text and nothing else: by which verbs it writes rows
// into a relation, how often it calls a routine, and whether it runs what it builds. A name left bare is taken for the
// one asked: the reading cannot know the path a name is looked up on, and is closed there. A pure function over a
// text: nothing is opened, nothing connected. The tests' other reader (passes/fixtures/the-statements-of-a-file.ts)
// cuts a file into statements and refuses a text the server would refuse; this one must read on through half a one.

/** A relation or a routine by its schema and its name — the name a pattern where several are meant, a day's partition among them. */
export type Named = readonly [schema: string, name: string | RegExp];

/** One piece of a text: a name — a word folded, or a quoted name as written; a mark — any other character; a string, its content read as code again; or a name in Unicode escapes, which is not read. */
type Piece = { kind: "name" | "mark"; said: string } | { kind: "string"; code: Piece[] } | { kind: "escaped" };

const BLANK = /[ \t\n\r\f\v]/;
// A name begins with a letter, an underscore or any character beyond ASCII, and goes on with digits and `$` as well.
const NAME_STARTS = /[A-Za-z_\u0080-\uffff]/;
const NAME_GOES_ON = /[A-Za-z0-9_$\u0080-\uffff]/;
// A dollar quote's tag: `$$`, or `$` and a name without `$`, then `$`. A `$` and digits is a parameter, no quote.
const TAG = /^\$(?:[A-Za-z_\u0080-\uffff][A-Za-z0-9_\u0080-\uffff]*)?\$/;

/** Where a quoted run that opens at `start` closes — the quote itself — or the text's end: a doubled quote is one; behind E a backslash takes the next character. */
function closingOf(text: string, start: number, quote: "'" | '"', backslashes: boolean): number {
  for (let at = start + 1; at < text.length; at += 1) {
    if (backslashes && text[at] === "\\") at += 1;
    else if (text[at] === quote) {
      if (text[at + 1] !== quote) return at;
      at += 1;
    }
  }
  return text.length;
}

/** Where a block comment that opens at `start` ends — past its own closing, the comments it nests counted — or the text's end. */
function afterBlockComment(text: string, start: number): number {
  let depth = 0;
  for (let at = start; at < text.length; at += 1) {
    if (text.startsWith("/*", at)) {
      depth += 1;
      at += 1;
    } else if (text.startsWith("*/", at)) {
      depth -= 1;
      at += 1;
      if (depth === 0) return at + 1;
    }
  }
  return text.length;
}

/** The pieces of a text, white space and comments left out. A run the text does not close — a string, a comment, a quoted name — goes to its end: half a statement is read as far as it goes. */
function piecesOf(text: string): Piece[] {
  const pieces: Piece[] = [];
  let at = 0;
  /** A string of this content, read again as code; the reading goes on at `next`. */
  const aString = (content: string, next: number): void => {
    pieces.push({ kind: "string", code: piecesOf(content) });
    at = next;
  };
  /** The string in single quotes that opens at `opens`, a doubled quote made one. */
  const quoted = (opens: number, backslashes: boolean): void => {
    const closes = closingOf(text, opens, "'", backslashes);
    aString(text.slice(opens + 1, closes).replaceAll("''", "'"), closes + 1);
  };
  while (at < text.length) {
    const char = text[at] as string;
    if (BLANK.test(char)) at += 1;
    else if (text.startsWith("--", at)) {
      const ends = text.slice(at).search(/[\n\r]/);
      at = ends < 0 ? text.length : at + ends;
    } else if (text.startsWith("/*", at)) at = afterBlockComment(text, at);
    else if (char === "'") quoted(at, false);
    else if (char === '"') {
      const closes = closingOf(text, at, '"', false);
      pieces.push({ kind: "name", said: text.slice(at + 1, closes).replaceAll('""', '"') });
      at = closes + 1;
    } else if (char === "$" && TAG.test(text.slice(at))) {
      const tag = (TAG.exec(text.slice(at)) as RegExpExecArray)[0];
      const closes = text.indexOf(tag, at + tag.length);
      if (closes < 0) aString(text.slice(at + tag.length), text.length);
      else aString(text.slice(at + tag.length, closes), closes + tag.length);
    } else if (NAME_STARTS.test(char)) {
      let to = at + 1;
      while (to < text.length && NAME_GOES_ON.test(text[to] as string)) to += 1;
      const word = text.slice(at, to).replace(/[A-Z]/g, (letter) => letter.toLowerCase());
      // A string's prefix: E'…' reads backslashes; B'…', X'…', N'…' and U&'…' are read as a plain string. U&"…" is a name
      // in Unicode escapes: it is not read, and is said as that.
      if (text[to] === "'" && ["e", "b", "x", "n"].includes(word)) quoted(to, word === "e");
      else if (word === "u" && text.startsWith("&'", to)) quoted(to + 1, false);
      else if (word === "u" && text.startsWith('&"', to)) {
        pieces.push({ kind: "escaped" });
        at = closingOf(text, to + 1, '"', false) + 1;
      } else {
        pieces.push({ kind: "name", said: word });
        at = to;
      }
    } else {
      pieces.push({ kind: "mark", said: char });
      at += 1;
    }
  }
  return pieces;
}

/** A text's code and the code of every string inside it, each a run of pieces of its own: no statement runs from one into another. */
const runsOf = (pieces: readonly Piece[]): (readonly Piece[])[] => [pieces, ...pieces.flatMap((piece) => (piece.kind === "string" ? runsOf(piece.code) : []))];

/** What is asked of one place of a text's code: a run, and an index into it. */
type Holds = (run: readonly Piece[], at: number) => boolean;

/** At how many places of a text's code `holds` is true, asked of every place of every run. */
const placesWhere = (text: string, holds: Holds): number =>
  runsOf(piecesOf(text)).reduce((places, run) => places + run.filter((_, at) => holds(run, at)).length, 0);

const isName = (piece: Piece | undefined, said: string): boolean => piece?.kind === "name" && piece.said === said;
const isMark = (piece: Piece | undefined, said: string): boolean => piece?.kind === "mark" && piece.said === said;

/** The dotted name that begins at `at` — its parts, and where the run goes on after it — or nothing where no name begins there. */
function nameAt(run: readonly Piece[], at: number): { parts: string[]; next: number } | undefined {
  const parts: string[] = [];
  let next = at;
  for (let piece = run[next]; piece?.kind === "name"; piece = run[next]) {
    parts.push(piece.said);
    next += 1;
    if (!isMark(run[next], ".") || run[next + 1]?.kind !== "name") break;
    next += 1;
  }
  return parts.length === 0 ? undefined : { parts, next };
}

/** Whether the parts of a name say the thing asked: its own name last and, where a schema is said at all, its schema before it — the database before that or not. A name left bare is taken for it. */
const says = ([schema, name]: Named, parts: readonly string[]): boolean => {
  const last = parts.at(-1) ?? "";
  return (typeof name === "string" ? last === name : name.test(last)) && (parts.length === 1 || parts.at(-2) === schema);
};

/** A relation as a statement that writes names one from `at` on — `<name>`, `only <name>` or `only (<name>)`. */
function relationAt(run: readonly Piece[], at: number): { parts: string[]; next: number } | undefined {
  if (!isName(run[at], "only")) return nameAt(run, at);
  if (!isMark(run[at + 1], "(")) return nameAt(run, at + 1);
  const named = nameAt(run, at + 2);
  return named !== undefined && isMark(run[named.next], ")") ? { parts: named.parts, next: named.next + 1 } : named;
}

/** The relations a list names from `at` on, each as `relationAt` reads one, a `*` after it or not, commas between. */
function relationsListedAt(run: readonly Piece[], at: number): string[][] {
  const listed: string[][] = [];
  for (let from = at; ; ) {
    const named = relationAt(run, from);
    if (named === undefined) return listed;
    listed.push(named.parts);
    const after = isMark(run[named.next], "*") ? named.next + 1 : named.next;
    if (!isMark(run[after], ",")) return listed;
    from = after + 1;
  }
}

/** Past the brackets that open at `at`, the ones inside them matched — or `at` itself where none opens there. */
function pastBrackets(run: readonly Piece[], at: number): number {
  if (!isMark(run[at], "(")) return at;
  for (let depth = 0, next = at; next < run.length; next += 1) {
    if (isMark(run[next], "(")) depth += 1;
    if (isMark(run[next], ")")) depth -= 1;
    if (depth === 0) return next + 1;
  }
  return run.length;
}

const theOne = (named: { parts: string[] } | undefined): string[][] => (named === undefined ? [] : [named.parts]);

/**
 * Every way a statement writes rows, by its verb: the relations it names to write into, read from the piece after the
 * verb — insert into, update, delete from, merge into, truncate [table] with its list, copy [binary] … [(columns)]
 * from. A verb that is followed by nothing of its form — `before update or delete`, `for update of`, `do update set`,
 * `copy … to` — names none.
 */
const WAYS_OF_WRITING: Readonly<Record<string, (run: readonly Piece[], at: number) => string[][]>> = {
  insert: (run, at) => (isName(run[at], "into") ? theOne(nameAt(run, at + 1)) : []),
  update: (run, at) => theOne(relationAt(run, at)),
  delete: (run, at) => (isName(run[at], "from") ? theOne(relationAt(run, at + 1)) : []),
  merge: (run, at) => (isName(run[at], "into") ? theOne(relationAt(run, at + 1)) : []),
  truncate: (run, at) => relationsListedAt(run, isName(run[at], "table") ? at + 1 : at),
  copy: (run, at) => {
    const named = nameAt(run, isName(run[at], "binary") ? at + 1 : at);
    return named !== undefined && isName(run[pastBrackets(run, named.next)], "from") ? [named.parts] : [];
  },
};

/** The verbs by which the text's code writes rows into the relation, in the order of the ways above — none where it writes none. */
export const verbsWriting = (text: string, relation: Named): string[] =>
  Object.entries(WAYS_OF_WRITING)
    .filter(([verb, written]) => placesWhere(text, (run, at) => isName(run[at], verb) && written(run, at + 1).some((parts) => says(relation, parts))) > 0)
    .map(([verb]) => verb);

/** Whether a name that says the routine begins at `at` — not in the middle of a longer one — with an opening bracket after it. */
const calledAt = (run: readonly Piece[], at: number, routine: Named): boolean => {
  const named = isMark(run[at - 1], ".") ? undefined : nameAt(run, at);
  return named !== undefined && says(routine, named.parts) && isMark(run[named.next], "(");
};

/** How many times the text's code calls the routine: its name, then an opening bracket — its own making, a grant on it and a comment on it among them. */
export const callsOf = (text: string, routine: Named): number => placesWhere(text, (run, at) => calledAt(run, at, routine));

/** pg_catalog's routines that build a statement or run a text as a query — format; query_to_xml and ts_stat, in whose text a function called wrote its row (measured on the bench, 2026-12-14). */
const BUILD_OR_RUN_A_TEXT = ["format", "query_to_xml", "ts_stat"];

/**
 * What the reading of names cannot follow, each by the word it is said with: `execute` — PL/pgSQL's, which runs a text
 * built at run time; every `execute` but a privilege's, `execute on …` — a call of a routine above, `<its name>(`, and
 * `U&"`, a name spelled in Unicode escapes.
 */
const NOT_FOLLOWED: readonly (readonly [said: string, holds: Holds])[] = [
  ["execute", (run, at) => isName(run[at], "execute") && !isName(run[at + 1], "on")],
  ...BUILD_OR_RUN_A_TEXT.map((routine): readonly [string, Holds] => [`${routine}(`, (run, at) => calledAt(run, at, ["pg_catalog", routine])]),
  ['U&"', (run, at) => run[at]?.kind === "escaped"],
];

/** What of the text's code runs a statement built at run time or is spelled past the reading, each said once — none for a text the reading follows whole. */
export const builtAtRunTime = (text: string): string[] => NOT_FOLLOWED.filter(([, holds]) => placesWhere(text, holds) > 0).map(([said]) => said);
