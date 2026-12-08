import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { applyChain } from "@dxb-foundation/chain";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { CASE_MS, inAThrowawayDatabase, type Throwaway } from "../../chain/fixtures/throwaway-database.ts";
import { withARoleOfItsOwn } from "../fixtures/a-role-of-its-own.ts";
import { granteesOnFunction, routinesInOs } from "../fixtures/looking-at-os.ts";
import { MAKES_OS, greets } from "../fixtures/pass-files.ts";
import { inFunctions, passesRoot } from "../fixtures/passes-on-disk.ts";
import { greetAndTwiceStand } from "../fixtures/standing.ts";

// Piece 14's SPEC §6.3 item 2 (Fable B2; PLAN §12's question, answered yes): before a file's text, in the pass's one
// transaction, EXECUTE on os.<name> is taken from every grantee but its owner — PUBLIC, grant options and what was given
// on them included — so after a green run a function's grants are what its file says, whatever a database's past gave
// it. A grant the pass's role cannot take back fails the pass at that file, naming the function, the grantee and the
// grantor. Here `os` is the installer's own (piece 5's §11 item 7), so the pass runs as the installer, the owner of what
// its files make. `granteesOnFunction` reads a function's stored ACL: an ACL never written answers none, and stands for
// the built-in default — PUBLIC may execute.

/** greet.sql at one revision: its function, PUBLIC taken, EXECUTE given to pg_monitor. */
const GREET_GRANTED_TO_PG_MONITOR = `${greets("hello")}revoke all on function os.greet() from public;\ngrant execute on function os.greet() to pg_monitor;\n`;
/** greet.sql at the next: the grant no longer said. */
const GREET_GRANTED_TO_NOBODY = `${greets("hello")}revoke all on function os.greet() from public;\n`;

/** A procedure and an aggregate, each as its file makes it (piece 4's SPEC §12.1). */
const TIDY = "create or replace procedure os.tidy() language sql as $p$ select 1 $p$;\n";
const TOTAL = "create or replace aggregate os.total(integer) (sfunc = int4pl, stype = integer);\n";

/** A function file whose name lies before greet.sql's: what a pass that fails at greet.sql must not leave. */
const ADD = "create or replace function os.add(a integer, b integer) returns integer language sql as $f$ select a + b $f$;\n";

/** The run a function file's run answers when nothing is applied: `os` and these many files of the pass. */
const greenWith = (functions: number) => ({ state: "applied", applied: [], standing: 1, functions });

/** Whether the role may execute the function, by the server's own judgement. */
const mayExecute = (db: Throwaway, role: string, signature: string): Promise<unknown> =>
  valueOf(db.client, "select pg_catalog.has_function_privilege($1, $2::pg_catalog.regprocedure, 'EXECUTE')", [role, signature]);

/**
 * The schema file of a case whose greet() is a role's own: `os` is the installer's, the role may make there, and as
 * that role greet() is made, PUBLIC taken from it, and EXECUTE given to `grantee`.
 */
const greetOfTheRole = (role: string, grantee: string): string =>
  [
    "create schema os;",
    `grant usage, create on schema os to ${role};`,
    `set role ${role};`,
    "create function os.greet() returns text language sql as $f$ select 'hello'::text $f$;",
    "revoke all on function os.greet() from public;",
    `grant execute on function os.greet() to ${grantee};`,
    "",
  ].join("\n");

