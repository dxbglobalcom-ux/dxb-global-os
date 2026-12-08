import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, tailOf, type Said } from "../roles/fixtures/bench-command.ts";
import { orderedSteps, type Step } from "./fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "./fixtures/real-bench.ts";
import { EVERY_VARIABLE, PLANTINGS, aSessionNobodyGuards } from "./fixtures/the-callers-shell.ts";
import { theNamesWaitingWhileHeld } from "./fixtures/the-names-the-server-sees.ts";

// SPEC 13b §6.2.4, "a case with a planted variable", on `logins`: by the real command, on a real instance. `logins`
// opens two kinds of connection of the bench's own — the installer's, which reads and sets the four logins
// (logins.ts, `setLogins`), and then each login's own, which proves it comes in (logins.ts, `whoComesIn`). A variable
// that reaches the first ends the step at once; one that reaches only the second is said LOGINS_REFUSED <login>
// cannot-log-in. Each case plants one of the four plantings in the command's environment and asks LOGINS_SET logins=4
// of it. The instance they stand on is made, the chain applied and the logins set with nothing planted, so a planted
// variable can turn them red only through `logins` itself. The make's own connection meets the same plantings in
// planted-on-the-make.test.ts. What `logins` writes is seen to hold nothing secret before it is looked at.

const MAKE_MS = 180_000;
const DESTROY_MS = 60_000;
const COMMAND_MS = 60_000;
const LOOK_MS = 30_000;

/** `logins` with `planted` beside PATH in its environment, as the roles fixture's guard reads a run of it. */
async function loginsWith(planted: Readonly<Record<string, string>>): Promise<Said> {
  const ran = await command("logins", COMMAND_MS, undefined, { ...planted });
  return { code: ran.code, lastLine: ran.lastLine, stdout: ran.output, stderr: "" };
}

const step = orderedSteps();
let theSetUpStood = false;
let sysid = "";

/** A case of the lock: it runs once the set-up stood, whatever the cases before it did. */
const aCase: Step = (name, timeoutMs, body) => {
  it(name, { timeout: timeoutMs }, async () => {
    if (!theSetUpStood) throw new Error("not run: the set-up did not stand");
    await body();
  });
};

describe("piece 13b — the caller's shell planted on `logins`: its connections closed to it, by the real command (SPEC 13b §6.2.4)", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing — proved gone (SPEC 13b §6.3).
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh, nothing planted, makes the instance the cases stand on: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    sysid = /sysid=(\d+)/.exec(fresh.lastLine)?.[1] ?? "";
    expect(readInstances().map((record) => record.sysid)).toEqual([sysid]);
  });

  step("chain up (the real chain, no --root) → CHAIN_GREEN, everything it applied standing; logins, nothing planted → LOGINS_SET logins=4 sysid=<the instance's>, exit 0", 3 * COMMAND_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines.at(-1), `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    expect(chain.code).toBe(0);
    const said = await guarded(() => loginsWith({}));
    expect(said.lastLine, tailOf(said)).toBe(`LOGINS_SET logins=4 sysid=${sysid}`);
    expect(said.code).toBe(0);
  });

  // What each planting does to a session the driver is left to fill (measured 2026-12-07, pg 8.22.0, PostgreSQL 17.6):
  // the bench's `postgres` holds REPLICATION, so PGREPLICATION=database does not end such a session — it makes it a
  // walsender, which refuses any query that carries a parameter. The installer's connection of `logins` sends such
  // queries; each login's own is refused a walsender outright, holding no REPLICATION.
  step("seen first, on this instance — a session nobody guards: with nothing planted a client backend, under no name, answering a query with parameters; PGAPPNAME alone — under the planted name; PGOPTIONS alone — refused by the server, 42704; PGSSLMODE=require and PGSSLNEGOTIATION=direct alone — ended by the driver; PGREPLICATION=database alone — a walsender, refusing a query with parameters, 08P01; every variable together — ended", 8 * LOOK_MS, async () => {
    expect(await aSessionNobodyGuards({}, LOOK_MS)).toBe(`CAME_IN as client backend named ""; a query with parameters answered`);
    expect(await aSessionNobodyGuards({ PGAPPNAME: "planted by the caller's shell" }, LOOK_MS)).toBe(`CAME_IN as client backend named "planted by the caller's shell"; a query with parameters answered`);
    expect(await aSessionNobodyGuards({ PGOPTIONS: "-c dxb_planted_by_the_shell=on" }, LOOK_MS)).toBe("ENDED server 42704");
    expect(await aSessionNobodyGuards({ PGSSLMODE: "require" }, LOOK_MS)).toBe("ENDED driver The server does not support SSL connections");
    expect(await aSessionNobodyGuards({ PGSSLNEGOTIATION: "direct" }, LOOK_MS)).toBe("ENDED driver sslnegotiation=direct requires SSL to be enabled");
    expect(await aSessionNobodyGuards({ PGREPLICATION: "database" }, LOOK_MS)).toBe(`CAME_IN as walsender named ""; a query with parameters refused 08P01`);
    expect(await aSessionNobodyGuards(EVERY_VARIABLE, LOOK_MS)).toMatch(/^ENDED /);
    theSetUpStood = true;
  });

  for (const [said, planted] of PLANTINGS) {
    aCase(`logins with ${said} planted → LOGINS_SET logins=4 sysid=<the instance's>, exit 0 — the installer's connection, then each login's own`, COMMAND_MS + LOOK_MS, async () => {
      const answered = await guarded(() => loginsWith(planted));
      expect(answered.lastLine, tailOf(answered)).toBe(`LOGINS_SET logins=4 sysid=${sysid}`);
      expect(answered.code).toBe(0);
    });
  }

  // Piece 13's SPEC §9.3 item 1, read once from the server: the names the one rule gives the bench's sessions and the chain's.
  aCase("the server sees the names the one rule gives — each read from pg_stat_activity as the one session waiting on a lock the case holds: logins, held at os_reader's row, is dxb-foundation-bench, and then says LOGINS_SET logins=4; chain up, held at the chain's ledger, is dxb-foundation-chain, and then says CHAIN_GREEN applied=0", 3 * COMMAND_MS, async () => {
    // Let go within 4 s: the install step waits for a role's row no longer than 5 s (logins.ts, its own settings).
    const logins = await theNamesWaitingWhileHeld("alter role os_reader connection limit -1", () => guarded(() => loginsWith({})), 4_000);
    expect(logins.names).toEqual(["dxb-foundation-bench"]);
    expect(logins.answer.lastLine, tailOf(logins.answer)).toBe(`LOGINS_SET logins=4 sysid=${sysid}`);
    const chain = await theNamesWaitingWhileHeld("lock table os_chain.ledger in access exclusive mode", () => chainCommand(["up"], COMMAND_MS), 20_000);
    expect(chain.names).toEqual(["dxb-foundation-chain"]);
    expect(chain.answer.lines.at(-1), chain.answer.stderr.slice(-1_500)).toMatch(/^CHAIN_GREEN applied=0 standing=\d+ /);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
