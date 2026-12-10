// Evidence for piece 9's T1, not a locked test: the cases of foundation/tests/broadcast seen RED by a deliberate break.
// One instance made for it and destroyed. Each break is committed by the bench's superuser — the cases act from
// sessions of their own, which would not see another session's open transaction — then every case of T1 is run as
// the test file runs it, the break is undone, and every case is run again and must be green. One file per break is
// written beside this one. Run: bench-run.sh green pnpm -s exec vitest run --config <this directory>/breaks.vitest.config.ts
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { command } from "../../../../../../../foundation/tests/bench/fixtures/real-bench.ts";
import { chainCommand } from "../../../../../../../foundation/tests/chain/fixtures/command.ts";
import { valueOf } from "../../../../../../../foundation/tests/chain/fixtures/looking.ts";
import { onTheInstance } from "../../../../../../../foundation/tests/chain/fixtures/throwaway-database.ts";
import { logins } from "../../../../../../../foundation/tests/roles/fixtures/bench-command.ts";
import type { Step } from "../../../../../../../foundation/tests/roles/fixtures/the-run.ts";
import { asTheSuperuser } from "../../../../../../../foundation/tests/snapshot/fixtures/superuser.ts";
import { bridgeFinalState } from "../../../../../../../foundation/tests/broadcast/cases/bridge-final-state.ts";
import { bridgeHoldsNothingOfItsOwn } from "../../../../../../../foundation/tests/broadcast/cases/bridge-holds-nothing-of-its-own.ts";
import { bridgeLoudWhereThePlatformIsSilent } from "../../../../../../../foundation/tests/broadcast/cases/bridge-loud-where-the-platform-is-silent.ts";
import { bridgeRefusals } from "../../../../../../../foundation/tests/broadcast/cases/bridge-refusals.ts";
import { bridgeTemporaryNames } from "../../../../../../../foundation/tests/broadcast/cases/bridge-temporary-names.ts";
import { bridgeTheOwnerCannotWrite } from "../../../../../../../foundation/tests/broadcast/cases/bridge-the-owner-cannot-write.ts";
import { bridgeThePolicysWall } from "../../../../../../../foundation/tests/broadcast/cases/bridge-the-policys-wall.ts";
import { bridgeTheRowLands } from "../../../../../../../foundation/tests/broadcast/cases/bridge-the-row-lands.ts";
import { bridgeWhoMayCall } from "../../../../../../../foundation/tests/broadcast/cases/bridge-who-may-call.ts";
import { makeTheDoor, removeTheDoor } from "../../../../../../../foundation/tests/broadcast/fixtures/the-bridge.ts";

const HERE = fileURLToPath(new URL(".", import.meta.url));

// Every case of T1, by its name, as the test file hands them to vitest.
const cases: [name: string, body: () => Promise<void>][] = [];
const collect: Step = (name, _timeoutMs, body) => void cases.push([name, body]);
for (const register of [bridgeFinalState, bridgeHoldsNothingOfItsOwn, bridgeWhoMayCall, bridgeTheRowLands, bridgeRefusals, bridgeThePolicysWall, bridgeTheOwnerCannotWrite, bridgeLoudWhereThePlatformIsSilent, bridgeTemporaryNames]) register(collect);

type Result = { name: string; red: string | undefined };

/** Every case run once, in the file's order: green, or what it failed on — the assertion's own words and what it compared. */
async function everyCase(): Promise<Result[]> {
  const results: Result[] = [];
  for (const [name, body] of cases) {
    try {
      await body();
      results.push({ name, red: undefined });
    } catch (failure) {
      const { message, expected, actual } = failure as { message?: string; expected?: unknown; actual?: unknown };
      const compared = expected === undefined && actual === undefined ? "" : `\n      expected: ${JSON.stringify(expected)}\n      received: ${JSON.stringify(actual)}`;
      results.push({ name, red: `${message ?? String(failure)}${compared}` });
    }
  }
  return results;
}

const redOf = (results: Result[]): string[] => results.filter((result) => result.red !== undefined).map((result) => result.name);
const short = (name: string): string => name.slice(0, 110);

const BRIDGE = "os_broadcast.send(text, text, jsonb)";
const HEAD = "create or replace function os_broadcast.send(topic text, event text, payload jsonb) returns void language plpgsql security definer";

