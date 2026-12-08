// Piece 14's SPEC §6.3 item 4 (Fable B3): what a function file holds beyond its function. Its statements are read as the
// server reads where one ends — by dollar-quote tags, string literals, quoted names and comments, never by a guess —
// and every statement after the function's own must be a revoke, a grant or a comment on that function alone. The
// reader lives in the tests: the runner holds no statement splitter (SPEC §6.3 item 4 — product code would carry a
// false refusal of its own). A text it cannot read, a body that is not dollar-quoted, and any statement it does not
// know are red.

/**
 * One piece of a text: a word — an unquoted name or key word, its ASCII letters folded to lower case as the server
 * folds them; a quoted name — its text, a doubled quote made one; a string — a literal or a dollar-quoted text, what
 * it holds not read; or a mark — any other character, the semicolon that ends a statement among them.
 */
type Piece = { kind: "word" | "name" | "string" | "mark"; text: string; from: number; to: number };

/** A text the reader cannot read to its end: the server would refuse it as well. */
class Unreadable extends Error {}

const BLANK = /[ \t\n\r\f\v]/;
// A name begins with a letter, an underscore or any character beyond ASCII, and goes on with digits and `$` as well.
const NAME_STARTS = /[A-Za-z_\u0080-￿]/;
const NAME_GOES_ON = /[A-Za-z0-9_$\u0080-￿]/;
// A dollar quote's tag: `$$`, or `$` and a name without `$`, then `$`. A `$` and digits is a parameter, no quote.
const TAG = /^\$(?:[A-Za-z_\u0080-￿][A-Za-z0-9_\u0080-￿]*)?\$/;

const foldedAscii = (text: string): string => text.replace(/[A-Z]/g, (letter) => letter.toLowerCase());

/** Where a quoted run that opens at `start` ends: a doubled quote is one; in an E'…' string a backslash takes the next character. */
function afterQuoted(text: string, start: number, quote: "'" | '"', backslashes: boolean): number {
  for (let at = start + 1; at < text.length; at += 1) {
    if (backslashes && text[at] === "\\") at += 1;
    else if (text[at] === quote) {
      if (text[at + 1] !== quote) return at + 1;
      at += 1;
    }
  }
  throw new Unreadable(`it ends inside ${quote === "'" ? "a string" : "a quoted name"}`);
}

/** Where a block comment that opens at `start` ends: block comments nest, as the server reads them. */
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
  throw new Unreadable("it ends inside a comment");
}

/** Where a line comment that opens at `start` ends: at a line feed or a carriage return, as the server ends it. */
function afterLineComment(text: string, start: number): number {
  const ends = [text.indexOf("\n", start), text.indexOf("\r", start)].filter((at) => at >= 0);
  return ends.length === 0 ? text.length : Math.min(...ends);
}

/** The pieces of a text, white space and comments left out. Throws Unreadable for a text that ends inside a run. */
function piecesOf(text: string): Piece[] {
  const pieces: Piece[] = [];
  let at = 0;
  const take = (kind: Piece["kind"], to: number, said = text.slice(at, to)): void => {
    pieces.push({ kind, text: said, from: at, to });
    at = to;
  };
  while (at < text.length) {
    const char = text[at] as string;
    if (BLANK.test(char)) at += 1;
    else if (text.startsWith("--", at)) at = afterLineComment(text, at);
    else if (text.startsWith("/*", at)) at = afterBlockComment(text, at);
    else if (char === "'") take("string", afterQuoted(text, at, "'", false));
    else if (char === '"') {
      const to = afterQuoted(text, at, '"', false);
      take("name", to, text.slice(at + 1, to - 1).replaceAll('""', '"'));
    } else if (char === "$" && TAG.test(text.slice(at))) {
      const tag = (TAG.exec(text.slice(at)) as RegExpExecArray)[0];
      const closing = text.indexOf(tag, at + tag.length);
      if (closing < 0) throw new Unreadable(`it ends inside the dollar quote ${tag}`);
      take("string", closing + tag.length);
    } else if (NAME_STARTS.test(char)) {
      let to = at + 1;
      while (to < text.length && NAME_GOES_ON.test(text[to] as string)) to += 1;
      const word = foldedAscii(text.slice(at, to));
      // A string's prefix: E'…' reads backslashes; B'…', X'…' and N'…' are read as a plain string; U&'…' too, and
      // U&"…" as a quoted name.
      if (text[to] === "'" && ["e", "b", "x", "n"].includes(word)) take("string", afterQuoted(text, to, "'", word === "e"));
      else if (word === "u" && text.startsWith("&'", to)) take("string", afterQuoted(text, to + 1, "'", false));
      else if (word === "u" && text.startsWith('&"', to)) take("name", afterQuoted(text, to + 1, '"', false));
      else take("word", to, word);
    } else take("mark", at + 1);
  }
  return pieces;
}

/** One statement: its pieces, and its text as the file holds it — from its first piece to its last, white space made one space. */
type Statement = { pieces: Piece[]; text: string };

/** The statements of a text, each ended by a semicolon or by the text's end; a statement of nothing is none. */
export function statementsOf(text: string): Statement[] {
  const statements: Statement[] = [];
  let pieces: Piece[] = [];
  const end = (): void => {
    const [first] = pieces;
    const last = pieces.at(-1);
    if (first !== undefined && last !== undefined) statements.push({ pieces, text: text.slice(first.from, last.to).replace(/\s+/g, " ") });
    pieces = [];
  };
  for (const piece of piecesOf(text)) {
    if (piece.kind === "mark" && piece.text === ";") end();
    else pieces.push(piece);
  }
  end();
  return statements;
}

