// Evidence for piece 9's T4, not a locked test: the assertions the fifth file brought into the separation proof
// (foundation/tests/separation, the attempts and the old system) seen RED by a deliberate break, and green again once
// the break is undone. One instance made for it and destroyed. It is built as the old system's module builds its own —
// the chain's first two files, the matrix read, the real chain on top — and T2.5's breaks are held there; then the
// logins and the new side's fixture, as the attempts' module has them, and the attempts' breaks. (T2.5's first case
// runs `chain up`, which is red by the fixture's two functions while they stand in os: so the two halves, in order.)
// Each break is committed by the installer, or by the owner of os where the thing is the owner's: a membership whose
// option is changed must be changed by its own grantor, or it would become a second row. The one break the platform
// keeps from the installer — a grant to the reserved role pgbouncer — is the superuser's, made and removed whole.
// One file per break is written beside this one.
// Run: bench-run.sh green pnpm -s exec vitest run --config <this directory>/breaks.vitest.config.ts
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { command } from "../../../../../../../foundation/tests/bench/fixtures/real-bench.ts";
import { removeTheChainRoots } from "../../../../../../../foundation/tests/chain/fixtures/chain-on-disk.ts";
import { columnOf } from "../../../../../../../foundation/tests/chain/fixtures/looking.ts";
import { onTheInstance } from "../../../../../../../foundation/tests/chain/fixtures/throwaway-database.ts";
import { logins } from "../../../../../../../foundation/tests/roles/fixtures/bench-command.ts";
import type { Step } from "../../../../../../../foundation/tests/roles/fixtures/the-run.ts";
import { asTheInstaller, asTheOwner } from "../../../../../../../foundation/tests/snapshot/fixtures/changes.ts";
import { asTheSuperuser } from "../../../../../../../foundation/tests/snapshot/fixtures/superuser.ts";
import { theNamedExceptions, theNewSidesFixtureRemoved, theOtherDirection } from "../../../../../../../foundation/tests/separation/cases/attempts-other-direction.ts";
import { setRoleOutward } from "../../../../../../../foundation/tests/separation/cases/attempts-set-role.ts";
import { type TheMatrices, nobodyLosesNobodyGains, theMatrixBeforeTheThirdFile } from "../../../../../../../foundation/tests/separation/cases/old-system-nobody-loses.ts";

const HERE = fileURLToPath(new URL(".", import.meta.url));

type Case = [name: string, body: () => Promise<void>];

/** The cases a module's function hands to vitest, by name, in its order. */
function casesOf(register: (step: Step) => void): Case[] {
  const cases: Case[] = [];
  register((name, _timeoutMs, body) => void cases.push([name, body]));
  return cases;
}

const matrices: TheMatrices = {};
const [theMatrixBefore] = casesOf((step) => theMatrixBeforeTheThirdFile(step, matrices));
const [theFixtureMade, ...theOtherDirectionsCases] = casesOf(theOtherDirection);
const [theFixtureRemoved] = casesOf(theNewSidesFixtureRemoved);

// The cases the breaks are held against. The old system's: T2.5's three (the first runs `chain up` and reads the
// matrix again). The attempts': C.6, the step that accounts for the outside logins and C.7, C.8's three.
const ofTheOldSystem: Case[] = casesOf((step) => nobodyLosesNobodyGains(step, matrices));
const ofTheAttempts: Case[] = [...casesOf(setRoleOutward), ...theOtherDirectionsCases, ...casesOf(theNamedExceptions)];

type Result = { name: string; red: string | undefined; differs: string[]; received?: unknown };

/** Where two compared lists do not say the same, position by position: `<expected> ← <received>`. Anything else compared is said whole. */
function differences(expected: unknown, received: unknown): string[] {
  if (!Array.isArray(expected) || !Array.isArray(received)) return [`${JSON.stringify(expected)} ← ${JSON.stringify(received)}`];
  const differs: string[] = [];
  for (let at = 0; at < Math.max(expected.length, received.length); at++) {
    if (JSON.stringify(expected[at]) !== JSON.stringify(received[at])) differs.push(`${String(expected[at] ?? "nothing")} ← ${String(received[at] ?? "nothing")}`);
  }
  return differs;
}

/** Each of the cases run once, in order: green, or what it failed on — the assertion's own words and what it compared. */
async function everyCase(cases: Case[]): Promise<Result[]> {
  const results: Result[] = [];
  for (const [name, body] of cases) {
    try {
      await body();
      results.push({ name, red: undefined, differs: [] });
    } catch (failure) {
      const { message, expected, actual } = failure as { message?: string; expected?: unknown; actual?: unknown };
      const compared = expected === undefined && actual === undefined ? "" : `\n      expected: ${JSON.stringify(expected)}\n      received: ${JSON.stringify(actual)}`;
      results.push({ name, red: `${message ?? String(failure)}${compared}`, differs: differences(expected, actual), received: actual });
    }
  }
  return results;
}

