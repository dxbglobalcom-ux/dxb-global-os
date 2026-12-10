// Evidence for piece 9's T1, the corrections after the second audit — not a locked test: the cases that are green
// with the old fifth file and with the corrected one (they rest on os.broadcast and on the platform, not on the two
// policies' new terms) seen RED by a deliberate break, and each new term of the policies left out by itself. The form
// is the first round's (../../../runs/t1/breaks.test.ts): one instance made for it and destroyed; each break is
// COMMITTED by the bench's superuser, every door case is run as the test file runs it, the break is undone, and every
// case is run again and must be green. One file per break is written beside this one.
// Run: bench-run.sh new pnpm -s exec vitest run --config <this directory>/breaks.vitest.config.ts
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { command } from "../../../../../../../../../../foundation/tests/bench/fixtures/real-bench.ts";
import { chainCommand } from "../../../../../../../../../../foundation/tests/chain/fixtures/command.ts";
import { columnOf, valueOf } from "../../../../../../../../../../foundation/tests/chain/fixtures/looking.ts";
import { onTheInstance } from "../../../../../../../../../../foundation/tests/chain/fixtures/throwaway-database.ts";
import { logins } from "../../../../../../../../../../foundation/tests/roles/fixtures/bench-command.ts";
import type { Step } from "../../../../../../../../../../foundation/tests/roles/fixtures/the-run.ts";
import { asTheSuperuser } from "../../../../../../../../../../foundation/tests/snapshot/fixtures/superuser.ts";
import { doorFinalState } from "../../../../../../../../../../foundation/tests/broadcast/cases/door-final-state.ts";
import { doorLoudWhereThePlatformIsSilent } from "../../../../../../../../../../foundation/tests/broadcast/cases/door-loud-where-the-platform-is-silent.ts";
import { doorRefusals } from "../../../../../../../../../../foundation/tests/broadcast/cases/door-refusals.ts";
import { doorTemporaryNames } from "../../../../../../../../../../foundation/tests/broadcast/cases/door-temporary-names.ts";
import { doorTheCallersSession } from "../../../../../../../../../../foundation/tests/broadcast/cases/door-the-callers-session.ts";
import { doorTheDaysPartition } from "../../../../../../../../../../foundation/tests/broadcast/cases/door-the-days-partition.ts";
import { doorTheOwnerOutsideOs } from "../../../../../../../../../../foundation/tests/broadcast/cases/door-the-owner-outside-os.ts";
import { doorThePoliciesWall } from "../../../../../../../../../../foundation/tests/broadcast/cases/door-the-policies-wall.ts";
import { doorTheRestrictivePolicy } from "../../../../../../../../../../foundation/tests/broadcast/cases/door-the-restrictive-policy.ts";
import { doorTheRowLands } from "../../../../../../../../../../foundation/tests/broadcast/cases/door-the-row-lands.ts";
import { doorWhoElseWrites } from "../../../../../../../../../../foundation/tests/broadcast/cases/door-who-else-writes.ts";
import { doorWhoMayCall } from "../../../../../../../../../../foundation/tests/broadcast/cases/door-who-may-call.ts";
import { makeTheDoor, removeTheDoor, removeTheDoorOfTheOldForm } from "../../../../../../../../../../foundation/tests/broadcast/fixtures/the-door.ts";

const HERE = fileURLToPath(new URL(".", import.meta.url));

// Every door case, by its name, as the test file hands them to vitest and in its order.
const cases: [name: string, body: () => Promise<void>][] = [];
const collect: Step = (name, _timeoutMs, body) => void cases.push([name, body]);
for (const register of [doorFinalState, doorTheOwnerOutsideOs, doorWhoMayCall, doorTheRowLands, doorRefusals, doorThePoliciesWall, doorTheRestrictivePolicy, doorTheDaysPartition, doorLoudWhereThePlatformIsSilent, doorTemporaryNames, doorTheCallersSession, doorWhoElseWrites]) register(collect);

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

const BROADCAST = "os.broadcast(pg_catalog.text, pg_catalog.text, pg_catalog.jsonb)";

