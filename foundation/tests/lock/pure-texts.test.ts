import { describe, expect, it } from "vitest";
import { relativeImports, serializeLock, type LockFile } from "@dxb-foundation/lock";

// SPEC §6, the two pure texts: which files a source reaches by a relative
// import — that list decides what a lock protects — and the bytes of a lock
// file. Every source and every expected value below is spelled here.

describe("relativeImports — the relative specifiers of one source text", () => {
  const reached = (source: string): string[] => relativeImports(source).sort();

  it.each([
    ["a static import", 'import { a } from "./a.ts";', ["./a.ts"]],
    ["a default import in single quotes", "import b from '../shared/b.ts';", ["../shared/b.ts"]],
    ["a type import", 'import type { T } from "./types.ts";', ["./types.ts"]],
    ["an import for its effect alone", 'import "./side-effect.ts";', ["./side-effect.ts"]],
    ["an export of everything", 'export * from "./c.ts";', ["./c.ts"]],
    ["an export of names", 'export { d, e as f } from "./d.ts";', ["./d.ts"]],
    ["a dynamic import of a literal", 'const later = await import("./later.ts");', ["./later.ts"]],
    ["an import spread over lines", 'import {\n  one,\n  two,\n} from "./many.ts";', ["./many.ts"]],
    // SPEC §10 item 4: what the runner loads by a literal that is no import statement.
    ["a module mocked by its path", 'vi.mock("./x.ts");', ["./x.ts"]],
    ["a module mocked later, in single quotes", "vi.doMock('./y.ts');", ["./y.ts"]],
    ["a dynamic import with a comment before its literal", 'const z = await import(/* @vite-ignore */ "./z.ts");', ["./z.ts"]],
  ])("%s is reached", (_what, source, expected) => {
    expect(reached(source)).toEqual(expected);
  });

  // An import whose own text holds what ends a plain search — a quote, a semicolon or a backtick in a comment inside
  // its list, a comment between `from` and the path, a name spelled as a string. The first is the one the reading of
  // the foundation's comments found (2026-12-19): a helper reached only so would not have been protected.
  it.each([
    ["an apostrophe in a comment inside a list over lines", 'import {\n a, // the helper\'s own\n b,\n} from "./apos";', ["./apos"]],
    ["an apostrophe in a block comment inside a list", 'import { a /* it\'s */ } from "./block.ts";', ["./block.ts"]],
    ["a semicolon in a comment inside a list", 'import {\n  a, // one; two\n} from "./semicolon.ts";', ["./semicolon.ts"]],
    ["a backtick in a comment inside a list", 'import {\n  a, // `code`\n} from "./backtick.ts";', ["./backtick.ts"]],
    ["a block comment between from and the path", 'import { a } from /* it\'s */ "./after-from.ts";', ["./after-from.ts"]],
    ["a line comment between from and the path", 'import { a } from // the next line\n  "./next-line.ts";', ["./next-line.ts"]],
    ["a comment before the path of an import for its effect", 'import /* for its effect */ "./effect.ts";', ["./effect.ts"]],
    ["an apostrophe in a comment inside an export's list", 'export {\n  a, // it\'s\n} from "./export-apos.ts";', ["./export-apos.ts"]],
    ["a name spelled as a string", 'import { "a-b" as ab } from "./string-name.ts";', ["./string-name.ts"]],
    // Every keyword is looked at on its own: one spelled in a comment does not carry the search past the real import.
    ["an import after a keyword spelled in a comment on its line", '/* export \'a */ import { b, // c\' from "./in-the-comment.ts"\n} from "./real.ts";', ["./in-the-comment.ts", "./real.ts"]],
    ["imports with no semicolons, after a string", 'export const x = "a"\nimport "./side.ts"\nimport c from "./c.ts"', ["./c.ts", "./side.ts"]],
  ])("%s is reached", (_what, source, expected) => {
    expect(reached(source)).toEqual(expected);
  });

  it.each([
    ["a package", 'import { it } from "vitest";'],
    ["a scoped package — the code under test", 'import { decide } from "@dxb-foundation/bench";'],
    ["a built-in", 'import { readFileSync } from "node:fs";'],
    ["a dynamic import of a package", 'const pg = await import("pg");'],
  ])("%s is not a relative import", (_what, source) => {
    expect(reached(source)).toEqual([]);
  });

  it("every relative specifier of a whole file is found, and nothing else", () => {
    const source = [
      'import { describe, expect, it } from "vitest";',
      'import { answer } from "@dxb-foundation/product";',
      'import { doubled } from "../shared/doubled.ts";',
      'import { refusalOf } from "./fixtures/refusal-of.ts";',
      'export { orderedSteps } from "./fixtures/ordered-steps.ts";',
      "",
      'it("loads one more when it runs", async () => {',
      '  const { late } = await import("./fixtures/late.ts");',
      "  expect(late(doubled(answer()))).toBe(refusalOf);",
      "});",
      "",
    ].join("\n");
    expect(reached(source)).toEqual(["../shared/doubled.ts", "./fixtures/late.ts", "./fixtures/ordered-steps.ts", "./fixtures/refusal-of.ts"]);
  });
});

