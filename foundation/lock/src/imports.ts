// Which files a source reaches by a relative import (SPEC §4): that list decides
// what a lock protects beside the files it was pointed at. Pure — a text goes in.
import { posix } from "node:path";

// `import … from "x"`, `export … from "x"` and `import "x"`, found two ways (SPEC §4, 2026-12-19).
// As one run of text, wherever it stands: between the keyword and the specifier
// stands no quote and no semicolon — one statement at most.
const STATIC_IMPORT = /\b(?:import|export)\b(?:[^"'`;]*?\bfrom)?\s*(["'])([^"'`\n]+)\1/g;
// And as a statement read from its keyword, by `statedInCode` below, over what the
// text spells as code — which is where the run above ends too early: at a comment
// that holds a quote, a semicolon or a backtick, and at a name spelled as a string.

/** One piece of a text's code: a word, a string with its text as it is spelled, or any other single character. */
type Token = { kind: "word" | "string" | "other"; text: string };

const SPACE = /\s/;
const LINE_END = /[\n\r\u2028\u2029]/;
const IN_A_WORD = /[\w$\u0080-\uffff]/;
// After one of these words a `/` opens a regular expression; after any other word it divides.
const BEFORE_AN_EXPRESSION = new Set(["return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await"]);

/**
 * Pure. The code of a source text in the order it is spelled, read in one pass
 * from left to right that knows what it stands in: a line comment and a block
 * comment are passed over; a string is read to its closing quote, an escape and
 * a line continuation in it read as part of it; a template string is passed
 * over as text and each `${…}` in it is read as code, to any depth; a regular
 * expression is passed over. Every character is read once.
 */
function tokensOfCode(source: string): Token[] {
  const tokens: Token[] = [];
  const end = source.length;
  // How many `{` stand open, and at which of those counts each `${` of a template string was opened: its `}` goes back to the text.
  let openBrackets = 0;
  const openTemplates: number[] = [];
  // True after what ends a value — a name, a string, a closing bracket: a `/` after it divides, and opens no regular expression.
  let afterAValue = false;

  /** Where the string opened just before `from` closes, or -1 when its line ends first. */
  const closingQuote = (from: number, quote: string): number => {
    for (let at = from; at < end; at += 1) {
      const char = source[at];
      if (char === quote) return at;
      if (char === "\\") at += source[at + 1] === "\r" && source[at + 2] === "\n" ? 2 : 1;
      else if (char === "\n" || char === "\r") return -1;
    }
    return -1;
  };
  /** The place after the text of a template string read from `from`: after its closing backtick, or after the `${` that opens code inside it. */
  const afterTemplateText = (from: number): number => {
    for (let at = from; at < end; at += 1) {
      const char = source[at];
      if (char === "\\") at += 1;
      else if (char === "`") {
        afterAValue = true;
        return at + 1;
      } else if (char === "$" && source[at + 1] === "{") {
        openTemplates.push(openBrackets);
        afterAValue = false;
        return at + 2;
      }
    }
    return end;
  };
  /** The place after the regular expression opened just before `from` — a `/` inside square brackets does not close it — or the end of its line. */
  const afterRegularExpression = (from: number): number => {
    let inBrackets = false;
    for (let at = from; at < end; at += 1) {
      const char = source[at]!;
      if (char === "\\") at += 1;
      else if (LINE_END.test(char)) return at;
      else if (char === "/" && !inBrackets) return at + 1;
      else if (char === "[" || char === "]") inBrackets = char === "[";
    }
    return end;
  };

  let at = 0;
  while (at < end) {
    const char = source[at]!;
    if (SPACE.test(char)) at += 1;
    else if (source.startsWith("//", at)) {
      while (at < end && !LINE_END.test(source[at]!)) at += 1;
    } else if (source.startsWith("/*", at)) {
      const close = source.indexOf("*/", at + 2);
      at = close < 0 ? end : close + 2;
    } else if (char === '"' || char === "'") {
      const close = closingQuote(at + 1, char);
      tokens.push(close < 0 ? { kind: "other", text: char } : { kind: "string", text: source.slice(at + 1, close) });
      at = close < 0 ? at + 1 : close + 1;
      afterAValue = true;
    } else if (char === "`") {
      tokens.push({ kind: "other", text: char });
      at = afterTemplateText(at + 1);
    } else if (char === "}" && openTemplates[openTemplates.length - 1] === openBrackets) {
      openTemplates.pop();
      at = afterTemplateText(at + 1);
    } else if (char === "/" && !afterAValue) {
      at = afterRegularExpression(at + 1);
      afterAValue = true;
    } else if (IN_A_WORD.test(char)) {
      let stop = at + 1;
      while (stop < end && IN_A_WORD.test(source[stop]!)) stop += 1;
      const text = source.slice(at, stop);
      tokens.push({ kind: "word", text });
      at = stop;
      afterAValue = !BEFORE_AN_EXPRESSION.has(text);
    } else {
      if (char === "{") openBrackets += 1;
      else if (char === "}") openBrackets -= 1;
      tokens.push({ kind: "other", text: char });
      at += 1;
      afterAValue = char === ")" || char === "]" || char === "}";
    }
  }
  return tokens;
}

