import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller } from "../../snapshot/fixtures/changes.ts";
import { definersOpenTo } from "../fixtures/attempts-cells.ts";
import { OUTSIDE } from "../fixtures/attempts-classes.ts";
import { answerTo, rolledBack, whoIs } from "../fixtures/attempts-forms.ts";

// Piece 7's SPEC §6.C.5 (§3 fact 5): the 22 SECURITY DEFINER functions of the old application PUBLIC may execute.
// Twenty return `trigger`: a direct call of one answers 0A000 — which closes nothing, since a login binds one to a
// temporary table of its own and the body runs as its owner (§9.3; attempts-corrections.ts shows that path). The other
// two are called, in a read-only transaction, and answer as measured. The count is the contract's: a 23rd is red.

const OPEN = " public=true role=true";
/** The two that are no trigger functions, written by hand as `definersOpenTo` says a function. */
const THE_TWO = [`public.fn_org_actor() returns another type${OPEN}`, `public.fn_setting_numeric(text, numeric) returns another type${OPEN}`];

// A definer function of the old application that is closed to PUBLIC (§3 fact 5): the one a case opens and closes again.
const PLANTED = "public.resolve_setting(text, uuid)";
const aclOfThePlanted = (): Promise<unknown> => onTheInstance((installer) => valueOf(installer, "select proacl::text from pg_catalog.pg_proc where oid = $1::regprocedure", [PLANTED]));

const trigger = (said: string): boolean => said.includes(" returns trigger ");
const notATrigger = (open: readonly string[]): string[] => open.filter((said) => !trigger(said));

export function theDefinerFunctions(step: Step): void {
  step("C.5 the definer functions, each login: 22 are open to it and to PUBLIC, all of public; the twenty that return trigger answer 0A000 to a direct call — the direct call alone, no closing: the next step runs one; fn_org_actor() answers NULL and fn_setting_numeric('no.such.key', 7) answers 7, in a read-only transaction", 2 * LOOK_MS, async () => {
    for (const role of THE_FOUR) {
      const open = await definersOpenTo(role, OUTSIDE);
      expect(open.filter((said) => !said.startsWith("public.") || !said.endsWith(OPEN)), role).toEqual([]);
      expect(notATrigger(open), role).toEqual(THE_TWO);
      expect([open.length, open.filter(trigger).length], role).toEqual([22, 20]);
      await asLogin(loginConnectionString(role), async (login) => {
        expect(await whoIs(login)).toBe(`${role} ${role}`);
        const answers = await rolledBack(
          login,
          async () => {
            const direct: string[] = [];
            // The function as the catalogue names it, `()` and all: a trigger function takes no argument.
            for (const said of open.filter(trigger)) direct.push(await answerTo(login, `select ${said.slice(0, said.indexOf(" returns "))}`));
            const actor = await valueOf(login, "select public.fn_org_actor()");
            const setting = await valueOf(login, "select public.fn_setting_numeric('no.such.key', 7)");
            return { direct, actor, setting };
          },
          "begin transaction read only",
        );
        expect(answers.direct, role).toEqual(Array.from({ length: 20 }, () => "0A000 trigger functions can only be called as triggers"));
        expect([answers.actor, answers.setting], role).toEqual([null, "7"]);
      });
    }
  });

  step(`a 23rd is red: EXECUTE on ${PLANTED} granted to PUBLIC by the installer — the open definer functions are 23 and it is named among those that are no trigger function; taken back: 22, its ACL as it was`, LOOK_MS, async () => {
    const aclBefore = await aclOfThePlanted();
    await asTheInstaller(`grant execute on function ${PLANTED} to public`);
    try {
      const open = await definersOpenTo("os_engine", OUTSIDE);
      expect(open.length).toBe(23);
      expect(notATrigger(open)).toEqual([...THE_TWO, `${PLANTED} returns another type${OPEN}`]);
    } finally {
      await asTheInstaller(`revoke execute on function ${PLANTED} from public`);
    }
    const open = await definersOpenTo("os_engine", OUTSIDE);
    expect([open.length, notATrigger(open)]).toEqual([22, THE_TWO]);
    expect(await aclOfThePlanted()).toEqual(aclBefore);
    expect(typeof aclBefore).toBe("string");
  });
}
