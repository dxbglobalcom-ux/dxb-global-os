import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { NEVER_CALLED, type Predicted, mismatches, named, said } from "../../separation/fixtures/attempts-catalogue.ts";
import { cellSaid, heldBy } from "../../separation/fixtures/attempts-cells.ts";
import { OUTSIDE, USABLE_OUTSIDE } from "../../separation/fixtures/attempts-classes.ts";
import { FORMS, isRefused, isRefusedAtTheObject, refusedAtTheSchema } from "../../separation/fixtures/attempts-forms.ts";
import { asTheInstaller } from "../../snapshot/fixtures/changes.ts";
import { expectTheAuditorComesIn } from "../fixtures/the-auditor.ts";
import { defaultPrivilegesOf, settingsOf } from "../fixtures/the-catalogue.ts";
import { AUDITOR, HELD_IN_NET_AND_PUBLIC, HELD_ON_THE_DATABASES, WHAT_PUBLIC_LEAVES_OPEN } from "../fixtures/the-lists.ts";
import { LOOK_MS, type Step, type TheRun, theBareLogin } from "../fixtures/the-module.ts";
import {
  answeredAsTheAuditor, foundByTheAuditorIn, heldOnTheDatabases, howTheAuditorIsRefusedIn, sweptAsTheAuditor, triedByTheAuditor, triedByTheThrowaway, withTheSeparationsFixture,
} from "../fixtures/the-outside.ts";

// SPEC §7.4 item 5: outside the three schemas it holds what PUBLIC holds and no more — the sweep piece 7 uses for the
// chain's logins (separation's C.2) run for the auditor with the same expectations, C.4 beside it, the cluster's other
// databases as piece 7 asks them, and what PUBLIC lets any login do that is a write of a kind: measured, written out in
// fixtures/the-lists.ts, and tried here by the throwaway login with no grant at all and by the auditor alike.

const usable = (one: Predicted): boolean => USABLE_OUTSIDE.includes(one.schema);

/** A table and an invoker function the installer plants in public: born giving the auditor nothing (separation's C.2 plants the same for the four). */
const PLANTED_ON = "public.aud_swept";
const PLANTED_FUNCTION = "public.aud_swept_echo";
const PLANT = [`create table ${PLANTED_ON} (id integer)`, `create function ${PLANTED_FUNCTION}(n integer) returns integer language sql as 'select n'`];
const DROP = [`drop table if exists ${PLANTED_ON}`, `drop function if exists ${PLANTED_FUNCTION}(integer)`];
const THE_PLANTED_REFUSED = ["42501 permission denied for table aud_swept", "42501 permission denied for function aud_swept_echo"];