const redOf = (results: Result[]): string[] => results.filter((result) => result.red !== undefined).map((result) => result.name);
const short = (name: string): string => name.slice(0, 120);

// What must stand at the end as it stood before the first break: every membership row that names os_broadcaster, the
// stored ACLs of the two schemas and of the function a break grants on.
const WHAT_THE_BREAKS_TOUCH = `
select said from (
  select 'member: ' || m.roleid::pg_catalog.regrole::text || ' has the member ' || m.member::pg_catalog.regrole::text || ' admin=' || m.admin_option::text
         || ' inherit=' || m.inherit_option::text || ' set=' || m.set_option::text || ' by ' || m.grantor::pg_catalog.regrole::text as said
    from pg_catalog.pg_auth_members m where pg_catalog.to_regrole('os_broadcaster') in (m.roleid, m.member)
  union all
  select 'acl of schema ' || n.nspname::text || ': ' || coalesce(n.nspacl::text, 'NULL') from pg_catalog.pg_namespace n where n.nspname in ('os', 'os_broadcast')
  union all
  select 'in os_broadcast: ' || p.oid::pg_catalog.regprocedure::text || ' of ' || p.proowner::pg_catalog.regrole::text || ' acl ' || coalesce(p.proacl::text, 'NULL')
         || ' definition md5 ' || pg_catalog.md5(pg_catalog.pg_get_functiondef(p.oid))
    from pg_catalog.pg_proc p where p.pronamespace = pg_catalog.to_regnamespace('os_broadcast')
  union all
  select 'acl of function public.resolve_setting(text, uuid): ' || coalesce(p.proacl::text, 'NULL') from pg_catalog.pg_proc p where p.oid = 'public.resolve_setting(text, uuid)'::pg_catalog.regprocedure) all_of_it
 order by said collate "C"`;
const whatTheBreaksTouch = (): Promise<string[]> => onTheInstance((installer) => columnOf(installer, WHAT_THE_BREAKS_TOUCH));

/** `differs`: the positions the red case's two lists differ in, exactly — or, where it compared no two lists, what its received list holds and what it lacks. */
type Break = {
  file: string;
  what: string;
  by: "the installer" | "the owner of os" | "the bench's superuser";
  apply: string[];
  undo: string[];
  mustBeRed: string;
  differs: string[] | { receivedHolds: string; receivedLacks: string };
};

const PLANTED = "public.resolve_setting(text, uuid)";

const BREAKS_OF_THE_OLD_SYSTEM: Break[] = [
  {
    file: "break-T2.5-a-cell-anon-does-not-hold.out",
    what: `EXECUTE on ${PLANTED} — a definer routine anon does not hold — granted to os_broadcaster`,
    by: "the installer",
    apply: [`grant execute on function ${PLANTED} to os_broadcaster`],
    undo: [`revoke execute on function ${PLANTED} from os_broadcaster`],
    mustBeRed: "T2.5 the real chain on top",
    differs: [`nothing ← os_broadcaster alone: ${PLANTED}`],
  },
  {
    file: "break-T2.5-the-membership-no-longer-inherits.out",
    what: "os_broadcaster's membership in anon set to inherit false: its row is empty, the 22 not in it",
    by: "the installer",
    apply: ["grant anon to os_broadcaster with inherit false, set false"],
    undo: ["grant anon to os_broadcaster with inherit true, set false"],
    mustBeRed: "T2.5 the real chain on top",
    differs: ["nothing ← os_broadcaster"],
  },
];