export function functionsGrantsTakenBack(): void {
  describe("the functions pass makes a function's grants what its file says — piece 14's SPEC §6.3 item 2", { timeout: CASE_MS }, () => {
    it("a grant no file says, given by hand between two runs, is gone after the next run: green, the function answers as its file says, and its owner alone holds EXECUTE — PUBLIC's, which the ACL not written stood for, is taken as well", async () => {
      await inAThrowawayDatabase(async (db) => {
        const root = await greetAndTwiceStand(db);
        await db.client.query("grant execute on function os.greet() to pg_monitor");
        // The planting is seen: the grant stands beside the default it made written.
        expect(await granteesOnFunction(db.client, "os.greet()")).toEqual(["PUBLIC", "pg_monitor", "postgres"]);

        expect(await applyChain({ target: db.target, root })).toStrictEqual(greenWith(2));
        expect(await granteesOnFunction(db.client, "os.greet()")).toEqual(["postgres"]);
        expect(await mayExecute(db, "pg_monitor", "os.greet()")).toBe(false);
        expect(await valueOf(db.client, "select os.greet()")).toBe("hello");
      });
    });

    it("a grant a file said at one revision and no longer says is gone after the next run — and the grant it says stands after each run, taken and given again in the one transaction", async () => {
      await inAThrowawayDatabase(async (db) => {
        const root = passesRoot({ schema: { "0001-os.sql": MAKES_OS }, functions: { "greet.sql": GREET_GRANTED_TO_PG_MONITOR } });
        expect(await applyChain({ target: db.target, root })).toStrictEqual({ state: "applied", applied: ["0001-os.sql"], standing: 1, functions: 1 });
        expect(await granteesOnFunction(db.client, "os.greet()")).toEqual(["pg_monitor", "postgres"]);
        expect(await applyChain({ target: db.target, root })).toStrictEqual(greenWith(1));
        expect(await granteesOnFunction(db.client, "os.greet()")).toEqual(["pg_monitor", "postgres"]);

        writeFileSync(inFunctions(root, "greet.sql"), GREET_GRANTED_TO_NOBODY);
        expect(await applyChain({ target: db.target, root })).toStrictEqual(greenWith(1));
        expect(await granteesOnFunction(db.client, "os.greet()")).toEqual(["postgres"]);
        expect(await mayExecute(db, "pg_monitor", "os.greet()")).toBe(false);
      });
    });

    it("PUBLIC's EXECUTE that an ACL not written stands for: twice.sql says nothing of grants — after its first run its ACL is not written and PUBLIC may execute it; after the next run its owner alone may", async () => {
      await inAThrowawayDatabase(async (db) => {
        const root = await greetAndTwiceStand(db);
        expect(await granteesOnFunction(db.client, "os.twice(integer)")).toEqual([]);
        expect(await mayExecute(db, "pg_monitor", "os.twice(integer)")).toBe(true);

        expect(await applyChain({ target: db.target, root })).toStrictEqual(greenWith(2));
        expect(await granteesOnFunction(db.client, "os.twice(integer)")).toEqual(["postgres"]);
        expect(await mayExecute(db, "pg_monitor", "os.twice(integer)")).toBe(false);
        expect(await valueOf(db.client, "select os.twice(21)")).toBe(42);
      });
    });

    it("a grant option and what was given on it go together: a role given EXECUTE with the grant option gives it on to pg_monitor; the next run leaves the owner alone — and the role's USAGE on os stands: a schema's grants are the snapshot's to judge", async () => {
      await withARoleOfItsOwn(true, async (lender) => {
        await inAThrowawayDatabase(async (db) => {
          const root = await greetAndTwiceStand(db);
          await db.client.query(`grant usage on schema os to ${lender}`);
          await db.client.query(`grant execute on function os.greet() to ${lender} with grant option`);
          await db.client.query(`set role ${lender}`);
          await db.client.query("grant execute on function os.greet() to pg_monitor");
          await db.client.query("reset role");
          expect(await granteesOnFunction(db.client, "os.greet()")).toEqual(["PUBLIC", lender, "pg_monitor", "postgres"]);

          expect(await applyChain({ target: db.target, root })).toStrictEqual(greenWith(2));
          expect(await granteesOnFunction(db.client, "os.greet()")).toEqual(["postgres"]);
          expect(await valueOf(db.client, "select pg_catalog.has_schema_privilege($1, 'os', 'USAGE')", [lender])).toBe(true);
        });
      });
    });

    it("a procedure's and an aggregate's grants are taken back as a function's are", async () => {
      await inAThrowawayDatabase(async (db) => {
        const root = passesRoot({ schema: { "0001-os.sql": MAKES_OS }, functions: { "tidy.sql": TIDY, "total.sql": TOTAL } });
        expect(await applyChain({ target: db.target, root })).toStrictEqual({ state: "applied", applied: ["0001-os.sql"], standing: 1, functions: 2 });
        await db.client.query("grant execute on procedure os.tidy() to pg_monitor");
        await db.client.query("grant execute on function os.total(integer) to pg_monitor");
        expect([await granteesOnFunction(db.client, "os.tidy()"), await granteesOnFunction(db.client, "os.total(integer)")]).toEqual([
          ["PUBLIC", "pg_monitor", "postgres"],
          ["PUBLIC", "pg_monitor", "postgres"],
        ]);

        expect(await applyChain({ target: db.target, root })).toStrictEqual(greenWith(2));
        expect([await granteesOnFunction(db.client, "os.tidy()"), await granteesOnFunction(db.client, "os.total(integer)")]).toEqual([["postgres"], ["postgres"]]);
      });
    });

    it("a name that stands under two signatures: both are stripped and the manifest refuses the pass — rolled back whole, so the grant on the second stands; the check of the file's own row reads the rows after the strip, else it would have said the two rows' name", async () => {
      await inAThrowawayDatabase(async (db) => {
        const root = await greetAndTwiceStand(db);
        await db.client.query("create function os.twice(n bigint) returns bigint language sql as $f$ select n * 2 $f$");
        await db.client.query("grant execute on function os.twice(bigint) to pg_monitor");

        expect(await applyChain({ target: db.target, root })).toEqual({ state: "manifest", offences: [{ kind: "second-signature", detail: "twice" }], applied: [] });
        expect(await granteesOnFunction(db.client, "os.twice(bigint)")).toEqual(["PUBLIC", "pg_monitor", "postgres"]);
        expect(await granteesOnFunction(db.client, "os.twice(integer)")).toEqual([]);
        expect(await granteesOnFunction(db.client, "os.greet()")).toEqual([]);
      });
    });
  });

  describe("a grant the pass's role cannot take back fails the pass — piece 14's SPEC §6.3 item 2", { timeout: CASE_MS }, () => {
    it("the role holds EXECUTE through pg_monitor and no grant option: the server takes nothing back — pass-failed at that file, naming the function, the grantee and the grantor; nothing of the pass is left", async () => {
      await withARoleOfItsOwn(true, async (owner) => {
        await inAThrowawayDatabase(async (db) => {
          const root = passesRoot({ schema: { "0001-os.sql": greetOfTheRole(owner, "pg_monitor") }, functions: { "add.sql": ADD, "greet.sql": greets("hello") } });
          expect(await applyChain({ target: db.target, root })).toEqual({
            state: "pass-failed",
            pass: "functions",
            file: "greet.sql",
            message: `the pass cannot revoke these grants on os.greet: [os.greet() to pg_monitor by ${owner}]`,
            applied: ["0001-os.sql"],
          });
          expect(await routinesInOs(db.client)).toEqual(["greet()"]);
          expect(await granteesOnFunction(db.client, "os.greet()")).toEqual([owner, "pg_monitor"]);
          // What made the server take nothing back with a warning, and refuse nothing: the pass's role holds EXECUTE.
          expect(await mayExecute(db, "postgres", "os.greet()")).toBe(true);
        });
      });
    });

    it("the role holds nothing on the function: the server refuses each revoke — pass-failed at that file, naming the function, the grantee and the grantor; nothing of the pass is left", async () => {
      await withARoleOfItsOwn(true, async (owner) => {
        await withARoleOfItsOwn(false, async (grantee) => {
          await inAThrowawayDatabase(async (db) => {
            const root = passesRoot({ schema: { "0001-os.sql": greetOfTheRole(owner, grantee) }, functions: { "add.sql": ADD, "greet.sql": greets("hello") } });
            expect(await applyChain({ target: db.target, root })).toEqual({
              state: "pass-failed",
              pass: "functions",
              file: "greet.sql",
              message: `the pass cannot revoke these grants on os.greet: [os.greet() to ${grantee} by ${owner}]`,
              applied: ["0001-os.sql"],
            });
            expect(await routinesInOs(db.client)).toEqual(["greet()"]);
            expect(await granteesOnFunction(db.client, "os.greet()")).toEqual([owner, grantee].sort());
            // What made the server refuse: the pass's role holds nothing on the function.
            expect(await mayExecute(db, "postgres", "os.greet()")).toBe(false);
          });
        });
      });
    });
  });
}