export function outside(aCase: Step, run: TheRun): void {
  aCase(`§7.4 item 5 the sweep (separation's C.2) for the auditor, with the same expectations: every relation, sequence and function outside — ${PLANTED_ON} and a function beside it planted in public by the installer among them — each operation: no mismatch with the catalogue; refused at the schema everywhere but in public and net, and there at the object; what is left untried lies in those two, every function of net in it; by the test's own hand besides, refused SELECT on the planted table and EXECUTE on the planted function, 42501, after every form succeeded on the fixture on that session; the fixture and the plant removed`, 6 * LOOK_MS, async () => {
    await withTheSeparationsFixture(async () => {
      await asTheInstaller(...PLANT);
      try {
        expect(await answeredAsTheAuditor([FORMS.select(PLANTED_ON), FORMS.call(PLANTED_FUNCTION, ["integer"])])).toEqual(THE_PLANTED_REFUSED);
        const swept = await sweptAsTheAuditor();
        expect(mismatches(swept.attempts)).toEqual([]);
        // Nothing enumerated proves nothing: the sweep met every object the catalogue counts in the classes' schemas.
        expect(swept.met).toEqual(swept.counted);
        expect(swept.counted.length).toBeGreaterThan(USABLE_OUTSIDE.length);
        const elsewhere = swept.attempts.filter((attempt) => !usable(attempt));
        expect(elsewhere.filter((attempt) => attempt.answered !== refusedAtTheSchema(attempt.schema)).map(said)).toEqual([]);
        const inTheTwo = swept.attempts.filter(usable).filter((attempt) => isRefused(attempt.answered));
        expect(inTheTwo.filter((attempt) => !isRefusedAtTheObject(attempt.answered)).map(said)).toEqual([]);
        expect([elsewhere.length > 0, inTheTwo.length > 0]).toEqual([true, true]);
        expect(swept.untried.filter((one) => !usable(one)).map(named)).toEqual([]);
        // No function of net is called, predicted refused or not: what a login may do with them is judged from the catalogue alone.
        const ofNet = (one: Predicted): boolean => one.schema === NEVER_CALLED && one.operation === "call";
        expect([swept.attempts.filter(ofNet).map(said), swept.untried.filter(ofNet).length > 0]).toEqual([[], true]);
      } finally {
        await asTheInstaller(...DROP);
      }
    });
  });

  aCase("§7.4 item 5 C.4 for the auditor: every privilege the catalogue says it holds outside is an item granted to PUBLIC; it holds outside exactly what the login with no grant at all holds; in the two schemas PUBLIC may use — public and net — exactly what is written out, net's two tables, its sequence and ten of its functions among it; on the cluster's databases exactly PUBLIC's", 2 * LOOK_MS, async () => {
    const bare = theBareLogin(run);
    const auditors = await heldBy(AUDITOR, OUTSIDE);
    const bares = await heldBy(bare.name, OUTSIDE);
    expect(auditors.held.length).toBeGreaterThan(0);
    expect(auditors.besidePublic).toEqual([]);
    expect(auditors.held.map(cellSaid).sort()).toEqual(bares.held.map(cellSaid).sort());
    expect(auditors.held.filter((cell) => USABLE_OUTSIDE.includes(cell.schema)).map(cellSaid).sort()).toEqual(HELD_IN_NET_AND_PUBLIC);
    expect(auditors.held.filter((cell) => cell.kind === "schema" && cell.privilege === "USAGE").map((cell) => cell.schema).sort()).toEqual(USABLE_OUTSIDE);
    expect(await heldOnTheDatabases(AUDITOR)).toEqual(HELD_ON_THE_DATABASES);
    expect(await heldOnTheDatabases(bare.name)).toEqual(HELD_ON_THE_DATABASES);
  });

  aCase("§7.4 item 5 the cluster's other databases, as piece 7 asks them of the four: in _supabase the auditor may use the schema public alone — not _analytics, not _supavisor — may create in none, and holds no privilege on any relation or function; template1 gives no more; template0 takes no connection (55000) — and in the bench's own database it is seen to hold what PUBLIC holds in net", 2 * LOOK_MS, async () => {
    const { held } = await foundByTheAuditorIn("postgres");
    expect(held).toEqual(expect.arrayContaining(["function net.wake()", "relation net.http_request_queue"]));
    expect(await foundByTheAuditorIn("_supabase")).toEqual({
      schemas: ["_analytics usage=false create=false", "_supavisor usage=false create=false", "public usage=true create=false"],
      held: [],
    });
    expect(await foundByTheAuditorIn("template1")).toEqual({ schemas: ["public usage=true create=false"], held: [] });
    expect(await howTheAuditorIsRefusedIn("template0")).toBe("server 55000");
  });

  aCase("§7.4 item 5 what PUBLIC lets any login do that is a write of a kind, measured and written out: the login with no grant at all and the auditor answer every statement of the list alike, as written — temporary objects, its own password, settings and default privileges of its own, LISTEN and NOTIFY, a large object, an advisory lock, a transaction id, a WAL message, the platform's privileged extensions put into os, os_clock, os_chain and public, pgcrypto moved into os and dropped: allowed; the rest refused — each in a transaction rolled back, nothing of it left standing", 3 * LOOK_MS, async () => {
    const written = WHAT_PUBLIC_LEAVES_OPEN.map((open) => `${open.what}: ${open.answer}`);
    expect(await triedByTheThrowaway(theBareLogin(run), WHAT_PUBLIC_LEAVES_OPEN)).toEqual(written);
    expect(await triedByTheAuditor(WHAT_PUBLIC_LEAVES_OPEN)).toEqual(written);
    await onTheInstance(async (installer) => {
      expect(await valueOf(installer, "select count(*)::int from pg_catalog.pg_extension where extname = 'hstore'")).toBe(0);
      expect(await valueOf(installer, "select extnamespace::regnamespace::text from pg_catalog.pg_extension where extname = 'pgcrypto'")).toBe("extensions");
      expect([await defaultPrivilegesOf(installer, AUDITOR), await settingsOf(installer, AUDITOR)]).toEqual([[], []]);
    });
    await expectTheAuditorComesIn();
  });

  aCase("§7.4 item 5, said plainly: the contract's \"nothing on that list touches the three schemas\" does not hold on this platform — seven statements of the list that any login may say write into them: default privileges of its own in os, os_clock and os_chain, and the platform's privileged extensions' objects put into os, os_clock and os_chain or moved into os (the lead is told)", LOOK_MS, async () => {
    expect(WHAT_PUBLIC_LEAVES_OPEN.filter((open) => open.touches !== undefined).map((open) => `${open.what} → ${open.touches}: ${open.answer}`)).toEqual([
      "default privileges of its own in os → os: allowed",
      "default privileges of its own in os_clock → os_clock: allowed",
      "default privileges of its own in os_chain → os_chain: allowed",
      "an extension's objects put into os → os: allowed",
      "an extension's objects put into os_clock → os_clock: allowed",
      "an extension's objects put into os_chain → os_chain: allowed",
      "the platform's pgcrypto moved into os → os: allowed",
    ]);
  });
}