const BREAKS_OF_THE_ATTEMPTS: Break[] = [
  {
    file: "break-C.6-a-login-may-become-the-role.out",
    what: "os_broadcaster granted to the login os_engine, with set",
    by: "the installer",
    apply: ["grant os_broadcaster to os_engine with set true, inherit false"],
    undo: ["revoke os_broadcaster from os_engine"],
    mustBeRed: "C.6 set role, outward",
    differs: ['42501 permission denied to set role "os_broadcaster" ← allowed'],
  },
  {
    file: "break-C.7-an-outside-role-may-become-the-role.out",
    what: "os_broadcaster granted to the outside login pgbouncer, with set",
    by: "the bench's superuser",
    apply: ["grant os_broadcaster to pgbouncer with set true, inherit false"],
    undo: ["revoke os_broadcaster from pgbouncer"],
    mustBeRed: "C.7 the other direction",
    differs: ['42501 permission denied to set role "os_broadcaster" ← allowed'],
  },
  {
    file: "break-C.7-an-outside-role-reaches-the-bridges-schema.out",
    what: "USAGE on os_broadcast granted to the outside login pgbouncer: its call of the bridge is refused at the function, no longer at the schema",
    by: "the owner of os",
    apply: ["grant usage on schema os_broadcast to pgbouncer"],
    undo: ["revoke usage on schema os_broadcast from pgbouncer"],
    mustBeRed: "C.7 the other direction",
    differs: ["nothing ← call os_broadcast.send(text, text, jsonb) → 42501 permission denied for function send"],
  },
  {
    file: "break-C.7-an-outside-role-may-make-in-the-bridges-schema.out",
    what: "CREATE on os_broadcast granted to the outside login pgbouncer",
    by: "the owner of os",
    apply: ["grant create on schema os_broadcast to pgbouncer"],
    undo: ["revoke create on schema os_broadcast from pgbouncer"],
    mustBeRed: "C.7 the other direction",
    differs: ["42501 permission denied for schema os_broadcast ← allowed"],
  },
  {
    file: "break-C.7-the-bridge-under-another-name.out",
    what: "the bridge renamed: no call of os_broadcast.send(text, text, jsonb) is among what an outside identity tried",
    by: "the bench's superuser",
    apply: ["alter function os_broadcast.send(text, text, jsonb) rename to sep_break_renamed"],
    undo: ["alter function os_broadcast.sep_break_renamed(text, text, jsonb) rename to send"],
    mustBeRed: "C.7 the other direction",
    differs: { receivedHolds: "call os_broadcast.sep_break_renamed(text, text, jsonb)", receivedLacks: "call os_broadcast.send(text, text, jsonb)" },
  },
  {
    file: "break-C.8-the-installers-set-taken.out",
    what: "the installer's SET on os_broadcaster revoked — given back exactly as the file gave it: with set true, inherit false",
    by: "the installer",
    apply: ["revoke set option for os_broadcaster from postgres granted by postgres"],
    undo: ["grant os_broadcaster to postgres with set true, inherit false"],
    mustBeRed: "C.8 postgres reads",
    differs: ['allowed ← 42501 permission denied to set role "os_broadcaster"'],
  },
  {
    file: "break-C.8-the-role-reads-os.out",
    what: "USAGE on os and SELECT on the fixture's table granted to os_broadcaster",
    by: "the owner of os",
    apply: ["grant usage on schema os to os_broadcaster", "grant select on os.sep_rows to os_broadcaster"],
    undo: ["revoke select on os.sep_rows from os_broadcaster", "revoke usage on schema os from os_broadcaster"],
    mustBeRed: "C.8 postgres reads",
    differs: ["42501 permission denied for schema os ← allowed"],
  },
];

function committed(by: Break["by"], statements: string[]): Promise<void> {
  if (by === "the bench's superuser") return asTheSuperuser(statements.join("; "));
  return by === "the installer" ? asTheInstaller(...statements) : asTheOwner(...statements);
}