/** The bridge as the contract writes it, but for the check of the event: left out. */
const THE_BRIDGE_WITHOUT_ITS_EVENT_CHECK = `${HEAD} set search_path = '' as $broken$
declare made_id uuid := pg_catalog.gen_random_uuid();
begin
  if topic is null or pg_catalog.left(topic, 3) <> 'os:' or pg_catalog.length(topic) < 4 then
    raise exception 'os_broadcast.send: the topic % is not a topic of os', pg_catalog.quote_nullable(topic) using errcode = 'invalid_parameter_value';
  end if;
  if payload is null or pg_catalog.jsonb_typeof(payload) <> 'object' then
    raise exception 'os_broadcast.send: the payload is an object' using errcode = 'invalid_parameter_value';
  end if;
  insert into realtime.messages (id, payload, event, topic, private, extension)
  values (made_id, case when payload ? 'id' then payload else pg_catalog.jsonb_set(payload, '{id}', pg_catalog.to_jsonb(made_id)) end, event, topic, true, 'broadcast');
end $broken$`;

/** A bridge that names its table without the schema and runs on its caller's search path. */
const THE_BRIDGE_BY_THE_BARE_NAME = `${HEAD} as $broken$
declare made_id uuid := pg_catalog.gen_random_uuid();
begin
  insert into messages (id, payload, event, topic, private, extension)
  values (made_id, pg_catalog.jsonb_set(payload, '{id}', pg_catalog.to_jsonb(made_id)), event, topic, true, 'broadcast');
end $broken$`;

/** A bridge that does as the platform's sender does: whatever fails is a warning, and it returns. */
const THE_BRIDGE_THAT_SWALLOWS_ITS_FAILURE = `${HEAD} set search_path = '' as $broken$
declare made_id uuid := pg_catalog.gen_random_uuid();
begin
  begin
    insert into realtime.messages (id, payload, event, topic, private, extension)
    values (made_id, pg_catalog.jsonb_set(payload, '{id}', pg_catalog.to_jsonb(made_id)), event, topic, true, 'broadcast');
  exception when others then
    raise warning 'swallowed: %', sqlerrm;
  end;
end $broken$`;

type Break = { file: string; what: string; apply: string; undo: string | "the bridge as it stood"; mustBeRed: string[] };

const BREAKS: Break[] = [
  {
    file: "break-T1.3-execute-granted-to-a-login.out",
    what: "USAGE on os_broadcast and EXECUTE on the bridge granted to the login os_engine",
    apply: `grant usage on schema os_broadcast to os_engine; grant execute on function ${BRIDGE} to os_engine`,
    undo: `revoke execute on function ${BRIDGE} from os_engine; revoke usage on schema os_broadcast from os_engine`,
    mustBeRed: ["T1.3 nobody else may call the bridge"],
  },
  {
    file: "break-T1.3-a-login-may-become-the-role.out",
    what: "os_broadcaster granted to the login os_engine",
    apply: "grant os_broadcaster to os_engine",
    undo: "revoke os_broadcaster from os_engine",
    mustBeRed: ["T1.3 no login becomes os_broadcaster", "T1.1 the role os_broadcaster"],
  },
  {
    file: "break-T1.5-the-event-check-left-out.out",
    what: "the bridge replaced by one without its check of the event",
    apply: THE_BRIDGE_WITHOUT_ITS_EVENT_CHECK,
    undo: "the bridge as it stood",
    mustBeRed: ["T1.5 the bridge refuses a message without its event"],
  },
  {
    file: "break-T1.6-the-policy-widened-to-the-drafts.out",
    what: "os_broadcast_send widened to the draft's 'os:%' — the topic os: alone is let in",
    apply: "alter policy os_broadcast_send on realtime.messages with check (topic like 'os:%' and extension = 'broadcast' and private)",
    undo: "alter policy os_broadcast_send on realtime.messages with check (topic like 'os:_%' and extension = 'broadcast' and private)",
    mustBeRed: ["T1.6 behind the bridge the policy holds", "T1.1 realtime.messages has exactly three policies"],
  },
  {
    file: "break-T1.6-a-policy-lets-the-role-read.out",
    what: "a second policy lets os_broadcaster read every row",
    apply: "create policy t1_break_read on realtime.messages for select to os_broadcaster using (true)",
    undo: "drop policy t1_break_read on realtime.messages",
    mustBeRed: ["T1.6 os_broadcaster inserts and no more", "T1.1 realtime.messages has exactly three policies"],
  },
  {
    file: "break-T1.8-the-bridge-swallows-its-failure.out",
    what: "the bridge replaced by one that turns every failure into a warning and returns, as realtime.send does",
    apply: THE_BRIDGE_THAT_SWALLOWS_ITS_FAILURE,
    undo: "the bridge as it stood",
    mustBeRed: ["T1.8 the bridge is loud where the platform is silent"],
  },
  {
    file: "break-T1.2-a-grant-of-its-own.out",
    what: "a grant of its own given to os_broadcaster: USAGE on os and SELECT on os.liveness",
    apply: "grant usage on schema os to os_broadcaster; grant select on os.liveness to os_broadcaster",
    undo: "revoke select on os.liveness from os_broadcaster; revoke usage on schema os from os_broadcaster",
    mustBeRed: ["T1.2 os_broadcaster holds nothing of its own", "T1.1 nothing else in the database rests on os_broadcaster"],
  },
  {
    file: "break-T1.7-the-owner-made-a-member-of-anon.out",
    what: "os_owner made a member of anon, inheriting — the first way SPEC §4.1 refuses",
    apply: "grant anon to os_owner with inherit true",
    undo: "revoke anon from os_owner",
    mustBeRed: ["T1.7 os_owner cannot write realtime.messages"],
  },
  {
    file: "break-T1.9-the-bridge-by-the-bare-name.out",
    what: "the bridge replaced by one that names its table `messages` without the schema and has no search_path of its own",
    apply: THE_BRIDGE_BY_THE_BARE_NAME,
    undo: "the bridge as it stood",
    mustBeRed: ["T1.9 a table messages and a function send of the caller's own"],
  },
];

