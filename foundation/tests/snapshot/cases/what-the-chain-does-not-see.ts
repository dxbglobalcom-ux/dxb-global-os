import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { linesOf } from "../fixtures/changes.ts";
import { asTheSuperuser } from "../fixtures/superuser.ts";
import { EXPECTED_REAL } from "../fixtures/the-chains.ts";
import { COMMAND_MS, expectEqual, expectRedBy } from "../fixtures/the-check.ts";

// SPEC §6 B.4 and B.5, on the real chain: what a login gives itself, and an owner the installer cannot change. The
// chain's own verdict says nothing of either (SPEC §8); the check names each line.

/** Statements said by os_reader itself, over TCP, with the password the install step gave it. */
const asTheReader = (...statements: string[]): Promise<void> =>
  asLogin(loginConnectionString("os_reader"), async (client) => {
    for (const statement of statements) await client.query(statement);
  });

export function whatTheChainDoesNotSee(step: Step): void {
  step("B.4 a login gives itself settings — core and dotted, for all databases and in this one: red by exactly those role-setting lines, a dotted value <hidden>; reset: equal", 4 * COMMAND_MS, async () => {
    // A dotted setting a login may give itself is one a loaded library defines as the user's (measured: a bare
    // placeholder such as app.x is refused to a login, 42501): plpgsql's, once plpgsql is loaded in the session.
    await asTheReader(
      "do $$ begin end $$",
      "alter role os_reader set work_mem = '7MB'",
      "alter role os_reader set plpgsql.print_strict_params = 'on'",
      "alter role os_reader in database postgres set statement_timeout = '5s'",
      "alter role os_reader in database postgres set plpgsql.extra_warnings = 'shadowed_variables'",
    );
    try {
      await expectRedBy(EXPECTED_REAL, {
        actualOnly: [
          "role-setting os_reader in * plpgsql.print_strict_params=<hidden>",
          "role-setting os_reader in * work_mem=7MB",
          "role-setting os_reader in postgres plpgsql.extra_warnings=<hidden>",
          "role-setting os_reader in postgres statement_timeout=5s",
        ],
      });
    } finally {
      await asTheReader("alter role os_reader reset all", "alter role os_reader in database postgres reset all");
    }
    await expectEqual(EXPECTED_REAL, linesOf(EXPECTED_REAL));
  });

  // Piece 8: the real chain holds a function file since its fourth file, two since its fifth (piece 9), three since
  // its eighth (piece 15) and four since its ninth (piece 16). With os not
  // os_owner's the runner does not become os_owner, and the installer may not replace a function os_owner owns — so the
  // chain is red at the first door's file by name, broadcast.sql, by the server's words, and still names no owner. The schema's ACL is stored since 0004 granted on it: the
  // new owner takes the old one's place in every item, as grantee and as grantor — authenticated's USAGE among them
  // since the ninth file (piece 16), granted by the owner of os.
  // A schema's new owner is not its functions' (measured by the check below: no function line differs), and the pass
  // stops at its first refusal — so the second door's file is reached only when the first is the installer's to
  // replace: os.broadcast alone given to the installer, the pass rolled back again, now at fn_actor.sql — the second in
  // the pass's order of names since piece 15. Since
  // piece 14 (its SPEC §6.3 item 2) the pass first takes back every grant on a door but its owner's: the installer, not
  // os_owner and holding nothing on that door, may take back none of its three — the pass names each and stops there,
  // before the file's text would have met "must be owner" (piece 14's evidence/14fix-N-measured.out, M6a).
  step("B.5 os given to another owner by the bench's superuser: chain up names no owner — the gap, pinned — and fails at the first door's file, broadcast.sql, which the installer may not replace; the check is red by the schema's owner and its grants, each now the new owner's; os.broadcast alone given to the installer as well: chain up fails at the second door's file, fn_actor.sql; put back: equal", 4 * COMMAND_MS, async () => {
    await asTheSuperuser("alter schema os owner to postgres");
    try {
      const said = await chainCommand(["up"], COMMAND_MS);
      expect(said.lines, said.stderr.slice(-1_500)).toEqual(["FAILED functions/broadcast.sql must be owner of function broadcast", "CHAIN_RED functions-failed applied=0"]);
      expect(said.code).toBe(1);
      await expectRedBy(EXPECTED_REAL, {
        expectedOnly: [
          "schema os owner os_owner",
          "grant schema os to authenticated USAGE option f by os_owner stored",
          "grant schema os to os_engine USAGE option f by os_owner stored",
          "grant schema os to os_executor USAGE option f by os_owner stored",
          "grant schema os to os_intake USAGE option f by os_owner stored",
          "grant schema os to os_owner CREATE option f by os_owner stored",
          "grant schema os to os_owner USAGE option f by os_owner stored",
        ],
        actualOnly: [
          "schema os owner postgres",
          "grant schema os to authenticated USAGE option f by postgres stored",
          "grant schema os to os_engine USAGE option f by postgres stored",
          "grant schema os to os_executor USAGE option f by postgres stored",
          "grant schema os to os_intake USAGE option f by postgres stored",
          "grant schema os to postgres CREATE option f by postgres stored",
          "grant schema os to postgres USAGE option f by postgres stored",
        ],
      });
      await asTheSuperuser("alter function os.broadcast(text,text,jsonb) owner to postgres");
      const again = await chainCommand(["up"], COMMAND_MS);
      expect(again.lines, again.stderr.slice(-1_500)).toEqual([
        "FAILED functions/fn_actor.sql the pass cannot revoke these grants on os.fn_actor: [os.fn_actor() to os_engine by os_owner, os.fn_actor() to os_executor by os_owner, os.fn_actor() to os_intake by os_owner]",
        "CHAIN_RED functions-failed applied=0",
      ]);
      expect(again.code).toBe(1);
    } finally {
      await asTheSuperuser("alter function os.broadcast(text,text,jsonb) owner to os_owner");
      await asTheSuperuser("alter schema os owner to os_owner");
    }
    await expectEqual(EXPECTED_REAL, linesOf(EXPECTED_REAL));
  });
}