/** A reading of one statement's pieces, front to back: each step takes what it asks for, or takes nothing and says no. */
class Reading {
  private at = 0;
  private readonly pieces: readonly Piece[];

  constructor(pieces: readonly Piece[]) {
    this.pieces = pieces;
  }

  /** The next piece is a word, one of these when any is given. */
  word(...words: string[]): boolean {
    const piece = this.pieces[this.at];
    if (piece?.kind !== "word" || (words.length > 0 && !words.includes(piece.text))) return false;
    this.at += 1;
    return true;
  }

  /** The next piece is this mark. */
  mark(mark: string): boolean {
    const piece = this.pieces[this.at];
    if (piece?.kind !== "mark" || piece.text !== mark) return false;
    this.at += 1;
    return true;
  }

  /** The next piece is a word or a quoted name that says `text`. */
  says(text: string): boolean {
    const piece = this.pieces[this.at];
    if ((piece?.kind !== "word" && piece?.kind !== "name") || piece.text !== text) return false;
    this.at += 1;
    return true;
  }

  /** The next piece is a string. */
  string(): boolean {
    if (this.pieces[this.at]?.kind !== "string") return false;
    this.at += 1;
    return true;
  }

  /** `(`, anything, its own `)`: a function's arguments, brackets inside them matched. */
  brackets(): boolean {
    if (!this.mark("(")) return false;
    for (let depth = 1; this.at < this.pieces.length; this.at += 1) {
      const piece = this.pieces[this.at] as Piece;
      if (piece.kind === "mark" && piece.text === "(") depth += 1;
      if (piece.kind === "mark" && piece.text === ")") depth -= 1;
      if (depth === 0) {
        this.at += 1;
        return true;
      }
    }
    return false;
  }

  /** A role as GRANT and REVOKE name one: a name, PUBLIC and the current-role words among them, `group` before it allowed. */
  role(): boolean {
    this.word("group");
    const piece = this.pieces[this.at];
    if (piece?.kind !== "word" && piece?.kind !== "name") return false;
    this.at += 1;
    return true;
  }

  /** One role or more, by commas. */
  roles(): boolean {
    if (!this.role()) return false;
    while (this.mark(",")) if (!this.role()) return false;
    return true;
  }

  /** Every piece has been read. */
  done(): boolean {
    return this.at === this.pieces.length;
  }
}

/** `function os.<name>(…)`: the file's own function, by its name, with its schema; its arguments are not read. */
const itsFunction = (reading: Reading, name: string): boolean =>
  reading.word("function") && reading.says("os") && reading.mark(".") && reading.says(name) && reading.brackets();

/** A function's privileges as GRANT and REVOKE say them: ALL [PRIVILEGES], or EXECUTE. */
function privileges(reading: Reading): boolean {
  if (!reading.word("all")) return reading.word("execute");
  reading.word("privileges");
  return true;
}

/** `grant <privileges> on function os.<name>(…) to <roles> [with grant option] [granted by <role>]`. */
function aGrantOnIt(reading: Reading, name: string): boolean {
  if (!(reading.word("grant") && privileges(reading) && reading.word("on") && itsFunction(reading, name) && reading.word("to") && reading.roles())) return false;
  if (reading.word("with") && !(reading.word("grant") && reading.word("option"))) return false;
  if (reading.word("granted") && !(reading.word("by") && reading.role())) return false;
  return reading.done();
}

/** `revoke [grant option for] <privileges> on function os.<name>(…) from <roles> [granted by <role>] [cascade | restrict]`. */
function aRevokeOnIt(reading: Reading, name: string): boolean {
  if (!reading.word("revoke")) return false;
  if (reading.word("grant") && !(reading.word("option") && reading.word("for"))) return false;
  if (!(privileges(reading) && reading.word("on") && itsFunction(reading, name) && reading.word("from") && reading.roles())) return false;
  if (reading.word("granted") && !(reading.word("by") && reading.role())) return false;
  reading.word("cascade", "restrict");
  return reading.done();
}

/** `comment on function os.<name>(…) is <a string | null>`. */
const aCommentOnIt = (reading: Reading, name: string): boolean =>
  reading.word("comment") && reading.word("on") && itsFunction(reading, name) && reading.word("is") && (reading.string() || reading.word("null")) && reading.done();

/** `create or replace function os.<name>(` — the head of the function's own statement; the rest of it is its own. */
const itsOwnStatement = (reading: Reading, name: string): boolean =>
  reading.word("create") && reading.word("or") && reading.word("replace") && reading.word("function") && reading.says("os") && reading.mark(".") && reading.says(name) && reading.mark("(");

/**
 * What a function file of this name holds that is not its function's — none when it holds its function's own statement
 * first and after it nothing but revokes, grants and comments on that function alone. One line each, written for a
 * reader: `statement <n> is not …: <its text>`; or why the text cannot be read at all.
 */
export function whatTheFileHolds(name: string, text: string): string[] {
  let statements: Statement[];
  try {
    statements = statementsOf(text);
  } catch (failure) {
    if (failure instanceof Unreadable) return [`the text cannot be read: ${failure.message}`];
    throw failure;
  }
  const [own, ...rest] = statements;
  if (own === undefined) return ["it holds no statement"];
  const said: string[] = [];
  if (!itsOwnStatement(new Reading(own.pieces), name)) said.push(`statement 1 is not create or replace function os.${name}(…): ${own.text}`);
  rest.forEach((statement, at) => {
    const known = [aRevokeOnIt, aGrantOnIt, aCommentOnIt].some((form) => form(new Reading(statement.pieces), name));
    if (!known) said.push(`statement ${at + 2} is not a revoke, a grant or a comment on os.${name}(…): ${statement.text}`);
  });
  return said;
}