// os.broadcast as db/functions/broadcast.sql writes it, in parts: a break says one part another way.
const HEAD = "create or replace function os.broadcast(topic pg_catalog.text, event pg_catalog.text, payload pg_catalog.jsonb) returns void language plpgsql security definer set search_path = pg_catalog, pg_temp";
const ITS_ID = "made_id pg_catalog.uuid := pg_catalog.gen_random_uuid();";
const THE_TOPICS_CHECK = "if topic is null or pg_catalog.left(topic, 3) <> 'os:' or pg_catalog.length(topic) < 4 then raise exception 'os.broadcast: the topic % is not a topic of os', pg_catalog.quote_nullable(topic) using errcode = 'invalid_parameter_value'; end if;";
const THE_EVENTS_CHECK = "if event is null or event = '' then raise exception 'os.broadcast: a message names its event' using errcode = 'invalid_parameter_value'; end if;";
const thePayloadsCheck = (refusedWhen: string): string => `if ${refusedWhen} then raise exception 'os.broadcast: the payload is an object' using errcode = 'invalid_parameter_value'; end if;`;
const THE_PAYLOADS_CHECK = thePayloadsCheck("payload is null or pg_catalog.jsonb_typeof(payload) <> 'object'");
const written = (event: string, isPrivate: string): string =>
  `insert into os.realtime_messages (id, payload, event, topic, private, extension) values (made_id, payload || pg_catalog.jsonb_build_object('id', made_id), ${event}, topic, ${isPrivate}, 'broadcast');`;

const broadcastAs = (payloadsCheck: string, write: string): string =>
  `${HEAD} as $broken$ declare ${ITS_ID} begin ${THE_TOPICS_CHECK} ${THE_EVENTS_CHECK} ${payloadsCheck} ${write} end $broken$`;

// The corrected check in its six terms, as the fifth file words them: a break leaves one out of both policies.
const TOPIC_EXTENSION_PRIVATE = "topic like 'os:_%' and extension = 'broadcast' and private";
const [THE_EVENT_TERM, THE_KIND_TERM, THE_ID_TERM] = ["event <> ''", "jsonb_typeof(payload) = 'object'", "payload ->> 'id' = id::text"];
const bothPoliciesCheck = (...terms: string[]): string =>
  ["os_broadcast_send", "os_broadcast_send_only"].map((policy) => `alter policy ${policy} on realtime.messages with check (${[TOPIC_EXTENSION_PRIVATE, ...terms].join(" and ")})`).join("; ");
const THE_POLICIES_AS_THE_FILE_MAKES_THEM = bothPoliciesCheck(THE_EVENT_TERM, THE_KIND_TERM, THE_ID_TERM);

type Break = { file: string; what: string; apply: string; undo: string | "os.broadcast as it stood"; mustBeRed: string[]; mustStayGreen?: string[] };

