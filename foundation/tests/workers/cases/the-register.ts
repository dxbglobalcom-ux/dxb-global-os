import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, type Act } from "../../shape/fixtures/the-owners-acts.ts";
import { inserted, keysOf, maker, model, slugsOf } from "../fixtures/the-workers.ts";

// Piece 18's SPEC §5 T1.11: the register — a maker is a row, and so is each of its models (§2 decision 17), known by its
// maker and the maker's own name for it, with its status from the plan's closed list and its tier: the rank in which a
// floor is said, empty until the model has been measured, and set on every active model (decision 18). Each refused row
// breaks the one rule it is named for and is otherwise whole; the expected answers are written here by hand from the
// contract and settled at evidence/trial-2-cases.txt; each accepted row is read back whole by its key. A number past
// the column's range is refused before any rule of the table is asked: the server names no constraint for it (22003).
// The owner's acts, in a transaction rolled back.

export function theRegister(aCase: Step): void {
  aCase("T1.11 a maker accepted and read back whole — its key and its slug, no other column; its slug again, under another key, refused (23505 model_makers_slug_key); a slug that begins with a digit accepted — read back (a tool's slug may not begin so; a maker's may); a slug with a capital, an underscore, a space, two hyphens in a row, a hyphen at its start or at its end, or none at all refused (23514 model_makers_slug_check), and an absent one (23502 at model_makers.slug)", LOOK_MS, async () => {
    const K = keysOf(11, 1);
    const { slug } = slugsOf(11, 1);
    const anthropic = maker(K(1), slug("anthropic"));
    const digitFirst = maker(K(11), "1-t11-1-maker");
    const sluggedAs = (n: number, form: string | null) => inserted("model_makers", maker(K(n), form));
    const acts: Act[] = [
      ["a maker", inserted("model_makers", anthropic), ACCEPTED],
      ["its slug again, under another key", sluggedAs(2, slug("anthropic")), "23505 model_makers_slug_key"],
      ["a slug that begins with a digit", inserted("model_makers", digitFirst), ACCEPTED],
      ["a slug with a capital", sluggedAs(3, "T11-1-Anthropic"), "23514 model_makers_slug_check"],
      ["a slug with an underscore", sluggedAs(4, "t11_1_open_ai"), "23514 model_makers_slug_check"],
      ["a slug with a space", sluggedAs(5, "t11-1 open"), "23514 model_makers_slug_check"],
      ["a slug with two hyphens in a row", sluggedAs(6, "t11-1--open"), "23514 model_makers_slug_check"],
      ["a slug that opens with a hyphen", sluggedAs(7, "-t11-1-open"), "23514 model_makers_slug_check"],
      ["a slug that ends with a hyphen", sluggedAs(8, "t11-1-open-"), "23514 model_makers_slug_check"],
      ["an empty slug", sluggedAs(9, ""), "23514 model_makers_slug_check"],
      ["no slug at all", sluggedAs(10, null), "23502 column model_makers.slug"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.model_makers", Array.from({ length: 11 }, (_, at) => K(at + 1)))).toEqual([anthropic, digitFirst]);
    });
  });

  aCase("T1.11 a model accepted and read back whole — its key, maker, the maker's name for it, status and tier, no other column; the maker's name with a dot, a capital, a colon and a slash accepted; empty, with a space or a tab inside, a space at its start, or a line end at its end refused (23514 models_ref_check); one name twice under a maker refused (23505 models_maker_ref_key) and under another maker accepted; a maker no row holds refused (23503 models_maker_id_fkey); a maker that has a model cannot be removed (23503 models_maker_id_fkey)", LOOK_MS, async () => {
    const K = keysOf(11, 2);
    const { slug } = slugsOf(11, 2);
    const [first, second] = [K(1), K(2)];
    const fable = model(K(10), first, "claude-fable-5-2", "testing", null);
    const dotted = model(K(11), first, "gpt-6.2", "testing", null);
    const capital = model(K(12), first, "GPT-6", "testing", null);
    const colonAndSlash = model(K(13), first, "t11-2/vendor:model", "testing", null);
    const atTheOther = model(K(14), second, "claude-fable-5-2", "testing", null);
    const named = (n: number, ref: string) => inserted("models", model(K(n), first, ref, "testing", null));
    const acts: Act[] = [
      ["set-up: a maker", inserted("model_makers", maker(first, slug("anthropic"))), ACCEPTED],
      ["set-up: another maker", inserted("model_makers", maker(second, slug("openai"))), ACCEPTED],
      ["a model", inserted("models", fable), ACCEPTED],
      ["a name with a dot", inserted("models", dotted), ACCEPTED],
      ["a name with capitals", inserted("models", capital), ACCEPTED],
      ["a name with a colon and a slash", inserted("models", colonAndSlash), ACCEPTED],
      ["an empty name", named(15, ""), "23514 models_ref_check"],
      ["a space inside", named(16, "gpt 6"), "23514 models_ref_check"],
      ["a tab inside", named(17, "gpt\t6"), "23514 models_ref_check"],
      ["a space at its start", named(18, " gpt-6"), "23514 models_ref_check"],
      ["a line end at its end", named(19, "gpt-6\n"), "23514 models_ref_check"],
      ["the first model's name again under its maker", named(20, "claude-fable-5-2"), "23505 models_maker_ref_key"],
      ["the same name under the other maker", inserted("models", atTheOther), ACCEPTED],
      ["a maker no row holds", inserted("models", model(K(21), K(99), "t11-2-orphan", "testing", null)), "23503 models_maker_id_fkey"],
      ["the maker that has models removed", ["delete from os.model_makers where id = $1", [first]], "23503 models_maker_id_fkey"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.models", Array.from({ length: 12 }, (_, at) => K(at + 10)))).toEqual([fable, dotted, capital, colonAndSlash, atTheOther]);
      expect((await byKeys(owner, "os.model_makers", [first])).map((row) => row.id)).toEqual([first]);
    });
  });

  aCase("T1.11 the status and the tier: each of the four statuses accepted — testing, banned and retired with no tier, active with one — and another word or a capital refused (23514 models_status_check), none at all (23502 at models.status); a model with no tier refused when active (23514 models_active_check) — at its making, when an active model's tier is emptied, and when a model with none is turned active; tier zero and below refused (23514 models_tier_check), one and the column's highest accepted, a number past the column's range refused (22003, at no constraint) — each read back", LOOK_MS, async () => {
    const K = keysOf(11, 3);
    const { slug } = slugsOf(11, 3);
    const M = K(1);
    const aModel = (n: number, status: string | null, tier: number | null) => model(K(n), M, `t11-3-m${n}`, status, tier);
    const accepted = [aModel(10, "testing", null), aModel(11, "banned", null), aModel(12, "retired", null), aModel(13, "active", 10), aModel(14, "testing", 1), aModel(15, "testing", 2147483647)];
    const acts: Act[] = [
      ["set-up: a maker", inserted("model_makers", maker(M, slug("anthropic"))), ACCEPTED],
      ...accepted.map((row): Act => [`${String(row.status)}, tier ${String(row.tier)}`, inserted("models", row), ACCEPTED]),
      ["another word: stub", inserted("models", aModel(16, "stub", 10)), "23514 models_status_check"],
      ["a capital: Active", inserted("models", aModel(17, "Active", 10)), "23514 models_status_check"],
      ["no status at all", inserted("models", aModel(18, null, 10)), "23502 column models.status"],
      ["active with no tier, at its making", inserted("models", aModel(19, "active", null)), "23514 models_active_check"],
      ["the active model's tier emptied", ["update os.models set tier = null where id = $1", [K(13)]], "23514 models_active_check"],
      ["the testing model with no tier turned active", ["update os.models set status = 'active' where id = $1", [K(10)]], "23514 models_active_check"],
      ["tier zero", inserted("models", aModel(20, "testing", 0)), "23514 models_tier_check"],
      ["tier minus one", inserted("models", aModel(21, "testing", -1)), "23514 models_tier_check"],
      ["a tier past the column's range", inserted("models", aModel(22, "testing", 2147483648)), "22003 -"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.models", Array.from({ length: 13 }, (_, at) => K(at + 10)))).toEqual(accepted);
    });
  });
}
