import { THE_OUTWARD_DOORS } from "../../snapshot/fixtures/outward.ts";
import { expect } from "vitest";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller, asTheOwner } from "../../snapshot/fixtures/changes.ts";
import { THE_ACTOR_DOOR, THE_BROADCAST_DOOR, THE_CEO_DOOR, THE_GUARDS, THE_LOOK_DOOR, THE_DESK_DOORS, THE_BIRTH_DOORS, THE_ARTIFACT_DOORS, THE_SCREEN_DOORS, THE_MEMORY_DOORS, THE_REAL_CHAINS_DOOR, THE_RUN_DOORS, THE_TRANSITIONS, THE_WRITER_DOOR } from "../../snapshot/fixtures/the-chains.ts";
import { rolledBack } from "../fixtures/attempts-forms.ts";
import { COMMAND_MS, realText } from "../fixtures/text-check.ts";
import { grantOf, linesOfKind } from "../fixtures/text-form.ts";
import { anAct, asked } from "./text-red-then-equal.ts";

// Piece 7b's SPEC §9.1 C3 (the audit's B3): a `grant function` line does not say how its routine runs, so an invoker
// function PUBLIC may execute, altered to SECURITY DEFINER, added no line — the standing guard of §8.2 did not see it.
// The line that says it: `definer <function|procedure> <routine> owner <role>`, one for each SECURITY DEFINER routine
// that a `grant` line of the text names — the routine as its `grant function` line spells it, the role as every line
// spells one. Red, then equal again, as text-red-then-equal.ts has it; every line is written down here by hand, before
// any code for it existed. A routine of public a case needs, it plants there itself.

const AN_INVOKER = "public.sep_text_ranked(text)";
const OF_OS = "os.sep_text_runs_as_owner()";
const A_FUNCTION = "public.sep_text_closed()";
const A_PROCEDURE = "public.sep_text_closes(integer)";

const DEFINER = "security definer set search_path = pg_catalog";

/** Every routine of the database as a `grant function` line spells one — its regprocedure under an empty search_path — and whether it is SECURITY DEFINER. */
const ROUTINES_AS_A_LINE_SPELLS = "select p.oid::pg_catalog.regprocedure::pg_catalog.text, p.prosecdef from pg_catalog.pg_proc p";

const routinesAsALineSpells = (): Promise<[string, boolean][]> =>
  onTheInstance((installer) =>
    rolledBack(installer, async () => {
      await installer.query("set local search_path = ''");
      return (await installer.query({ text: ROUTINES_AS_A_LINE_SPELLS, rowMode: "array" })).rows as [string, boolean][];
    }),
  );

// Each EXECUTE that crosses from os to authenticated names its own definer, once.
const HIS_DOORS = ["os.action_decide(uuid,text,boolean,text)", "os.choice_decide(uuid,integer,text)", THE_CEO_DOOR, "os.memory_decide(uuid,boolean,text)", "os.ruling_write(text,integer,text,text,boolean,boolean,text[],text[])", "os.screen_decide(uuid,boolean,text)", "os.verdict_write(uuid,uuid,integer,text,text)"];
export function theRealDefinerLines(step: Step): void {
  step("C3 (piece 7b §9.1) among the 112 SECURITY DEFINER routines — 98 doors, eight guards and six platform routines — the 91 routines named by grant lines include exactly seven definers, os.action_decide, os.fn_is_ceo(), os.memory_decide, os.ruling_write, os.screen_decide, os.choice_decide and os.verdict_write, each executable by authenticated and each with one definer line", COMMAND_MS, async () => {
    const grants = linesOfKind(realText(), "grant").flatMap((line) => grantOf(line) ?? []);
    const named = new Set(grants.filter((grant) => grant.kind === "function").map((grant) => grant.object));
    expect(named.size).toBe(91);
    const routines = await routinesAsALineSpells();
    const spelled = new Set(routines.map(([routine]) => routine));
    expect([...named].filter((routine) => !spelled.has(routine))).toEqual([]);
    const definers = routines.filter(([, definer]) => definer).map(([routine]) => routine);
    expect(definers.length).toBe(112);
    expect(definers).toContain(THE_REAL_CHAINS_DOOR);
    expect(definers).toContain(THE_BROADCAST_DOOR);
    expect(definers).toContain(THE_ACTOR_DOOR);
    expect(definers).toContain(THE_CEO_DOOR);
    for (const routine of [THE_WRITER_DOOR, THE_LOOK_DOOR, ...THE_TRANSITIONS, ...THE_DESK_DOORS, ...THE_BIRTH_DOORS, ...THE_OUTWARD_DOORS, ...THE_ARTIFACT_DOORS, ...THE_SCREEN_DOORS, ...THE_MEMORY_DOORS, ...THE_RUN_DOORS, ...THE_GUARDS]) expect(definers, routine).toContain(routine);
    expect(definers.filter((routine) => named.has(routine)).sort()).toEqual(HIS_DOORS);
    for (const door of HIS_DOORS) {
      expect(grants.filter((grant) => grant.kind === "function" && grant.object === door).map((grant) => grant.grantee), door).toEqual(["authenticated"]);
    }
    expect(linesOfKind(realText(), "definer")).toEqual(HIS_DOORS.map((door) => `definer function ${door} owner os_owner`));
  });
}

