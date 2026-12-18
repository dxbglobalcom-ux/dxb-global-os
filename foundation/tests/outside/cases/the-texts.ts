import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readChain } from "@dxb-foundation/chain";
import { sortedByBytes } from "../../snapshot/fixtures/the-check.ts";
import { type RoutineAcls, differing } from "../fixtures/the-routines.ts";
import { inventoryOffencesOf, outsideOffencesOf } from "../fixtures/the-outside-form.ts";
import { EXPECTED_FIXTURE, EXPECTED_FURTHER, EXPECTED_REAL, FURTHER_FILE, rootFurther } from "../fixtures/the-outside.ts";
import { THE_FIFTH_FILES_LINES } from "./the-fifth-file.ts";
import { THE_NINTH_FILES_LINES } from "./the-ninth-file.ts";
import { THE_THIRD_FILES_LINES } from "./the-third-file.ts";

// Piece 6c's SPEC §6 A: the three expected texts obey the outside text's form (§4.3) — green before the code: it
// judges the hand that wrote them. And they say what §4.1 lets them say: no line for anything inside os, os_chain or
// of a chain role — a grant to a chain role on an object outside, and an owner outside that is one, are lines.
// The real chain's text is held to its lines one by one (piece 7b's SPEC §5 T1.4): what its third file adds — the
// installer's default privileges on routines, database-wide, written in cases/the-third-file.ts by hand — and what its
// fifth adds — three policies on realtime.messages and the owner of os's item in its ACL (piece 9), written in
// cases/the-fifth-file.ts by hand — what its ninth adds — the read policy's row of pg_depend on os.fn_is_ceo() and the
// data API's login's settings (piece 16), written in cases/the-ninth-file.ts by hand — and no other line.

const D = "d".repeat(64);
const bodyOf = (path: string): string[] => readFileSync(path, "utf8").split("\n").slice(1, -1);

/** What an outside line is for: a row's identity (a pg_depend row's dependent), an owner's or an acl's object, a held relation. */
export function objectOf(line: string): string {
  const [, kind, ...rest] = line.split(" ");
  if (kind === "held") return rest.slice(1).join(" ");
  const [catalogue, ...words] = rest;
  const identity = words.join(" ");
  if (kind === "owner") return identity.slice(0, identity.lastIndexOf(" is "));
  if (kind === "acl") return identity.slice(0, identity.lastIndexOf(" has "));
  return catalogue === "pg_depend" ? (identity.split(" -> ")[0] ?? "") : identity;
}

/** §4.1's `in`: an object in os or os_chain, one of those schemas, a chain role, a membership or default privilege of one. */
export const isInside = (object: string): boolean =>
  /(^| )(os|os_chain)\./.test(object) || /^schema (os|os_chain)$/.test(object) || /(^|role )os_/.test(object);

