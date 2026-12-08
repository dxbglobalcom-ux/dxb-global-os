import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { packageSources, sourcesNotTypechecked, typeScriptFilesOf } from "./fixtures/package-sources.ts";

// Piece 14's SPEC §6.2 item 6 (Fable B7, Sol A1): every package of the foundation is typechecked — every directory
// `foundation/*/src` of the tree is named by `foundation/tsconfig.json`'s `include` as TypeScript reads it: each `.ts`
// file under it is among the files TypeScript's own reading of that config includes. The config lists the packages by
// hand and is a protected path of the locks; a package added beside them and left out would be run — Node strips its
// types — and never checked, while step 01 stays green. The reader is seen to work first, on trees written here; then
// it reads the tree.

/** `foundation/`, found from this file's place: the tree being run — under the lock's judge, its copy of it. */
const foundation = fileURLToPath(new URL("../../", import.meta.url));

/** Stage 0's packages, written out: the tree must hold each, each with files to check. */
const STAGE_ZERO = ["additions/src", "bench/src", "bench-command/src", "chain/src", "clock/src", "lock/src", "seat/src"];

const scratch = mkdtempSync(join(tmpdir(), "dxb-foundation-packages-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

let trees = 0;
/** A tree written here: its `tsconfig.json` with this `include`, and these files, each one line of TypeScript. */
function aTree(include: string[], files: string[]): string {
  trees += 1;
  const root = join(scratch, `tree-${trees}`);
  mkdirSync(root, { recursive: true });
  writeFileSync(join(root, "tsconfig.json"), JSON.stringify({ compilerOptions: { strict: true, noEmit: true }, include }));
  for (const file of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), "export const one = 1;\n");
  }
  return root;
}

describe("piece 14 — every package of the foundation is typechecked (SPEC §6.2 item 6)", () => {
  it.each<[string, string[], string[], string[]]>([
    ["each package named: nothing to say", ["a/src/**/*.ts", "b/src/**/*.ts"], ["a/src/one.ts", "b/src/deep/two.ts"], []],
    [
      "a package left out: named, with its file",
      ["a/src/**/*.ts"],
      ["a/src/one.ts", "b/src/deep/two.ts"],
      ["b/src: 1 of 1 .ts files not included — b/src/deep/two.ts"],
    ],
    [
      "a package named in part, its top directory only: named, with what is left out",
      ["a/src/**/*.ts", "b/src/*.ts"],
      ["a/src/one.ts", "b/src/two.ts", "b/src/deep/three.ts"],
      ["b/src: 1 of 2 .ts files not included — b/src/deep/three.ts"],
    ],
    ["one pattern for every package: judged as TypeScript reads it — nothing to say", ["*/src/**/*.ts"], ["a/src/one.ts", "b/src/deep/two.ts"], []],
    ["a node_modules under a package's src is not the package's", ["a/src/**/*.ts"], ["a/src/one.ts", "a/src/node_modules/m/index.ts"], []],
    ["a directory that holds no src is no package", ["a/src/**/*.ts"], ["a/src/one.ts", "tests/one.test.ts"], []],
  ])("the reader is seen to work first — %s", (_what, include, files, said) => {
    expect(sourcesNotTypechecked(aTree(include, files))).toEqual(said);
  });

  it("the tree: every foundation/*/src is named by foundation/tsconfig.json's include — each .ts file of each among the files TypeScript's reading of it includes", () => {
    expect(sourcesNotTypechecked(foundation)).toEqual([]);
    // Not a vacuous pass: the packages read are the tree's, stage 0's seven among them, and each holds files to check.
    expect(packageSources(foundation)).toEqual(expect.arrayContaining(STAGE_ZERO));
    for (const source of STAGE_ZERO) expect(typeScriptFilesOf(foundation, source).length, source).toBeGreaterThan(0);
  });
});
