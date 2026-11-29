// Evidence for piece 9's T1, second round — not a locked test: the cases of foundation/tests/broadcast (the door half)
// seen RED by a deliberate break. One instance made for it and destroyed. Each break is COMMITTED by the bench's
// superuser — the cases act from sessions of their own (a login's over TCP, the installer's), which do not see another
// session's open transaction, so a break inside a transaction rolled back would reach no case — then every case of T1
// is run as the test file runs it, the break is undone, and every case is run again and must be green. One file per
// break is written beside this one.
// Run: bench-run.sh new pnpm -s exec vitest run --config <this directory>/breaks.vitest.config.ts
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { command } from "../../../../../../../../../foundation/tests/bench/fixtures/real-bench.ts";
import { chainCommand } from "../../../../../../../../../foundation/tests/chain/fixtures/command.ts";
import { valueOf } from "../../../../../../../../../foundation/tests/chain/fixtures/looking.ts";
import { onTheInstance } from "../../../../../../../../../foundation/tests/chain/fixtures/throwaway-database.ts";
import { logins } from "../../../../../../../../../foundation/tests/roles/fixtures/bench-command.ts";
import type { Step } from "../../../../../../../../../foundation/tests/roles/fixtures/the-run.ts";
import { rolledBack } from "../../../../../../../../../foundation/tests/separation/fixtures/attempts-forms.ts";
import { asTheSuperuser } from "../../../../../../../../../foundation/tests/snapshot/fixtures/superuser.ts";
import { doorFinalState } from "../../../../../../../../../foundation/tests/broadcast/cases/door-final-state.ts";
import { doorLoudWhereThePlatformIsSilent } from "../../../../../../../../../foundation/tests/broadcast/cases/door-loud-where-the-platform-is-silent.ts";
import { doorRefusals } from "../../../../../../../../../foundation/tests/broadcast/cases/door-refusals.ts";
import { doorTemporaryNames } from "../../../../../../../../../foundation/tests/broadcast/cases/door-temporary-names.ts";
import { doorTheDaysPartition } from "../../../../../../../../../foundation/tests/broadcast/cases/door-the-days-partition.ts";
import { doorTheOwnerOutsideOs } from "../../../../../../../../../foundation/tests/broadcast/cases/door-the-owner-outside-os.ts";
import { doorThePoliciesWall } from "../../../../../../../../../foundation/tests/broadcast/cases/door-the-policies-wall.ts";
import { doorTheRestrictivePolicy } from "../../../../../../../../../foundation/tests/broadcast/cases/door-the-restrictive-policy.ts";
import { doorTheRowLands } from "../../../../../../../../../foundation/tests/broadcast/cases/door-the-row-lands.ts";
import { doorWhoMayCall } from "../../../../../../../../../foundation/tests/broadcast/cases/door-who-may-call.ts";
import { makeTheDoor, removeTheDoor, removeTheDoorOfTheOldForm } from "../../../../../../../../../foundation/tests/broadcast/fixtures/the-door.ts";

const HERE = fileURLToPath(new URL(".", import.meta.url));

// Every case of T1, by its name, as the test file hands them to vitest and in its order.
const cases: [name: string, body: () => Promise<void>][] = [];
const collect: Step = (name, _timeoutMs, body) => void cases.push([name, body]);
for (const register of [doorFinalState, doorTheOwnerOutsideOs, doorWhoMayCall, doorTheRowLands, doorRefusals, doorThePoliciesWall, doorTheRestrictivePolicy, doorTheDaysPartition, doorLoudWhereThePlatformIsSilent, doorTemporaryNames]) register(collect);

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

// os.broadcast as the round's file writes it, in parts: a break leaves one part out or says it another way.
const HEAD = "create or replace function os.broadcast(topic pg_catalog.text, event pg_catalog.text, payload pg_catalog.jsonb) returns void language plpgsql security definer";
const THE_HOUSE_FORM = "set search_path = pg_catalog, pg_temp";
const ITS_ID = "made_id pg_catalog.uuid := pg_catalog.gen_random_uuid();";
const THE_TOPICS_CHECK = "if topic is null or pg_catalog.left(topic, 3) <> 'os:' or pg_catalog.length(topic) < 4 then raise exception 'os.broadcast: the topic % is not a topic of os', pg_catalog.quote_nullable(topic) using errcode = 'invalid_parameter_value'; end if;";
const THE_EVENTS_CHECK = "if event is null or event = '' then raise exception 'os.broadcast: a message names its event' using errcode = 'invalid_parameter_value'; end if;";
const THE_PAYLOADS_CHECK = "if payload is null or pg_catalog.jsonb_typeof(payload) <> 'object' then raise exception 'os.broadcast: the payload is an object' using errcode = 'invalid_parameter_value'; end if;";
const THE_ROWS_PAYLOAD = "payload || pg_catalog.jsonb_build_object('id', made_id)";
const written = (into: string, payload: string): string => `insert into ${into} (id, payload, event, topic, private, extension) values (made_id, ${payload}, event, topic, true, 'broadcast');`;
const ITS_WRITE = written("os.realtime_messages", THE_ROWS_PAYLOAD);