export function theTextsCases(): void {
  describe("A the three expected texts obey the outside text's form", () => {
    it("the judges are seen to work first: each finds the offence planted in a text that is otherwise in the form", () => {
      const goodOutside = "outside-format 1\nadded acl pg_namespace schema x has =U/postgres\nadded held rows public.t\nchanged row pg_namespace schema y\n";
      expect(outsideOffencesOf(goodOutside)).toEqual([]);
      const planted: [string, string][] = [
        ["outside-format 1\nadded row pg_namespace schema x", "no final newline"],
        ["outside-format 1\r\nadded row pg_namespace schema x\n", "a carriage return"],
        ["inventory-format 1\nadded row pg_namespace schema x\n", 'line 1 is not "outside-format 1"'],
        ["outside-format 1\nremoved row pg_namespace schema x\nadded row pg_namespace schema x\n", "line 3 is out of order"],
        ["outside-format 1\n\nadded row pg_namespace schema x\n", "line 2 is empty"],
        ["outside-format 1\nadded schema x\n", "line 2 is of no kind the table names: schema"],
        ["outside-format 1\nchanged owner pg_namespace schema x is postgres\n", "line 2 is not of its kind's shape: changed owner pg_namespace schema x is postgres"],
        [`outside-format 1\nadded row pg_namespace ${D} schema x\n`, "line 2 holds a digest"],
        ["outside-format 1\nadded row pg_class table pg_toast.pg_toast_20023\n", "line 2 holds pg_toast\\."],
        ["outside-format 1\nadded row pg_trigger trigger RI_ConstraintTrigger_a_20031 on public.t\n", "line 2 holds RI_ConstraintTrigger"],
        ["outside-format 1\nadded row pg_namespace schema x\nchanged row pg_namespace schema x\n", "line 3 says a key said before: row pg_namespace schema x"],
      ];
      for (const [text, offence] of planted) expect(outsideOffencesOf(text), text).toContain(offence);
      const goodInventory = `inventory-format 1\nacl out pg_namespace schema x has =U/postgres\nheld out rows ${D} public.t\nleft-out pg_largeobject\nowner in pg_namespace schema os is os_owner\nread pg_namespace 1\nrow out pg_namespace ${D} schema x\n`;
      expect(inventoryOffencesOf(goodInventory)).toEqual([]);
      expect(inventoryOffencesOf(`inventory-format 1\nread pg_namespace 1\nrow out pg_namespace ${D.slice(1)} schema x\n`)).toEqual([`line 3 is not of its kind's shape: row out pg_namespace ${D.slice(1)} schema x`]);
      expect(inventoryOffencesOf(`inventory-format 1\nheld in rows ${D} public.t\nread pg_namespace 0\n`)).toEqual([`line 2 is not of its kind's shape: held in rows ${D} public.t`]);
      // Whole or none (§4.3, §10.1 row 4): each read line counts its catalogue's row lines, in and out; a row line has
      // its catalogue's read line; a text with no read line is none.
      expect(inventoryOffencesOf("inventory-format 1\n")).toEqual(["no read line"]);
      expect(inventoryOffencesOf("inventory-format 1\nread pg_class 1\n")).toEqual(["read pg_class 1 counts 0 row lines"]);
      expect(inventoryOffencesOf(`inventory-format 1\nread pg_class 1\nrow in pg_class ${D} table os.t\nrow out pg_class ${D} table public.t\n`)).toEqual(["read pg_class 1 counts 2 row lines"]);
      expect(inventoryOffencesOf(`inventory-format 1\nread pg_class 0\nrow out pg_namespace ${D} schema x\n`)).toEqual(["1 row lines of pg_namespace have no read line"]);
      expect(inventoryOffencesOf("inventory-format 1\nread pg_class 0\nread pg_class 0\n")).toEqual(["read pg_class said twice"]);
    });

    it("expected/real.outside.txt is the real chain's third file, its fifth and its ninth, and no other line: the installer's default privileges on routines, database-wide — its row and its one item, EXECUTE for itself — 2; the fifth file's three policies on realtime.messages, the seventeen rows they depend by and os_owner's INSERT on the table — 21; the ninth file's row of pg_depend of the read policy on os.fn_is_ceo() and authenticator's settings changed — 2", () => {
      expect([THE_THIRD_FILES_LINES.length, THE_FIFTH_FILES_LINES.length, THE_NINTH_FILES_LINES.length]).toEqual([2, 21, 2]);
      expect(bodyOf(EXPECTED_REAL)).toEqual(sortedByBytes([...THE_THIRD_FILES_LINES, ...THE_FIFTH_FILES_LINES, ...THE_NINTH_FILES_LINES]));
    });

    it.each([
      ["real.outside.txt", EXPECTED_REAL],
      ["fixture.outside.txt", EXPECTED_FIXTURE],
      ["further.outside.txt", EXPECTED_FURTHER],
    ])("expected/%s: the first line, sorted by bytes, no \\r, no empty line, a final newline, only §4.3's lines of their shapes, no digest, a key once", (_name, path) => {
      expect(outsideOffencesOf(readFileSync(path, "utf8"))).toEqual([]);
    });

    it("the judge of what a line is for is seen to work", () => {
      expect(objectOf("added row pg_depend trigger t on public.x -> function os.f() n")).toBe("trigger t on public.x");
      expect(objectOf("added acl pg_class table public.x has os_reader=r/postgres")).toBe("table public.x");
      expect(objectOf("added owner pg_class table s.owned is os_owner")).toBe("table s.owned");
      expect(objectOf("changed held rows auth.users")).toBe("auth.users");
      expect(["table os.widgets", "table column os_chain.ledger.file", "schema os", "role os_owner", "role membership membership of role postgres in role os_owner", "default acl for role os_owner on functions", "policy p on os.widgets"].map(isInside)).toEqual([true, true, true, true, true, true, true]);
      expect(["table public.snap_probe", "schema snap_elsewhere", "role further_role", "trigger owned_touch on snap_elsewhere.owned", "schema os_elsewhere", "default acl for role postgres on functions"].map(isInside)).toEqual([false, false, false, false, false, false]);
    });

    it.each([
      ["real.outside.txt", EXPECTED_REAL],
      ["fixture.outside.txt", EXPECTED_FIXTURE],
      ["further.outside.txt", EXPECTED_FURTHER],
    ])("expected/%s holds no line for anything inside os or os_chain, or of a chain role", (_name, path) => {
      expect(bodyOf(path).filter((line) => isInside(objectOf(line)))).toEqual([]);
    });

    it("fixture.outside.txt is real.outside.txt and more: every line of the real chain's text stands in it — the fixture chain is the real chain, then its own files", () => {
      const fixture = bodyOf(EXPECTED_FIXTURE);
      expect(bodyOf(EXPECTED_REAL).filter((line) => !fixture.includes(line))).toEqual([]);
      expect(fixture.length).toBeGreaterThan(bodyOf(EXPECTED_REAL).length);
    });

    it("further.outside.txt is fixture.outside.txt and more: every line of the fixture's text stands in it — 9006 changes nothing 9004 made so that a line of it changes", () => {
      const further = bodyOf(EXPECTED_FURTHER);
      expect(bodyOf(EXPECTED_FIXTURE).filter((line) => !further.includes(line))).toEqual([]);
      expect(further.length).toBeGreaterThan(bodyOf(EXPECTED_FIXTURE).length);
    });

    it("the judge of two readings of the routines' ACLs is seen to work: a stored ACL for a default one of the same items, an item more, a routine in one reading alone — each named, sorted by bytes; equal readings, none", () => {
      const reading = (...routines: [string, boolean, string[]][]): RoutineAcls => new Map(routines.map(([routine, stored, items]) => [routine, { stored, items }]));
      const before = reading(["public.a()", false, ["PUBLIC EXECUTE option f by postgres"]], ["public.b()", true, ["anon EXECUTE option f by postgres"]], ["public.c()", true, []]);
      expect(differing(before, reading(["public.c()", true, []], ["public.b()", true, ["anon EXECUTE option f by postgres"]], ["public.a()", false, ["PUBLIC EXECUTE option f by postgres"]]))).toEqual([]);
      const after = reading(["public.a()", true, ["PUBLIC EXECUTE option f by postgres"]], ["public.b()", true, ["anon EXECUTE option f by postgres", "anon EXECUTE option t by postgres"]], ["public.d()", true, []]);
      expect(differing(before, after)).toEqual(["public.a()", "public.b()", "public.c()", "public.d()"]);
      expect(differing(after, before)).toEqual(["public.a()", "public.b()", "public.c()", "public.d()"]);
    });

    it("the further root, assembled, reads with no offence: revision B's twenty-six schema files, then 9006", () => {
      const chain = readChain(rootFurther());
      expect(chain.offences).toEqual([]);
      expect(chain.files.map((file) => file.name)).toEqual(["0001-roles.sql", "0002-os.sql", "0003-definer-functions-closed.sql", "0004-liveness.sql", "0005-broadcast.sql", "0006-clock.sql", "0007-clock-engine.sql", "0008-principals.sql", "0009-his-sign-in.sql", "0010-who-is-dealt-with.sql", "0011-accounts.sql", "0012-who-works.sql", "0013-the-menu-and-the-register.sql", "0014-what-stands-fixed.sql", "0015-what-the-system-tells.sql", "0016-jobs-parts-and-the-law.sql", "0017-runs-and-the-claim.sql", "0018-the-desk.sql", "0019-memory.sql", "0020-the-birth.sql", "0021-the-halal-screen.sql", "0022-what-a-job-makes.sql", "0023-the-outward-path.sql", "9003-inside.sql", "9004-outside.sql", "9005-grade-size-notes.sql", FURTHER_FILE]);
    });
  });
}