const BREAKS: Break[] = [
  {
    file: "break-T1.4-os.broadcast-takes-private-from-the-payload.out",
    what: "os.broadcast replaced by one that takes `private` from the payload where the payload says it: the row is no longer the constants'",
    apply: broadcastAs(THE_PAYLOADS_CHECK, written("event", "coalesce((payload ->> 'private')::pg_catalog.bool, true)")),
    undo: "os.broadcast as it stood",
    mustBeRed: ["T1.4 nothing of the payload reaches a column"],
  },
  {
    file: "break-T1.4-os.broadcast-takes-the-event-from-the-payload.out",
    what: "os.broadcast replaced by one that takes the event from the payload where the payload says one: a row the policies take, and not the arguments'",
    apply: broadcastAs(THE_PAYLOADS_CHECK, written("coalesce(payload ->> 'event', event)", "true")),
    undo: "os.broadcast as it stood",
    mustBeRed: ["T1.4 nothing of the payload reaches a column"],
  },
  {
    file: "break-T1.5-os.broadcast-lets-json-null-through.out",
    what: "os.broadcast replaced by one whose check of the payload lets JSON null through",
    apply: broadcastAs(thePayloadsCheck("payload is null or pg_catalog.jsonb_typeof(payload) not in ('object', 'null')"), written("event", "true")),
    undo: "os.broadcast as it stood",
    mustBeRed: ["T1.5 os.broadcast refuses a payload that is not an object"],
  },
  {
    file: "break-T1.10-os_owner-given-bypassrls.out",
    what: "os_owner given BYPASSRLS: the two policies no longer hold it, and a caller's row_security = off silences the wall",
    apply: "alter role os_owner bypassrls",
    undo: "alter role os_owner nobypassrls",
    mustBeRed: ["T1.10 the caller cannot silence the wall", "T1.11 who else may write an os: row", "T1.11 the roles that hold INSERT", "T1.6 behind os.broadcast the policies hold", "T1.6 the restrictive policy is what holds", "T1.6 the restrictive policy holds the payload's kind too"],
  },
  {
    file: "break-T1.11-authenticated-given-bypassrls.out",
    what: "authenticated given BYPASSRLS: every signed-in client writes and reads every row",
    apply: "alter role authenticated bypassrls",
    undo: "alter role authenticated nobypassrls",
    mustBeRed: ["T1.11 who else may write an os: row", "T1.11 who reads every row", "T1.11 the roles that hold INSERT"],
  },
  {
    file: "break-T1.11-an-insert-policy-added-for-authenticated.out",
    what: "an INSERT policy added for authenticated: `for insert to authenticated with check (true)`",
    apply: "create policy t1_break on realtime.messages for insert to authenticated with check (true)",
    undo: "drop policy t1_break on realtime.messages",
    mustBeRed: ["T1.11 the roles that hold INSERT", "T1.1 realtime.messages has exactly four policies"],
  },
  {
    file: "break-T1.6-the-event-term-left-out-of-both-policies.out",
    what: "the term `event <> ''` left out of both send policies",
    apply: bothPoliciesCheck(THE_KIND_TERM, THE_ID_TERM),
    undo: THE_POLICIES_AS_THE_FILE_MAKES_THEM,
    mustBeRed: ["T1.6 behind os.broadcast the policies hold", "T1.1 realtime.messages has exactly four policies"],
  },
  {
    file: "break-T1.6-the-id-term-left-out-of-both-policies.out",
    what: "the term `payload ->> 'id' = id::text` left out of both send policies",
    apply: bothPoliciesCheck(THE_EVENT_TERM, THE_KIND_TERM),
    undo: THE_POLICIES_AS_THE_FILE_MAKES_THEM,
    mustBeRed: ["T1.6 behind os.broadcast the policies hold", "T1.1 realtime.messages has exactly four policies"],
  },
  {
    file: "break-T1.6-the-kind-term-left-out-of-both-policies.out",
    what: "the term `jsonb_typeof(payload) = 'object'` left out of both send policies — a payload that is no object carries no id, so the id term refuses it still: only the catalogue's reading sees this term gone",
    apply: bothPoliciesCheck(THE_EVENT_TERM, THE_ID_TERM),
    undo: THE_POLICIES_AS_THE_FILE_MAKES_THEM,
    mustBeRed: ["T1.1 realtime.messages has exactly four policies"],
    mustStayGreen: ["T1.6 behind os.broadcast the policies hold", "T1.6 the restrictive policy holds the payload's kind too"],
  },
];

const OS_BROADCAST_AS_IT_STANDS = `select pg_catalog.pg_get_functiondef('${BROADCAST}'::pg_catalog.regprocedure)`;
const WHAT_A_BREAK_COULD_LEAVE = `
select r.rolname::text || ' bypassrls=' || r.rolbypassrls from pg_catalog.pg_roles r where r.rolname in ('os_owner', 'authenticated')
union all
select p.policyname::text || ' with check ' || coalesce(p.with_check, '-') from pg_catalog.pg_policies p where p.schemaname = 'realtime' and p.tablename = 'messages'
order by 1`;

