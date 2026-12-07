import { expect } from "vitest";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { everyLoginComesIn } from "../../roles/fixtures/tcp-logins.ts";
import { reachOf } from "../../separation/fixtures/attempts-cells.ts";
import { expectTheAuditorComesIn } from "../fixtures/the-auditor.ts";
import { COMMAND_MS, LOOK_MS, type Step, type TheRun } from "../fixtures/the-module.ts";

// SPEC §7.4 item 8: the chain's own proof does not move — after the auditor is made the chain's logins behave as piece
// 5's tests hold them: the four still come in, and os_reader still holds nothing in os. And the chain run again over
// a database that holds the auditor is green, applying nothing: the auditor is not the chain's, and moves none of it.

/** What os_reader may do with the schema os, by the catalogue. */
const OS_READER_ON_OS = "select 'usage=' || pg_catalog.has_schema_privilege('os_reader', 'os', 'USAGE') || ' create=' || pg_catalog.has_schema_privilege('os_reader', 'os', 'CREATE')";

export function theChainsProof(aCase: Step, run: TheRun): void {
  aCase("§7.4 item 8 the chain's own proof does not move: with the auditor made, the four logins still come in, each itself; os_reader still holds nothing in os — no USAGE, no CREATE, no privilege on a relation, a column or a function, no ACL entry and no policy naming it; and the chain run again is green, applying nothing, the auditor still coming in", COMMAND_MS + 2 * LOOK_MS, async () => {
    await everyLoginComesIn();
    expect(await reachOf(["os_reader"], ["os"])).toEqual({ besidePublic: [], items: [], policies: [] });
    expect(await onTheInstance((installer) => columnOf(installer, OS_READER_ON_OS))).toEqual(["usage=false create=false"]);
    const said = await chainCommand(["up"], COMMAND_MS);
    expect(said.lines.at(-1), `${said.lines.join("\n")}\n${said.stderr.slice(-1_500)}`).toMatch(new RegExp(`^CHAIN_GREEN applied=0 standing=${run.standing} `));
    expect(said.code).toBe(0);
    await expectTheAuditorComesIn();
  });
}
