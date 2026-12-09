import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { inserted, keysOf, slugsOf, tool } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.2: the tools — one row per tool, whatever is given it or names it as a need (§2 decision 11):
// its slug an identifier of code, with underscores and no hyphen, as a door's name is; its reach said by effect, `door`
// or `machine`, and nothing else. Each refused row breaks the one rule it is named for and is otherwise whole; the
// expected answers are written here by hand from the contract and settled at evidence/trial-2-cases.txt; each accepted
// row is read back whole by its key. The owner's acts, in a transaction rolled back.

export function theTools(aCase: Step): void {
  aCase("T1.2 a door's tool and a tool whose reach is the machine accepted and read back whole — its key, its slug and its reach, no other column; a slug a tool holds, written again under another key and the other reach, refused (23505 tools_slug_key)", LOOK_MS, async () => {
    const K = keysOf(2, 1);
    const { toolSlug } = slugsOf(2, 1);
    const deskRead = tool(K(1), toolSlug("desk_read"), "door");
    const shell = tool(K(2), toolSlug("shell"), "machine");
    const acts: Act[] = [
      ["a door's tool", inserted("tools", deskRead), ACCEPTED],
      ["a tool whose reach is the machine", inserted("tools", shell), ACCEPTED],
      ["the shell's slug again, under another key, its reach door", inserted("tools", tool(K(3), toolSlug("shell"), "door")), "23505 tools_slug_key"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.tools", [K(1), K(2), K(3)])).toEqual([deskRead, shell]);
    });
  });

  aCase("T1.2 the slug's forms: a letter, then small letters and digits, in parts joined by single underscores accepted — with a digit last, with a part of digits alone, and one letter alone — each read back; a hyphen, a capital, an underscore at its start, at its end or doubled, a digit first, a space, or no slug at all refused (23514 tools_slug_check)", LOOK_MS, async () => {
    const K = keysOf(2, 2);
    const { toolSlug } = slugsOf(2, 2);
    const parts = tool(K(1), toolSlug("desk_read_2"), "door");
    const digitLast = tool(K(2), toolSlug("read2"), "door");
    const oneLetter = tool(K(3), "q", "door");
    const sluggedAs = (n: number, form: string) => inserted("tools", tool(K(n), form, "door"));
    const acts: Act[] = [
      ["parts joined by single underscores, one of digits alone", inserted("tools", parts), ACCEPTED],
      ["a digit last", inserted("tools", digitLast), ACCEPTED],
      ["one letter alone", inserted("tools", oneLetter), ACCEPTED],
      ["a hyphen", sluggedAs(4, "t2-2-desk-read"), "23514 tools_slug_check"],
      ["a capital", sluggedAs(5, "T2_2_desk_read"), "23514 tools_slug_check"],
      ["an underscore at its start", sluggedAs(6, "_t2_2_desk"), "23514 tools_slug_check"],
      ["an underscore at its end", sluggedAs(7, "t2_2_desk_"), "23514 tools_slug_check"],
      ["two underscores in a row", sluggedAs(8, "t2_2_desk__read"), "23514 tools_slug_check"],
      ["a digit first", sluggedAs(9, "2t_desk_read"), "23514 tools_slug_check"],
      ["a space", sluggedAs(10, "t2_2_desk read"), "23514 tools_slug_check"],
      ["no slug at all", sluggedAs(11, ""), "23514 tools_slug_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.tools", Array.from({ length: 11 }, (_, at) => K(at + 1)))).toEqual([parts, digitLast, oneLetter]);
    });
  });

  aCase("T1.2 the reach is one of two words: another word — file, shell — a capital — Door, Machine — or an empty word refused (23514 tools_reach_check); none at all refused (23502 at tools.reach) — no row of the case's stands after", LOOK_MS, async () => {
    const K = keysOf(2, 3);
    const { toolSlug } = slugsOf(2, 3);
    const reaching = (n: number, reach: string | null) => inserted("tools", tool(K(n), toolSlug(`t${n}`), reach));
    const acts: Act[] = [
      ["another word: file", reaching(1, "file"), "23514 tools_reach_check"],
      ["another word: shell", reaching(2, "shell"), "23514 tools_reach_check"],
      ["a capital: Door", reaching(3, "Door"), "23514 tools_reach_check"],
      ["a capital: Machine", reaching(4, "Machine"), "23514 tools_reach_check"],
      ["an empty word", reaching(5, ""), "23514 tools_reach_check"],
      ["no reach at all", reaching(6, null), "23502 column tools.reach"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.tools", Array.from({ length: 6 }, (_, at) => K(at + 1)))).toEqual([]);
    });
  });
}