describe("piece 9 T1, the corrections — the cases seen red by a deliberate break, and green again once the break is undone", () => {
  let osBroadcastAsItStood = "";
  let whatStoodBeforeTheFirstBreak: string[] = [];

  afterAll(async () => {
    await removeTheDoor().catch(() => undefined);
    await removeTheDoorOfTheOldForm().catch(() => undefined);
    await command("down", 60_000).catch(() => undefined);
  }, 90_000);

  it("an instance, the real chain with the corrected fifth file, the logins, the trial door", { timeout: 200_000 }, async () => {
    expect((await command("fresh", 180_000)).lastLine).toMatch(/^INSTANCE_UP /);
    expect((await chainCommand(["up"], 60_000)).lines.at(-1)).toBe("CHAIN_GREEN applied=5 standing=5 functions=2 reference=0");
    expect((await logins(60_000)).lastLine).toMatch(/^LOGINS_SET logins=4 /);
    await makeTheDoor();
    osBroadcastAsItStood = String(await onTheInstance((installer) => valueOf(installer, OS_BROADCAST_AS_IT_STANDS)));
    whatStoodBeforeTheFirstBreak = await onTheInstance((installer) => columnOf(installer, WHAT_A_BREAK_COULD_LEAVE));
  });

  it("without a break every case is green", { timeout: 60_000 }, async () => {
    const results = await everyCase();
    expect(results).toHaveLength(cases.length);
    expect(redOf(results)).toEqual([]);
  });

  for (const broken of BREAKS) {
    it(`${broken.what} → red: ${broken.mustBeRed.join(" · ")}`, { timeout: 90_000 }, async () => {
      const undo = broken.undo === "os.broadcast as it stood" ? osBroadcastAsItStood : broken.undo;
      await asTheSuperuser(broken.apply);
      let under: Result[];
      try {
        under = await everyCase();
      } finally {
        await asTheSuperuser(undo);
      }
      const after = await everyCase();
      const osBroadcastNow = String(await onTheInstance((installer) => valueOf(installer, OS_BROADCAST_AS_IT_STANDS)));
      const whatStandsNow = await onTheInstance((installer) => columnOf(installer, WHAT_A_BREAK_COULD_LEAVE));
      const nothingRemains = osBroadcastNow === osBroadcastAsItStood && JSON.stringify(whatStandsNow) === JSON.stringify(whatStoodBeforeTheFirstBreak);
      const lines = [
        `THE BREAK (committed by the bench's superuser on an instance made for this run, and undone): ${broken.what}`,
        `  applied: ${broken.apply}`,
        `  undone:  ${broken.undo}`,
        "",
        `UNDER THE BREAK — ${redOf(under).length} of ${under.length} cases red:`,
        ...under.map((result) => (result.red === undefined ? `  green  ${short(result.name)}` : `  RED    ${result.name}\n      ${result.red.replaceAll("\n", "\n      ")}`)),
        "",
        `AFTER THE BREAK WAS UNDONE — ${redOf(after).length} of ${after.length} cases red; os.broadcast's definition, the two roles' BYPASSRLS and the policies' checks ${nothingRemains ? "are" : "ARE NOT"} as they stood before the first break`,
        ...after.map((result) => (result.red === undefined ? `  green  ${short(result.name)}` : `  RED    ${result.name}\n      ${result.red}`)),
        "",
      ];
      writeFileSync(`${HERE}${broken.file}`, lines.join("\n"));
      for (const start of broken.mustBeRed) expect(redOf(under).filter((name) => name.startsWith(start)), start).toHaveLength(1);
      for (const start of broken.mustStayGreen ?? []) expect(redOf(under).filter((name) => name.startsWith(start)), start).toHaveLength(0);
      expect(redOf(after)).toEqual([]);
      expect(whatStandsNow).toEqual(whatStoodBeforeTheFirstBreak);
      expect(osBroadcastNow).toBe(osBroadcastAsItStood);
    });
  }

  it("down → INSTANCE_DOWN", { timeout: 60_000 }, async () => {
    await removeTheDoor();
    expect((await command("down", 55_000)).lastLine).toBe("INSTANCE_DOWN");
  });
});
