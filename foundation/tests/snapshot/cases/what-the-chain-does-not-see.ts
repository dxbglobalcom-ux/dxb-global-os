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

const ACTION_DECIDE = "os.action_decide(uuid,text,boolean,text)";
const ARTIFACT_ASK = "os.artifact_ask(uuid,text,text,integer[],uuid)";
const ARTIFACT_CHECK = "os.artifact_check(uuid,integer,boolean,text)";
const ARTIFACT_OPEN = "os.artifact_open(uuid,integer)";
const ARTIFACT_PUT = "os.artifact_put(uuid,text,integer,text,text)";
const ARTIFACTS_READ = "os.artifacts_read(uuid)";
const ATTEMPT_END = "os.attempt_end(uuid,text,text,bigint,bigint,bigint,bigint,numeric,text)";
const ATTEMPT_START = "os.attempt_start(uuid,uuid,uuid)";
const BEFORE_BROADCAST = [ACTION_DECIDE, "os.action_request(uuid,text,integer,uuid,uuid)", "os.actions_read(uuid)", ARTIFACT_ASK, ARTIFACT_CHECK, ARTIFACT_OPEN, ARTIFACT_PUT, ARTIFACTS_READ, ATTEMPT_END, ATTEMPT_START];
const BROADCAST = "os.broadcast(text,text,jsonb)";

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

  // With os not os_owner's the runner does not become os_owner, and the installer may neither take back a grant on a
  // door os_owner owns nor replace it. The pass goes by the files' names and stops at its first refusal. A door with a
  // grant is refused at the grant (piece 14 SPEC §6.3 item 2): action_decide.sql, the first by name since piece 27, whose
  // grant to authenticated is not the installer's to take. A door with none is refused at the replacement, by the server's
  // words: broadcast.sql, reached when the ten before it are given to the installer. Given that one too, the pass stops
  // at call_end.sql, the next. Each time it is rolled back whole and still names no owner. The schema's ACL is stored
  // since 0004 granted on it: the new owner takes the old one's place in every item, as grantee and as grantor —
  // authenticated's USAGE among them since the ninth file (piece 16), granted by the owner of os. A schema's new owner
  // is not its functions' (measured by the check below: no function line differs).
  step("B.5 os given to another owner by the bench's superuser: chain up names no owner — the gap, pinned — and fails at the first door's file, action_decide.sql, whose grant the installer may not take back; the check is red by the schema's owner and its grants, each now the new owner's; the first ten doors given to the installer as well: chain up fails at broadcast.sql, which it may not replace; that one too: at call_end.sql; put back: equal", 4 * COMMAND_MS, async () => {
    await asTheSuperuser("alter schema os owner to postgres");
    try {
      const said = await chainCommand(["up"], COMMAND_MS);
      expect(said.lines, said.stderr.slice(-1_500)).toEqual([
        `FAILED functions/action_decide.sql the pass cannot revoke these grants on os.action_decide: [${ACTION_DECIDE} to authenticated by os_owner]`,
        "CHAIN_RED functions-failed applied=0",
      ]);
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
      for (const door of BEFORE_BROADCAST) await asTheSuperuser(`alter function ${door} owner to postgres`);
      const replaced = await chainCommand(["up"], COMMAND_MS);
      expect(replaced.lines, replaced.stderr.slice(-1_500)).toEqual(["FAILED functions/broadcast.sql must be owner of function broadcast", "CHAIN_RED functions-failed applied=0"]);
      expect(replaced.code).toBe(1);
      await asTheSuperuser(`alter function ${BROADCAST} owner to postgres`);
      const again = await chainCommand(["up"], COMMAND_MS);
      expect(again.lines, again.stderr.slice(-1_500)).toEqual([
        "FAILED functions/call_end.sql the pass cannot revoke these grants on os.call_end: [os.call_end(uuid,text,text) to os_engine by os_owner]",
        "CHAIN_RED functions-failed applied=0",
      ]);
      expect(again.code).toBe(1);
    } finally {
      for (const door of [...BEFORE_BROADCAST, BROADCAST]) await asTheSuperuser(`alter function ${door} owner to os_owner`);
      await asTheSuperuser("alter schema os owner to os_owner");
    }
    await expectEqual(EXPECTED_REAL, linesOf(EXPECTED_REAL));
  });
}