describe("serializeLock — the same lock gives the same bytes", () => {
  const A = "foundation/tests/subject/a.test.ts";
  const B = "foundation/tests/subject/b.test.ts";

  const written: LockFile = {
    format: 1,
    piece: "piece-a",
    dirs: ["foundation/tests/subject", "foundation/tests/another"],
    config: "foundation/tests/vitest.config.ts",
    protected: { [B]: "b".repeat(40), [A]: "a".repeat(40), "pnpm-lock.yaml": "c".repeat(40) },
    scripts: { "foundation:verify": "node verify", "foundation:lock": "node lock" },
    cases: [
      { file: B, suite: ["outer"], name: "second", count: 1 },
      { file: A, suite: ["outer", "inner"], name: "first", count: 2 },
      { file: A, suite: [], name: "zeroth", count: 1 },
    ],
  };

  /** The same lock, every key and every list in another order. */
  const shuffled: LockFile = {
    cases: [written.cases[2]!, written.cases[0]!, written.cases[1]!],
    scripts: { "foundation:lock": "node lock", "foundation:verify": "node verify" },
    protected: { "pnpm-lock.yaml": "c".repeat(40), [A]: "a".repeat(40), [B]: "b".repeat(40) },
    config: "foundation/tests/vitest.config.ts",
    dirs: ["foundation/tests/another", "foundation/tests/subject"],
    piece: "piece-a",
    format: 1,
  };

  it("does not depend on the order its keys and lists were given in", () => {
    expect(serializeLock(shuffled)).toBe(serializeLock(written));
  });

  it("is JSON of the same lock, indented by two spaces, ending in exactly one newline", () => {
    const text = serializeLock(written);
    expect(text.endsWith("}\n")).toBe(true);
    expect(text.endsWith("\n\n")).toBe(false);
    expect(text).toContain('\n  "piece": "piece-a"');
    const read = JSON.parse(text) as LockFile;
    expect(read.piece).toBe("piece-a");
    expect(read.protected).toEqual(written.protected);
    expect(read.scripts).toEqual(written.scripts);
    expect(read.cases).toHaveLength(3);
    expect(read.cases).toEqual(expect.arrayContaining(written.cases));
  });

  it("writes the protected paths and the directories in order", () => {
    const read = JSON.parse(serializeLock(written)) as LockFile;
    expect(Object.keys(read.protected)).toEqual([A, B, "pnpm-lock.yaml"]);
    expect(read.dirs).toEqual(["foundation/tests/another", "foundation/tests/subject"]);
  });

  it("a different lock gives different bytes", () => {
    const other: LockFile = { ...written, protected: { ...written.protected, [A]: "d".repeat(40) } };
    expect(serializeLock(other)).not.toBe(serializeLock(written));
  });
});

// Piece 13 SPEC §5.2 and §5.5 "The pure text": the record of a lock made anew
// on purpose. A lock small enough that its whole text is spelled here.
describe("serializeLock — the record of a lock made anew", () => {
  const TEST = "foundation/tests/subject/a.test.ts";
  const ID = "0123456789abcdef0123456789abcdef01234567";
  const FIRST = "the lock commit was pushed with an evidence log";
  const SECOND = "again: made anew a second time";

  const small: LockFile = {
    format: 1,
    piece: "piece-a",
    dirs: ["foundation/tests/subject"],
    config: "foundation/tests/vitest.config.ts",
    protected: { [TEST]: ID },
    scripts: { "foundation:lock": "node lock" },
    cases: [{ file: TEST, suite: ["outer"], name: "first", count: 1 }],
  };

  /** Its text up to the last case: the same whether it was made anew or not. */
  const UP_TO_THE_LAST_CASE = [
    "{",
    '  "format": 1,',
    '  "piece": "piece-a",',
    '  "dirs": [',
    '    "foundation/tests/subject"',
    "  ],",
    '  "config": "foundation/tests/vitest.config.ts",',
    '  "protected": {',
    '    "foundation/tests/subject/a.test.ts": "0123456789abcdef0123456789abcdef01234567"',
    "  },",
    '  "scripts": {',
    '    "foundation:lock": "node lock"',
    "  },",
    '  "cases": [',
    "    {",
    '      "file": "foundation/tests/subject/a.test.ts",',
    '      "suite": [',
    '        "outer"',
    "      ],",
    '      "name": "first",',
    '      "count": 1',
    "    }",
  ];
  const NEVER_MADE_ANEW = [...UP_TO_THE_LAST_CASE, "  ]", "}", ""].join("\n");
  const MADE_ANEW_TWICE = [
    ...UP_TO_THE_LAST_CASE,
    "  ],",
    '  "remade": [',
    '    "the lock commit was pushed with an evidence log",',
    '    "again: made anew a second time"',
    "  ]",
    "}",
    "",
  ].join("\n");

  it("a lock without the record → no remade key: the very text the tool wrote before piece 13", () => {
    expect(serializeLock(small)).toBe(NEVER_MADE_ANEW);
  });

  it("a lock made anew twice, its reasons not in sorted order → remade the last key, after cases, the reasons in the order given", () => {
    expect(serializeLock({ ...small, remade: [FIRST, SECOND] })).toBe(MADE_ANEW_TWICE);
  });

  it("the record given before every other key → still written last", () => {
    const recordFirst: LockFile = {
      remade: [FIRST, SECOND],
      cases: small.cases,
      scripts: small.scripts,
      protected: small.protected,
      config: small.config,
      dirs: small.dirs,
      piece: small.piece,
      format: 1,
    };
    expect(serializeLock(recordFirst)).toBe(MADE_ANEW_TWICE);
  });

  it("the same reasons in the other order → other bytes: the one list of a lock whose order is its meaning is never sorted", () => {
    expect(serializeLock({ ...small, remade: [SECOND, FIRST] })).not.toBe(serializeLock({ ...small, remade: [FIRST, SECOND] }));
  });

  it("a reason given twice stands twice: the reasons are kept as given, not made a set", () => {
    const tail = ["  ],", '  "remade": [', '    "the same reason",', '    "the same reason"', "  ]", "}", ""].join("\n");
    expect(serializeLock({ ...small, remade: ["the same reason", "the same reason"] })).toBe(`${UP_TO_THE_LAST_CASE.join("\n")}\n${tail}`);
  });
});