export function theDefinerLine(step: Step): void {
  // Born closed by the chain's third file, the planted function is granted to PUBLIC by the installer: it stands by
  // that grant line alone, and a `grant function` line says nothing of how its routine runs.
  anAct(step, `C3 an invoker function planted in public by the installer and granted to PUBLIC → its grant line alone; alter function ${AN_INVOKER} security definer → SEPARATION_RED by exactly its definer line beside it; dropped → equal`, {
    plant: {
      make: async () => {
        await asTheInstaller(`create function ${AN_INVOKER} returns integer language sql as 'select 1'`, `grant execute on function ${AN_INVOKER} to public`);
        expect(await asked(`select not p.prosecdef and pg_catalog.has_function_privilege('public', p.oid, 'execute')
                              from pg_catalog.pg_proc p where p.oid = '${AN_INVOKER}'::pg_catalog.regprocedure`)).toBe(true);
      },
      lines: [`grant function ${AN_INVOKER} to PUBLIC EXECUTE option f by postgres stored`],
    },
    act: () => asTheInstaller(`alter function ${AN_INVOKER} security definer`),
    undo: () => asTheInstaller(`drop function if exists ${AN_INVOKER}`),
    lines: [`definer function ${AN_INVOKER} owner postgres`],
  });

  // The owner's default closes a function of os to PUBLIC, and the owner's own item is no line (§4): nothing names it.
  anAct(step, "C3 a definer function made in os by the owner, with no grant → no line: no grant line names it; EXECUTE on it granted to anon and to authenticated → the two grant lines and its definer line, once; dropped → equal", {
    addingNoLine: () => asTheOwner(`create function ${OF_OS} returns integer language sql ${DEFINER} as 'select 1'`),
    act: () => asTheOwner(`grant execute on function ${OF_OS} to anon, authenticated`),
    undo: () => asTheOwner(`drop function if exists ${OF_OS}`),
    lines: [
      `definer function ${OF_OS} owner os_owner`,
      `grant function ${OF_OS} to anon EXECUTE option f by os_owner stored`,
      `grant function ${OF_OS} to authenticated EXECUTE option f by os_owner stored`,
    ],
  });

  // Both are born closed by the default privileges the chain's third file gives the installer. The procedure alone is
  // then granted, to a role of the chain: the function, a definer routine as much as the procedure, stays a routine no
  // grant line names.
  anAct(step, "C3 a definer function and a definer procedure made in public by the installer, born closed → no line: no grant line names either; EXECUTE on the procedure granted to os_engine → its grant line and its definer procedure line, and none for the function; dropped → equal", {
    addingNoLine: () =>
      asTheInstaller(
        `create function ${A_FUNCTION} returns integer language sql ${DEFINER} as 'select 1'`,
        `create procedure public.sep_text_closes(inout n integer) language plpgsql ${DEFINER} as 'begin n := n + 1; end'`,
      ),
    act: () => asTheInstaller(`grant execute on procedure ${A_PROCEDURE} to os_engine`),
    undo: () => asTheInstaller(`drop procedure if exists ${A_PROCEDURE}`, `drop function if exists ${A_FUNCTION}`),
    lines: [`definer procedure ${A_PROCEDURE} owner postgres`, `grant function ${A_PROCEDURE} to os_engine EXECUTE option f by postgres stored`],
  });
}