/**
 * The specifier of the static import or export-from whose keyword is
 * `tokens[keyword]`, or undefined when the keyword starts none. The statement is
 * read as the grammar spells it — `import "x"`, or an optional `type`, a default
 * name, a list in brackets or a `*` with its name, then `from "x"` — and ends at
 * the first token that is none of these.
 */
function specifierStatedAt(tokens: readonly Token[], keyword: number): string | undefined {
  let at = keyword + 1;
  const is = (place: number, kind: Token["kind"], text?: string): boolean => tokens[place]?.kind === kind && (text === undefined || tokens[place]?.text === text);
  /** True, and one token on, when the next token is this one. */
  const reads = (kind: Token["kind"], text?: string): boolean => {
    if (!is(at, kind, text)) return false;
    at += 1;
    return true;
  };
  const anImport = tokens[keyword]?.text === "import";
  if (anImport && is(at, "string")) return tokens[at]?.text;
  // `type` before what is imported — or itself the default name, where `from` or a comma follows it.
  if (is(at, "word", "type") && !is(at + 1, "word", "from") && !is(at + 1, "other", ",")) at += 1;
  const namesADefault = anImport && reads("word");
  if (!namesADefault || reads("other", ",")) {
    if (reads("other", "{")) {
      while (reads("word") || reads("string") || reads("other", ","));
      if (!reads("other", "}")) return undefined;
    } else if (reads("other", "*")) {
      if (reads("word", "as") && !reads("word") && !reads("string")) return undefined;
    } else return undefined;
  }
  return reads("word", "from") && is(at, "string") ? tokens[at]?.text : undefined;
}