const broadcastAs = (form: string, declared: string, checks: string[], write: string): string =>
  `${HEAD} ${form} as $broken$ declare ${declared} begin ${checks.join(" ")} ${write} end $broken$`;

const THE_POLICYS_CHECK = "(topic like 'os:_%' and extension = 'broadcast' and private)";

/** In a break's statements: the name of the day's partition, known once the instance stands. */
const THE_DAYS_PARTITION = "<the day's partition>";

type Break = { file: string; what: string; apply: string; undo: string | "os.broadcast as it stood"; mustBeRed: string[] };

const BREAKS: Break[] = [
  {
    file: "break-T1.3-execute-granted-to-a-login.out",
    what: "EXECUTE on os.broadcast granted to the login os_engine",
    apply: `grant execute on function ${BROADCAST} to os_engine`,
    undo: `revoke execute on function ${BROADCAST} from os_engine`,
    mustBeRed: ["T1.3 nobody else may call os.broadcast", "T1.1 os.broadcast(topic text"],
  },
  {
    file: "break-T1.3-select-on-the-view-granted-to-a-login.out",
    what: "SELECT on the view os.realtime_messages granted to the login os_engine",
    apply: "grant select on os.realtime_messages to os_engine",
    undo: "revoke select on os.realtime_messages from os_engine",
    mustBeRed: ["T1.3 the same seven are refused", "T1.1 os.realtime_messages is a view", "T1.1 nobody but its owner holds a privilege on the view"],
  },
  {
    file: "break-T1.6-select-on-the-table-granted-to-the-owner.out",
    what: "SELECT on realtime.messages granted to os_owner: it reads what it wrote",
    apply: "grant select on realtime.messages to os_owner",
    undo: "revoke select on realtime.messages from os_owner",
    mustBeRed: ["T1.6 os_owner inserts and no more", "T1.2 outside os the owner holds exactly one privilege"],
  },
  {
    file: "break-T1.5-the-event-check-left-out.out",
    what: "os.broadcast replaced by one without its check of the event",
    apply: broadcastAs(THE_HOUSE_FORM, ITS_ID, [THE_TOPICS_CHECK, THE_PAYLOADS_CHECK], ITS_WRITE),
    undo: "os.broadcast as it stood",
    mustBeRed: ["T1.5 os.broadcast refuses a message without its event"],
  },
  {
    file: "break-T1.5-the-topic-check-left-out.out",
    what: "os.broadcast replaced by one without its check of the topic: the policies alone refuse",
    apply: broadcastAs(THE_HOUSE_FORM, ITS_ID, [THE_EVENTS_CHECK, THE_PAYLOADS_CHECK], ITS_WRITE),
    undo: "os.broadcast as it stood",
    mustBeRed: ["T1.5 os.broadcast refuses a topic that is not of os"],
  },
  {
    file: "break-T1.5-the-payload-check-left-out.out",
    what: "os.broadcast replaced by one without its check of the payload",
    apply: broadcastAs(THE_HOUSE_FORM, ITS_ID, [THE_TOPICS_CHECK, THE_EVENTS_CHECK], ITS_WRITE),
    undo: "os.broadcast as it stood",
    mustBeRed: ["T1.5 os.broadcast refuses a payload that is not an object"],
  },
  {
    file: "break-T1.6-the-restrictive-policy-dropped.out",
    what: "the restrictive policy os_broadcast_send_only dropped",
    apply: "drop policy os_broadcast_send_only on realtime.messages",
    undo: `create policy os_broadcast_send_only on realtime.messages as restrictive for insert to os_owner with check ${THE_POLICYS_CHECK}`,
    mustBeRed: ["T1.6 the restrictive policy is what holds", "T1.1 realtime.messages has exactly four policies", "T1.2 outside os exactly two policies name os_owner"],
  },
  {
    file: "break-T1.6-the-policies-widened-to-os-alone.out",
    what: "both send policies widened to 'os:%' — the topic os: alone is let in",
    apply: `alter policy os_broadcast_send on realtime.messages with check (topic like 'os:%' and extension = 'broadcast' and private); alter policy os_broadcast_send_only on realtime.messages with check (topic like 'os:%' and extension = 'broadcast' and private)`,
    undo: `alter policy os_broadcast_send on realtime.messages with check ${THE_POLICYS_CHECK}; alter policy os_broadcast_send_only on realtime.messages with check ${THE_POLICYS_CHECK}`,
    mustBeRed: ["T1.6 behind os.broadcast the policies hold", "T1.1 realtime.messages has exactly four policies"],
  },
  {
    file: "break-T1.4-a-callers-id-is-kept.out",
    what: "os.broadcast replaced by one that keeps a caller's id, as the first round's design did",
    apply: broadcastAs(THE_HOUSE_FORM, ITS_ID, [THE_TOPICS_CHECK, THE_EVENTS_CHECK, THE_PAYLOADS_CHECK], written("os.realtime_messages", `case when payload ? 'id' then payload else ${THE_ROWS_PAYLOAD} end`)),
    undo: "os.broadcast as it stood",
    mustBeRed: ["T1.4 the id is the row's, always", "T1.4 two looks cannot be made one"],
  },
  {
    file: "break-T1.7-os.broadcast-swallows-its-failure.out",
    what: "os.broadcast replaced by one that turns every failure of its write into a warning and returns, as realtime.send does",
    apply: broadcastAs(THE_HOUSE_FORM, ITS_ID, [THE_TOPICS_CHECK, THE_EVENTS_CHECK, THE_PAYLOADS_CHECK], `begin ${ITS_WRITE} exception when others then raise warning 'swallowed: %', sqlerrm; end;`),
    undo: "os.broadcast as it stood",
    mustBeRed: ["T1.7 the door is loud where the platform is silent"],
  },
  {
    file: "break-T1.8-os.broadcast-in-the-old-house-form.out",
    what: "A1 again: os.broadcast replaced by one in the OLD house form — search_path '' and its id declared with the bare type uuid",
    apply: broadcastAs("set search_path = ''", "made_id uuid := pg_catalog.gen_random_uuid();", [THE_TOPICS_CHECK, THE_EVENTS_CHECK, THE_PAYLOADS_CHECK], ITS_WRITE),
    undo: "os.broadcast as it stood",
    mustBeRed: ["T1.8 temporary names of the caller's change nothing", "T1.8 THE CONTROL", "T1.1 os.broadcast(topic text"],
  },
  {
    file: "break-T1.8-os.broadcast-names-the-view-bare.out",
    what: "os.broadcast replaced by one that names its view without the schema, on search_path = os: the caller's temporary table is found first",
    apply: broadcastAs("set search_path = os", ITS_ID, [THE_TOPICS_CHECK, THE_EVENTS_CHECK, THE_PAYLOADS_CHECK], written("realtime_messages", THE_ROWS_PAYLOAD)),
    undo: "os.broadcast as it stood",
    mustBeRed: ["T1.8 temporary names of the caller's change nothing", "T1.1 os.broadcast(topic text"],
  },
  {
    file: "break-T1.1-the-beat-in-the-old-house-form.out",
    what: "os.liveness_beat() put back to the old house form: search_path ''",
    apply: "alter function os.liveness_beat() set search_path = ''",
    undo: "alter function os.liveness_beat() set search_path = pg_catalog, pg_temp",
    mustBeRed: ["T1.1 os.broadcast(topic text"],
  },
  {
    file: "break-T1.1-the-view-made-security-invoker.out",
    what: "the view os.realtime_messages made security_invoker",
    apply: "alter view os.realtime_messages set (security_invoker = true)",
    undo: "alter view os.realtime_messages reset (security_invoker)",
    mustBeRed: ["T1.1 os.realtime_messages is a view"],
  },
  {
    file: "break-T1.2-usage-on-realtime-granted-to-the-owner.out",
    what: "USAGE on the schema realtime granted to os_owner — what the installer cannot do and the superuser can: the owner says the table's name",
    apply: "grant usage on schema realtime to os_owner",
    undo: "revoke usage on schema realtime from os_owner",
    mustBeRed: ["T1.2 os_owner is a member of no role", "T1.6 said by the table's own name", "T1.6 a direct INSERT into the day's partition", "T1.2 outside os the owner holds exactly one privilege", "T1.2 the server's own record agrees"],
  },
  {
    file: "break-T1.2-the-owner-made-a-member-of-anon.out",
    what: "os_owner made a member of anon, inheriting — the first way SPEC §4.1 refuses",
    apply: "grant anon to os_owner with inherit true",
    undo: "revoke anon from os_owner",
    mustBeRed: ["T1.2 os_owner is a member of no role", "T1.6 said by the table's own name"],
  },
  {
    file: "break-T1.6-insert-on-the-days-partition-granted-to-anon.out",
    what: "INSERT on the day's partition granted to anon: a row that passes every policy of the table",
    apply: `grant insert on ${THE_DAYS_PARTITION} to anon`,
    undo: `revoke insert on ${THE_DAYS_PARTITION} from anon`,
    mustBeRed: ["T1.6 a direct INSERT into the day's partition"],
  },
];

