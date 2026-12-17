import { cpSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import ts from "typescript";
import type * as Generator from "@dxb-foundation/chain/types";
import type * as Published from "@dxb-foundation/chain/doors";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import { scene } from "../fixtures/scene.ts";
import { foundation } from "../fixtures/process.ts";
import { limit } from "../fixtures/time.ts";

// Inspect structural types, without assuming the generated interface's name.
function signature(text: string, door: string) {
  const path = join(foundation, "chain/src/doors.ts");
  const options = { strict: true, noEmit: true, types: [], skipLibCheck: true };
  const host = ts.createCompilerHost(options);
  const original = host.readFile;
  host.readFile = file => file === path ? text : original(file);
  const program = ts.createProgram([path], options, host);
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(path)!;
  let found: ts.Type | undefined;
  function visit(n: ts.Node) {
    if (ts.isPropertySignature(n) && n.name.getText(source).replace(/['"]/g, "") === door) found = checker.getTypeAtLocation(n);
    ts.forEachChild(n, visit);
  }
  visit(source);
  if (!found) throw new Error("no typed door " + door);
  function member(t: ts.Type, name: string) {
    const field = checker.getNonNullableType(t).getProperty(name);
    if (!field) throw new Error(door + " missing field " + name);
    return checker.getTypeOfSymbolAtLocation(field, source);
  }
  const element = (t: ts.Type) => {
    const item = checker.getNonNullableType(t).getNumberIndexType();
    if (!item) throw new Error(door + " expected array");
    return item;
  };
  return { member, element, args: member(found, "args"), returns: member(found, "returns"),
    type: (t: ts.Type) => checker.typeToString(t).split(" | ").sort() };
}

export function catalogue(test: Step) {
  scene(test, "generator CLI writes only a private copy and reproduces the catalogue", async s => {
    const room = s.room();
    const source = join(foundation, "chain");
    const copy = join(room.dir, "foundation/chain");
    cpSync(join(source, "src"), join(copy, "src"), { recursive: true, dereference: true });
    cpSync(join(source, "package.json"), join(copy, "package.json"));
    const destination = join(copy, "src/doors.ts");
    writeFileSync(destination, "// stale");
    const child = room.launch([join(copy, "src/types.ts"), "--address", room.path]);
    await child.ended(0);
    expect(readFileSync(destination, "utf8") === readFileSync(join(source, "src/doors.ts"), "utf8"),
      "CLI output equals committed file").toBe(true);
  });

  test("catalogue bytes, nullable results, composite input and a rolled back door", limit.event, () =>
    onTheInstance(async c => {
      await c.query("select set_config('statement_timeout', $1, false)", [String(limit.tool)]);
      const source = "@dxb-foundation/chain/types";
      const { doorTypes }: typeof Generator = await import(source);
      const committed = readFileSync(join(foundation, "chain/src/doors.ts"), "utf8");
      expect(await doorTypes(c)).toBe(committed);
      const claim = signature(committed, "run_claim");
      expect(claim.type(claim.member(claim.element(claim.returns), "run"))).toEqual(["null", "string"]);
      const start = signature(committed, "engine_start");
      expect(start.type(start.returns)).toEqual(["null", "string"]);
      const first = signature(committed, "fn_first_parts");
      const part = first.element(first.member(first.args, "parts"));
      for (const [name, type] of [["place", "number"], ["mandatory", "boolean"], ["headline", "string"]]) {
        expect(first.type(first.member(part, name)).filter(t => t !== "null"), name).toEqual([type]);
      }
      await c.query("begin; set local role os_owner");
      try {
        await c.query("create function os.probe33(n bigint) returns bigint language sql as 'select n'");
        const changed = await doorTypes(c);
        expect(changed).not.toBe(committed);
        expect(changed).toContain("probe33");
      } finally { await c.query("rollback"); }
      expect(await doorTypes(c)).toBe(committed);
    }));
}

export function composite(test: Step) {
  test("a scalar answer generates, a named composite answer raises, rollback restores the catalogue",
    limit.event, () => onTheInstance(async c => {
      const source = "@dxb-foundation/chain/types";
      const { doorTypes }: typeof Generator = await import(source);
      await c.query("select set_config('statement_timeout', $1, false)", [String(limit.tool)]);
      const before = await doorTypes(c);
      await c.query("begin; set local role os_owner");
      try {
        await c.query("create type os.pair33 as (n bigint, label text)");
        await c.query("create function os.scalar33() returns bigint language sql as 'select 1::bigint'");
        expect((await doorTypes(c)).includes("scalar33"), "control door visible").toBe(true);
        await c.query("create function os.composite33() returns os.pair33 language sql as 'select null::os.pair33'");
        let raised = false;
        try { await doorTypes(c); } catch { raised = true; }
        expect(raised, "a composite is text on the wire and must not be published as a row").toBe(true);
        await c.query("drop function os.composite33()");
        expect((await doorTypes(c)).includes("scalar33"), "removing only the composite restores generation").toBe(true);
      } finally { await c.query("rollback"); }
      expect(await doorTypes(c) === before, "catalogue restored").toBe(true);
    }));
}