const THE_BRIDGE_AS_IT_STANDS = `select pg_catalog.pg_get_functiondef('${BRIDGE}'::pg_catalog.regprocedure)`;

describe("piece 9 T1 — every case seen red by a deliberate break, and green again once the break is undone", () => {
  let theBridgeAsItStood = "";

  afterAll(async () => {
    await removeTheDoor().catch(() => undefined);
    await command("down", 60_000).catch(() => undefined);
  }, 90_000);

  it("an instance, the real chain with its fifth file, the logins, the trial door", { timeout: 200_000 }, async () => {
    expect((await command("fresh", 180_000)).lastLine).toMatch(/^INSTANCE_UP /);
    expect((await chainCommand(["up"], 60_000)).lines.at(-1)).toBe("CHAIN_GREEN applied=5 standing=5 functions=1 reference=0");
    expect((await logins(60_000)).lastLine).toMatch(/^LOGINS_SET logins=4 /);
    await makeTheDoor();
    theBridgeAsItStood = String(await onTheInstance((installer) => valueOf(installer, THE_BRIDGE_AS_IT_STANDS)));
  });

  it("without a break every case is green", { timeout: 60_000 }, async () => {
    const results = await everyCase();
    expect(results).toHaveLength(cases.length);
    expect(redOf(results)).toEqual([]);
  });

  for (const broken of BREAKS) {
    it(`${broken.what} → red: ${broken.mustBeRed.join(" · ")}`, { timeout: 90_000 }, async () => {
      const undo = broken.undo === "the bridge as it stood" ? theBridgeAsItStood : broken.undo;
      await asTheSuperuser(broken.apply);
      let under: Result[];
      try {
        under = await everyCase();
      } finally {
        await asTheSuperuser(undo);
      }
      const after = await everyCase();
      const bridgeNow = String(await onTheInstance((installer) => valueOf(installer, THE_BRIDGE_AS_IT_STANDS)));
      const lines = [
        `THE BREAK (committed by the bench's superuser on an instance made for this run): ${broken.what}`,
        `  applied: ${broken.apply}`,
        `  undone:  ${broken.undo}`,
        "",
        `UNDER THE BREAK — ${redOf(under).length} of ${under.length} cases red:`,
        ...under.map((result) => (result.red === undefined ? `  green  ${short(result.name)}` : `  RED    ${result.name}\n      ${result.red.replaceAll("\n", "\n      ")}`)),
        "",
        `AFTER THE BREAK WAS UNDONE — ${redOf(after).length} of ${after.length} cases red; the bridge's definition ${bridgeNow === theBridgeAsItStood ? "is" : "IS NOT"} as it stood before the first break`,
        ...after.map((result) => (result.red === undefined ? `  green  ${short(result.name)}` : `  RED    ${result.name}\n      ${result.red}`)),
        "",
      ];
      writeFileSync(`${HERE}${broken.file}`, lines.join("\n"));
      for (const start of broken.mustBeRed) expect(redOf(under).filter((name) => name.startsWith(start)), start).toHaveLength(1);
      expect(redOf(after)).toEqual([]);
      expect(bridgeNow).toBe(theBridgeAsItStood);
    });
  }

  it("down → INSTANCE_DOWN", { timeout: 60_000 }, async () => {
    await removeTheDoor();
    expect((await command("down", 55_000)).lastLine).toBe("INSTANCE_DOWN");
  });
});