const OS_BROADCAST_AS_IT_STANDS = `select pg_catalog.pg_get_functiondef('${BROADCAST}'::pg_catalog.regprocedure)`;
const WHERE_A_ROW_OF_TODAY_GOES = "insert into realtime.messages (topic, extension, private, event, payload) values ('os:t1-breaks', 'broadcast', true, 'look', '{}') returning tableoid::pg_catalog.regclass::text";

describe("piece 9 T1, second round — the cases seen red by a deliberate break, and green again once the break is undone", () => {
  let osBroadcastAsItStood = "";
  let theDaysPartition = "";

  afterAll(async () => {
    await removeTheDoor().catch(() => undefined);
    await removeTheDoorOfTheOldForm().catch(() => undefined);
    await command("down", 60_000).catch(() => undefined);
  }, 90_000);

  it("an instance, the real chain with the round's three files, the logins, the trial door", { timeout: 200_000 }, async () => {
    expect((await command("fresh", 180_000)).lastLine).toMatch(/^INSTANCE_UP /);
    expect((await chainCommand(["up"], 60_000)).lines.at(-1)).toBe("CHAIN_GREEN applied=5 standing=5 functions=2 reference=0");
    expect((await logins(60_000)).lastLine).toMatch(/^LOGINS_SET logins=4 /);
    await makeTheDoor();
    osBroadcastAsItStood = String(await onTheInstance((installer) => valueOf(installer, OS_BROADCAST_AS_IT_STANDS)));
    theDaysPartition = String(await onTheInstance((installer) => rolledBack(installer, () => valueOf(installer, WHERE_A_ROW_OF_TODAY_GOES))));
    expect(theDaysPartition).toMatch(/^realtime\.messages_\w+$/);
  });

  it("without a break every case is green", { timeout: 60_000 }, async () => {
    const results = await everyCase();
    expect(results).toHaveLength(cases.length);
    expect(redOf(results)).toEqual([]);
  });

  for (const broken of BREAKS) {
    it(`${broken.what} → red: ${broken.mustBeRed.join(" · ")}`, { timeout: 90_000 }, async () => {
      const apply = broken.apply.replaceAll(THE_DAYS_PARTITION, theDaysPartition);
      const undo = broken.undo === "os.broadcast as it stood" ? osBroadcastAsItStood : broken.undo.replaceAll(THE_DAYS_PARTITION, theDaysPartition);
      await asTheSuperuser(apply);
      let under: Result[];
      try {
        under = await everyCase();
      } finally {
        await asTheSuperuser(undo);
      }
      const after = await everyCase();
      const osBroadcastNow = String(await onTheInstance((installer) => valueOf(installer, OS_BROADCAST_AS_IT_STANDS)));
      const lines = [
        `THE BREAK (committed by the bench's superuser on an instance made for this run, and undone): ${broken.what}`,
        `  applied: ${apply}`,
        `  undone:  ${broken.undo.replaceAll(THE_DAYS_PARTITION, theDaysPartition)}`,
        "",
        `UNDER THE BREAK — ${redOf(under).length} of ${under.length} cases red:`,
        ...under.map((result) => (result.red === undefined ? `  green  ${short(result.name)}` : `  RED    ${result.name}\n      ${result.red.replaceAll("\n", "\n      ")}`)),
        "",
        `AFTER THE BREAK WAS UNDONE — ${redOf(after).length} of ${after.length} cases red; os.broadcast's definition ${osBroadcastNow === osBroadcastAsItStood ? "is" : "IS NOT"} as it stood before the first break`,
        ...after.map((result) => (result.red === undefined ? `  green  ${short(result.name)}` : `  RED    ${result.name}\n      ${result.red}`)),
        "",
      ];
      writeFileSync(`${HERE}${broken.file}`, lines.join("\n"));
      for (const start of broken.mustBeRed) expect(redOf(under).filter((name) => name.startsWith(start)), start).toHaveLength(1);
      expect(redOf(after)).toEqual([]);
      expect(osBroadcastNow).toBe(osBroadcastAsItStood);
    });
  }

  it("down → INSTANCE_DOWN", { timeout: 60_000 }, async () => {
    await removeTheDoor();
    expect((await command("down", 55_000)).lastLine).toBe("INSTANCE_DOWN");
  });
});
