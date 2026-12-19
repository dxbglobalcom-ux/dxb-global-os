import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { relativeImports } from "@dxb-foundation/lock";

// SPEC §4 and §10 item 4: what a lock protects is never less than what the tests reach. The lock searches the text
// (§1: Node's built-ins only, no dependency at run time); TypeScript's parser, here in the tests alone, is the judge
// of what a source imports. The search may find more — an import spelled in a comment or a string — never less. Texts
// spelled here are read by both first, each with what the judge must read in it; then every .ts file of the tests' tree.

/** `foundation/tests/`, found from this file's place: the tree being run — under the lock's judge, its copy of it. */
const TESTS = fileURLToPath(new URL("../", import.meta.url));

/** The relative specifiers TypeScript's parser finds: static imports and exports, `import x = require(…)`, and a literal given to `import(…)`, `vi.mock(…)` or `vi.doMock(…)`. */
function asTheParserReadsIt(source: string): string[] {
  const file = ts.createSourceFile("source.ts", source, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
  const literal = (node: ts.Node | undefined): string[] =>
    node !== undefined && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? [node.text] : [];
  const loadedByACall = (call: ts.CallExpression): boolean => {
    const callee = call.expression;
    if (callee.kind === ts.SyntaxKind.ImportKeyword) return true;
    return ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression) && callee.expression.text === "vi" && ["mock", "doMock"].includes(callee.name.text);
  };
  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) found.push(...literal(node.moduleSpecifier));
    else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) found.push(...literal(node.moduleReference.expression));
    else if (ts.isCallExpression(node) && loadedByACall(node)) found.push(...literal(node.arguments[0]));
    ts.forEachChild(node, visit);
  };
  visit(file);
  return [...new Set(found.filter((specifier) => /^\.\.?(?:\/|$)/.test(specifier)))].sort();
}

/** Every `.ts` file under `foundation/tests/`, outside a `node_modules`, as a path from it. */
function everyTypeScriptFile(): string[] {
  const found: string[] = [];
  const walk = (directory: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.name === "node_modules") continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile() && entry.name.endsWith(".ts")) found.push(relative(TESTS, path).split(sep).join("/"));
    }
  };
  walk(TESTS);
  return found.sort();
}

describe("relativeImports finds every relative import TypeScript's parser finds (SPEC §4, §10 item 4)", () => {
  it.each<[string, string, string[]]>([
    ["an apostrophe in a comment inside a list over lines", 'import {\n a, // the helper\'s own\n b,\n} from "./apos";', ["./apos"]],
    [
      "an import in a string and one in a comment are none; the real one is",
      'const said = \'import { a } from "./in-a-string.ts";\';\n// import { b } from "./in-a-comment.ts";\nimport { c } from "./c.ts";',
      ["./c.ts"],
    ],
    ["a module mocked, one loaded later, one exported", 'vi.mock("./m.ts");\nconst d = await import("./d.ts");\nexport * from "./e.ts";', ["./d.ts", "./e.ts", "./m.ts"]],
    ["a package and a built-in are not relative", 'import { it } from "vitest";\nimport { readFileSync } from "node:fs";', []],
    // The three the blind readings of 2026-12-19 found missed.
    ["a name spelled as a string continued over a line", 'import { "fo\\\no" as foo } from "./helper.ts";', ["./helper.ts"]],
    ["a comment before a path that holds an apostrophe", 'import /* shared fixture */ "./owner\'s-helper.ts";', ["./owner's-helper.ts"]],
    ["an import for its effect with a comment and no semicolon, before another import", 'import /* for its effect */ "./effect.ts"\nimport c from "./c.ts"', ["./c.ts", "./effect.ts"]],
  ])("the judge reads what is spelled here, and the search finds each of them — %s", (_what, source, expected) => {
    expect(asTheParserReadsIt(source)).toEqual(expected);
    expect(relativeImports(source)).toEqual(expect.arrayContaining(expected));
  });

  // SPEC §10, the limits of 2026-12-19: the search does not find this one. The judge does, so the tree case below is
  // red on the first file of the tests that spells it.
  it("the judge reads a module required by an import", () => {
    expect(asTheParserReadsIt('import f = require("./f.ts");')).toEqual(["./f.ts"]);
  });

  it("the tree: in every .ts file of foundation/tests/, each relative import the parser finds is found by the search", () => {
    const files = everyTypeScriptFile();
    const read = files.map((file) => {
      const source = readFileSync(join(TESTS, file), "utf8");
      return { file, parsed: asTheParserReadsIt(source), searched: new Set(relativeImports(source)) };
    });
    const missed = read.flatMap(({ file, parsed, searched }) => parsed.filter((specifier) => !searched.has(specifier)).map((specifier) => `${file}: ${specifier}`));
    expect(missed).toEqual([]);
    // Not a vacuous pass: the tree read is the tests' own, this file among it, and the parser found imports in it.
    expect(files).toContain("lock/imports-as-the-parser-reads-them.test.ts");
    expect(read.filter(({ parsed }) => parsed.length > 0).length).toBeGreaterThan(1);
  });
});