/** Pure. The specifier of every static import and export-from whose keyword stands in the code of `source`. */
const statedInCode = (source: string): string[] => {
  const tokens = tokensOfCode(source);
  return tokens.flatMap((token, at) => (token.kind === "word" && (token.text === "import" || token.text === "export") ? (specifierStatedAt(tokens, at) ?? []) : []));
};
// `import("x")`, `vi.mock("x")` and `vi.doMock("x")`: a literal first between the brackets — comments may stand before it.
const LOADED_BY_A_CALL = /\b(?:import|vi\s*\.\s*(?:mock|doMock))\s*\((?:\s|\/\*[\s\S]*?\*\/|\/\/[^\n]*\n)*(["'`])([^"'`$\n]+)\1/g;
// `new URL("x", import.meta.url)`: a file named by its place beside the source, and loaded by no import.
const NAMED_BY_A_URL = /\bnew\s+URL\s*\(\s*(["'`])([^"'`$\n]+)\1\s*,\s*import\s*\.\s*meta\s*\.\s*url\s*\)/g;
// `import.meta.glob`: the files it reaches are listed by the runner when it runs — by nobody before.
// Only a call counts — a type argument may stand before the bracket: the bare words, in a title or a message, reach nothing.
const GLOB = /\bimport\s*\.\s*meta\s*\.\s*glob\s*(?:<[^>()]*>\s*)?\(/;

const isRelative = (specifier: string): boolean => /^\.\.?(?:\/|$)/.test(specifier);
// To a URL every path that does not start at the root or with a scheme is relative, `./` before it or not.
const isRelativeToAUrl = (specifier: string): boolean => !/^(?:\/|[A-Za-z][A-Za-z0-9+.-]*:)/.test(specifier);

const specifiersOf = (source: string, spelling: RegExp): string[] => [...source.matchAll(spelling)].map((match) => match[2] ?? "");

/**
 * Pure. The relative specifiers of one source text: static import, export-from
 * and import for its effect, and a literal given to import(…), vi.mock(…) or
 * vi.doMock(…). A static statement is found two ways, and what either finds is
 * kept. Read from its keyword where the keyword stands in code: whatever its
 * comments hold, and a name in its list spelled as a string. And searched as a
 * run of text with no quote and no semicolon before its specifier, wherever it
 * stands: such a run spelled inside a comment or a string is found too — its
 * path is protected beside the real ones when it resolves under the tests, is
 * a note when it resolves to no file, and refuses the lock when it leaves the
 * tests. A statement that is no such run, spelled inside a comment or a string,
 * is not found. The time grows with the length of the text.
 *
 * Not found: a path not spelled as a literal; `import x = require("x")`;
 * `vi.importActual("x")` and `vi.importMock("x")`; `import("x")` with a comment
 * before its bracket; a relative specifier whose dots or slash are spelled as
 * escapes; a statement the search of a run cannot find, after a regular
 * expression that follows `)`, `]` or `}` and holds a backtick, or a quote on
 * the statement's own line — there the expression is read as a division, and
 * its backtick or quote as the start of a string. A bare specifier is the code
 * under test or the platform, and is not here.
 */
export function relativeImports(source: string): string[] {
  const specifiers = [...specifiersOf(source, STATIC_IMPORT), ...statedInCode(source), ...specifiersOf(source, LOADED_BY_A_CALL)];
  return [...new Set(specifiers.filter(isRelative))];
}

/** The paths a relative specifier may name, in the order the runner tries them (SPEC §10 item 4). */
const asTheRunnerResolves = (spelled: string): string[] => {
  const typed = spelled.replace(/\.(m?)js$/, ".$1ts");
  return [spelled, ...(typed === spelled ? [] : [typed]), `${spelled}.ts`, `${spelled}/index.ts`];
};

/** The tests' own directory: an import is followed while it stays under it. */
export const TESTS_DIRECTORY = "foundation/tests";

/** One relative import, as it is spelled and where. */
export type Spelled = { from: string; specifier: string };

export type Closure = {
  /** Every file reached, the starting files among them. */
  reached: string[];
  /** Every relative import that leaves `foundation/tests/`: a test reaches product code through its package. */
  leaving: Spelled[];
  /** Every relative import that resolves to no file of the tree: nothing of it is protected, and the reader must be told. */
  unresolved: Spelled[];
  /** Every file reached that spells `import.meta.glob`: what it reaches beyond this list cannot be known. */
  globbing: string[];
};

/**
 * Pure. The relative-import closure of `from`. `sourceOf` answers the text of a
 * path, or undefined for a path the tree does not hold. An import is resolved
 * as the runner resolves it; a file named by a URL is followed as it is spelled
 * and only to a file of the tree under `foundation/tests/` — one that is none
 * is no import, and is passed over.
 */
export function importClosure(from: readonly string[], sourceOf: (path: string) => string | undefined): Closure {
  const reached = new Set(from);
  const found: Omit<Closure, "reached"> = { leaving: [], unresolved: [], globbing: [] };
  const unread = from.map((file) => ({ file, source: sourceOf(file) ?? "" }));
  /** True when the tree holds `path`: it is reached, and read once. */
  const follow = (path: string): boolean => {
    const source = reached.has(path) ? undefined : sourceOf(path);
    if (source !== undefined) {
      reached.add(path);
      unread.push({ file: path, source });
    }
    return reached.has(path);
  };
  for (let next = unread.pop(); next !== undefined; next = unread.pop()) {
    const { file, source } = next;
    const spelledFrom = (specifier: string): string => posix.normalize(posix.join(posix.dirname(file), specifier)).replace(/\/$/, "");
    if (GLOB.test(source)) found.globbing.push(file);
    for (const specifier of relativeImports(source)) {
      const spelled = spelledFrom(specifier);
      if (!spelled.startsWith(`${TESTS_DIRECTORY}/`)) found.leaving.push({ from: file, specifier });
      else if (!asTheRunnerResolves(spelled).some(follow)) found.unresolved.push({ from: file, specifier });
    }
    for (const named of specifiersOf(source, NAMED_BY_A_URL).filter(isRelativeToAUrl).map(spelledFrom)) {
      if (named.startsWith(`${TESTS_DIRECTORY}/`)) follow(named);
    }
  }
  return { reached: [...reached], ...found };
}
