import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { chainCommand } from "../chain/fixtures/command.ts";
import { columnOf } from "../chain/fixtures/looking.ts";
import { onTheInstance } from "../chain/fixtures/throwaway-database.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { installerOn } from "../roles/fixtures/catalogue.ts";
import { auditorsStanding, beforeTheChain, measuredFirst, seenFirst } from "./cases/before-the-call.ts";
import { itReads } from "./cases/it-reads.ts";
import { itWritesNothing } from "./cases/it-writes-nothing.ts";
import { theReadBack } from "./cases/the-read-back.ts";
import { outside } from "./cases/outside.ts";
import { theCall, theCallAgain, afterDown } from "./cases/the-call.ts";
import { theChainGrew } from "./cases/the-chain-grew.ts";
import { theChainsProof } from "./cases/the-chains-proof.ts";
import { theSecret } from "./cases/the-file-it-keeps.ts";
import { whoItIs } from "./cases/who-it-is.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS, aNewRun, theBareLogin, theModule } from "./fixtures/the-module.ts";
import { OF_THE_MODULE, aThrowawayLogin, asTheThrowaway, removeTheThrowaway } from "./fixtures/throwaway-logins.ts";

// Piece 13c's SPEC §7.4: one module on an instance made for it — it begins with `fresh` and ends with `down` — the
// real chain up, the real command, the auditor logged in over TCP with its own address through the one rule. The
// set-up is in order; the cases run once the set-up before them stood, each putting back what it changed, so a case
// that fails stops no other (fixtures/the-module.ts). Before the code stands, the call answers its usage line: the
// set-up step that makes the auditor says so once, and every case after it says it was not run, and why.

const { setUp, aCase, atTheEnd } = theModule();
const run = aNewRun();

// Everything of the module's own carries its prefix, asked for by it at the end — its underscore escaped: in a LIKE
// pattern it is a wildcard, and the platform's auth.audit_log_entries would answer.
const PREFIX = `${OF_THE_MODULE.replaceAll("_", "\\_")}%`;
const OF_THE_MODULE_STANDING = `
select 'role ' || rolname::text from pg_catalog.pg_roles where rolname like '${PREFIX}'
union all select 'schema ' || nspname::text from pg_catalog.pg_namespace where nspname like '${PREFIX}'
union all select 'relation ' || relname::text from pg_catalog.pg_class where relname like '${PREFIX}'
union all select 'function ' || proname::text from pg_catalog.pg_proc where proname like '${PREFIX}'
union all select 'type ' || typname::text from pg_catalog.pg_type where typname like '${PREFIX}'
union all select 'database ' || datname::text from pg_catalog.pg_database where datname like '${PREFIX}'
union all select 'extension ' || extname::text from pg_catalog.pg_extension where extname = 'hstore'`;

describe("piece 13c — the auditor's read login on a fresh instance: it reads os whole and writes nothing, proved so (SPEC §7.4)", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing — proved gone (SPEC 13b §6.3).
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  setUp("fresh makes an instance: INSTANCE_UP with its cluster identifier, listed; the installer is who the bench's address logs in as", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    run.sysid = /sysid=(\d+)/.exec(fresh.lastLine)?.[1] ?? "";
    expect(readInstances().map((record) => record.sysid)).toEqual([run.sysid]);
    run.installer = await onTheInstance(installerOn);
  });

  beforeTheChain(aCase);

  setUp("the chain: foundation:chain up (the real chain, no --root) → CHAIN_GREEN, everything it applied standing; its command made no auditor; logins → LOGINS_SET logins=4", 3 * COMMAND_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    const green = /^CHAIN_GREEN applied=(\d+) standing=(\d+) /.exec(chain.lines.at(-1) ?? "");
    expect(green, `${chain.lines.join("\n")}\n${chain.stderr.slice(-1_500)}`).not.toBeNull();
    expect(chain.code).toBe(0);
    expect(green?.[2]).toBe(green?.[1]);
    run.standing = Number(green?.[2]);
    expect(await auditorsStanding()).toBe(0);
    const said = await guarded(() => logins(COMMAND_MS));
    expect(said.lastLine, tailOf(said)).toBe(`LOGINS_SET logins=4 sysid=${run.sysid}`);
    expect(said.code).toBe(0);
  });

  setUp("a throwaway login of the module's own, with no grant at all — what PUBLIC leaves open is asked of it: made, and it comes in as itself", LOOK_MS, async () => {
    run.bare = await aThrowawayLogin("bare");
    expect(run.bare.name).toMatch(/^aud_bare_[0-9a-f]{12}$/);
    await asTheThrowaway(run.bare, async () => undefined);
  });

  measuredFirst(aCase, run);
  theCall(setUp, run);
  seenFirst(aCase);
  theCallAgain(aCase, run);
  whoItIs(aCase, run);
  itReads(aCase);
  itWritesNothing(aCase);
  outside(aCase, run);
  theChainGrew(aCase, run);
  theSecret(aCase, run);
  theChainsProof(aCase, run);
  theReadBack(aCase, run);

  atTheEnd("what the module made, it removed: its throwaway login gone; no role, schema, relation, function, type or database of its prefix stands, and no hstore", LOOK_MS, async () => {
    if (run.bare !== undefined) await removeTheThrowaway(theBareLogin(run));
    expect(await onTheInstance((installer) => columnOf(installer, OF_THE_MODULE_STANDING))).toEqual([]);
  });

  atTheEnd("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });

  afterDown(atTheEnd);
});