describe("piece 9 T4 — the separation proof's new assertions seen red by a deliberate break, and green again once the break is undone", () => {
  let asItStood: string[] = [];

  afterAll(async () => {
    await command("down", 60_000).catch(() => undefined);
    removeTheChainRoots();
  }, 90_000);

  /** Green before any break of its half: said in a file, with what the breaks touch as it stands. */
  async function greenWithoutABreak(cases: Case[], file: string): Promise<void> {
    const results = await everyCase(cases);
    const touched = await whatTheBreaksTouch();
    writeFileSync(`${HERE}${file}`, `WITHOUT A BREAK — ${redOf(results).length} of ${results.length} cases red:\n${results.map((result) => (result.red === undefined ? `  green  ${short(result.name)}` : `  RED    ${result.name}\n      ${result.red}`)).join("\n")}\n\nWHAT THE BREAKS TOUCH, AS IT STANDS:\n${touched.map((line) => `  ${line}`).join("\n")}\n`);
    expect(redOf(results)).toEqual([]);
    expect(results).toHaveLength(cases.length);
  }

  function seenRed(broken: Break, cases: Case[]): void {
    it(`${broken.what} → red: ${broken.mustBeRed}`, { timeout: 90_000 }, async () => {
      await committed(broken.by, broken.apply);
      let under: Result[];
      let touchedUnder: string[];
      try {
        touchedUnder = await whatTheBreaksTouch();
        under = await everyCase(cases);
      } finally {
        await committed(broken.by, broken.undo);
      }
      const after = await everyCase(cases);
      const touchedAfter = await whatTheBreaksTouch();
      const lines = [
        `THE BREAK (committed by ${broken.by} on an instance made for this run): ${broken.what}`,
        ...broken.apply.map((statement) => `  applied: ${statement}`),
        ...broken.undo.map((statement) => `  undone:  ${statement}`),
        "",
        "WHAT THE BREAKS TOUCH, UNDER THE BREAK:",
        ...touchedUnder.map((line) => `  ${line}`),
        "",
        `UNDER THE BREAK — ${redOf(under).length} of ${under.length} cases red:`,
        ...under.map((result) => (result.red === undefined ? `  green  ${short(result.name)}` : `  RED    ${result.name}\n      ${result.red.replaceAll("\n", "\n      ")}\n      differs (expected ← received): ${JSON.stringify(result.differs)}`)),
        "",
        `AFTER THE BREAK WAS UNDONE — ${redOf(after).length} of ${after.length} cases red; what the breaks touch ${JSON.stringify(touchedAfter) === JSON.stringify(asItStood) ? "stands" : "DOES NOT STAND"} as before the first break:`,
        ...after.map((result) => (result.red === undefined ? `  green  ${short(result.name)}` : `  RED    ${result.name}\n      ${result.red}`)),
        ...touchedAfter.map((line) => `  ${line}`),
        "",
      ];
      writeFileSync(`${HERE}${broken.file}`, lines.join("\n"));
      const theRed = under.filter((result) => result.red !== undefined && result.name.startsWith(broken.mustBeRed));
      expect(theRed.map((result) => result.name), broken.mustBeRed).toHaveLength(1);
      if (Array.isArray(broken.differs)) expect(theRed[0]?.differs, "the case is red by what the break did, and by nothing else").toEqual(broken.differs);
      else {
        expect(theRed[0]?.red, "the case is red where it asks that the bridge was tried").toContain("ArrayContaining");
        expect(theRed[0]?.received).toContain(broken.differs.receivedHolds);
        expect(theRed[0]?.received).not.toContain(broken.differs.receivedLacks);
      }
      expect(touchedUnder).not.toEqual(asItStood);
      expect(redOf(after)).toEqual([]);
      expect(touchedAfter).toEqual(asItStood);
    });
  }

  it("an instance; the chain's first two files, and the matrix before the third read there", { timeout: 200_000 }, async () => {
    expect((await command("fresh", 180_000)).lastLine).toMatch(/^INSTANCE_UP /);
    if (theMatrixBefore === undefined) throw new Error("the matrix's step was not handed over");
    await theMatrixBefore[1]();
    expect(matrices.before?.roles).not.toContain("os_broadcaster");
  });

  it("without a break the old system's cases are green — the first runs the real chain on top; three membership rows name os_broadcaster", { timeout: 120_000 }, async () => {
    await greenWithoutABreak(ofTheOldSystem, "breaks-00-the-old-system-without-a-break.out");
    asItStood = await whatTheBreaksTouch();
    expect(asItStood.filter((line) => line.startsWith("member: "))).toHaveLength(3);
  });

  for (const broken of BREAKS_OF_THE_OLD_SYSTEM) seenRed(broken, ofTheOldSystem);

  it("the logins, the new side's fixture; without a break the attempts' cases are green", { timeout: 120_000 }, async () => {
    expect((await logins(60_000)).lastLine).toMatch(/^LOGINS_SET logins=4 /);
    if (theFixtureMade === undefined) throw new Error("the fixture's step was not handed over");
    await theFixtureMade[1]();
    await greenWithoutABreak(ofTheAttempts, "breaks-01-the-attempts-without-a-break.out");
    expect(await whatTheBreaksTouch()).toEqual(asItStood);
  });

  for (const broken of BREAKS_OF_THE_ATTEMPTS) seenRed(broken, ofTheAttempts);

  it("the new side's fixture removed; what the breaks touched stands as before the first; down → INSTANCE_DOWN", { timeout: 90_000 }, async () => {
    if (theFixtureRemoved === undefined) throw new Error("the removing step was not handed over");
    await theFixtureRemoved[1]();
    const atTheEnd = await whatTheBreaksTouch();
    writeFileSync(`${HERE}breaks-99-at-the-end.out`, `AT THE END, THE FIXTURE REMOVED — the membership rows that name os_broadcaster and the ACLs the breaks granted on:\n${atTheEnd.map((line) => `  ${line}`).join("\n")}\n`);
    expect(atTheEnd).toEqual(asItStood);
    expect((await command("down", 55_000)).lastLine).toBe("INSTANCE_DOWN");
  });
});
