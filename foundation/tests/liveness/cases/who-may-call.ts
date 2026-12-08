import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answerOnItsOwn, refusedAtTheSchema, whoIs } from "../../separation/fixtures/attempts-forms.ts";
import { BEAT, asItself, beatBy, expectOwnRowAlone } from "../fixtures/the-callers.ts";
import { putBack, theOwnerSays, theRowKept, theRows } from "../fixtures/the-table.ts";

// Piece 8's SPEC §5 T1.6 and T1.7: who is refused the door, and the login that may call it and has no row.

/** The platform's API roles a session of the installer's may become on the bench (`set role`, measured 2026-11-28). */
const BECOME_BY_THE_INSTALLER = ["anon", "authenticated", "service_role"];

/**
 * Where each of them is refused the beat. Since piece 16 the role of a signed-in client may enter os and holds there only
 * what a door's file grants it — the beat's file grants it nothing — so authenticated is refused at the door itself;
 * anon and service_role are given nothing in os and are still refused at the schema.
 */
const REFUSED_AS_BECOME: Readonly<Record<string, string>> = {
  anon: refusedAtTheSchema("os"),
  authenticated: "42501 permission denied for function liveness_beat",
  service_role: refusedAtTheSchema("os"),
};

/** The server's refusal at the door itself, word for word: what a role that may use os and holds no EXECUTE meets. */
const REFUSED_AT_THE_DOOR = "42501 permission denied for function liveness_beat";

/** What the catalogue says of EXECUTE on the door for each of these, as `<role> <t|f>`; `public` is PUBLIC. */
const EXECUTE_ON_THE_DOOR = `
select r || ' ' || pg_catalog.has_function_privilege(r, 'os.liveness_beat()', 'execute')::text
  from unnest($1::text[]) with ordinality as asked(r, at) order by at`;

/** The same question of a function PUBLIC does hold: the instrument is seen to say yes for `public` where it is so. */
const PUBLIC_EXECUTES_THE_CLOCK = "select pg_catalog.has_function_privilege('public', 'pg_catalog.clock_timestamp()', 'execute')";

/** The door called on the installer's session — as itself, then set to each role it may become: `<role> <answer>`. */
const attemptsOfTheInstaller = (): Promise<string[]> =>
  onTheInstance(async (installer) => {
    expect(await whoIs(installer)).toBe(`${INSTALLER} ${INSTALLER}`);
    const answers = [`${INSTALLER} ${await answerOnItsOwn(installer, BEAT)}`];
    for (const role of BECOME_BY_THE_INSTALLER) {
      await installer.query(`set role ${role}`);
      expect(await whoIs(installer)).toBe(`${role} ${INSTALLER}`);
      answers.push(`${role} ${await answerOnItsOwn(installer, BEAT)}`);
      await installer.query("reset role");
    }
    return answers;
  });

const THE_INTAKES_ROW_REMOVED = "delete from os.liveness where id = 'intake'";

export function whoMayCall(aCase: Step): void {
  aCase("T1.6 who may call: os_reader is refused on its own session (42501, at the schema). By an attempt — the installer as itself, refused at the door; anon and service_role, each on the installer's session set to it, refused at the schema; authenticated, which may enter os since piece 16, refused at the door. By has_function_privilege — PUBLIC, which no session can be, and all of these: none holds EXECUTE on the door, the three callers do. No row moved", LOOK_MS, async () => {
    const before = await theRows();
    expect(await asItself("os_reader", (reader) => answerOnItsOwn(reader, BEAT))).toBe(refusedAtTheSchema("os"));
    expect(await attemptsOfTheInstaller()).toEqual([
      `${INSTALLER} ${REFUSED_AT_THE_DOOR}`,
      ...BECOME_BY_THE_INSTALLER.map((role) => `${role} ${REFUSED_AS_BECOME[role]}`),
    ]);
    const asked = ["os_engine", "os_executor", "os_intake", "os_reader", "public", ...BECOME_BY_THE_INSTALLER, INSTALLER];
    await onTheInstance(async (installer) => {
      expect(await valueOf(installer, PUBLIC_EXECUTES_THE_CLOCK)).toBe(true);
      expect(await columnOf(installer, EXECUTE_ON_THE_DOOR, [asked])).toEqual([
        "os_engine true",
        "os_executor true",
        "os_intake true",
        "os_reader false",
        "public false",
        "anon false",
        "authenticated false",
        "service_role false",
        `${INSTALLER} false`,
      ]);
    });
    expect(await theRows()).toEqual(before);
  });

  aCase("T1.7 a login with no row is refused: the owner removes the intake's row; the intake's beat is P0002 'liveness_beat: the login os_intake has no row in os.liveness'; no row changed; the owner puts the row back as it was, and the intake beats again", LOOK_MS, async () => {
    const before = await theRows();
    // The row whole, before it goes: what is put back whatever happens below — the removal included (§10.2.2).
    const kept = await theRowKept("intake");
    expect(kept).toEqual(expect.any(String));
    try {
      await theOwnerSays(THE_INTAKES_ROW_REMOVED);
      const without = await theRows();
      expect(without).toEqual(before.filter((row) => row.id !== "intake"));
      expect(without).toHaveLength(2);
      expect(await asItself("os_intake", (intake) => answerOnItsOwn(intake, BEAT))).toBe("P0002 liveness_beat: the login os_intake has no row in os.liveness");
      expect(await theRows()).toEqual(without);
    } finally {
      await putBack(kept);
    }
    // As it was in every column; the transaction that wrote it is the owner's new one.
    expect(await theRows()).toEqual(before.map((row) => (row.id === "intake" ? { ...row, written_by: expect.any(String) } : row)));
    await expectOwnRowAlone("os_intake", () => beatBy("os_intake"));
  });
}
