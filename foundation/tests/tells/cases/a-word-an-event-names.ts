import { expect } from "vitest";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { COMMAND_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheOwner } from "../../shape/fixtures/the-owners-acts.ts";
import { bySlug, THE_WORDS, theCatalogueRows } from "../fixtures/the-catalogue.ts";
import { CHAIN_UP } from "../fixtures/the-root.ts";
import { THE_TESTS_ACTOR, THE_UNNAMED_WORD, THE_WORD, committedByTheOwner } from "../fixtures/the-rows.ts";
import { asWritten, theEvent, told, type Told } from "../fixtures/the-writer.ts";

// Piece 19's SPEC §5 T4.3, its second half — on the instance where words of the test's own were committed first (§2
// decision 11). The catalogue is a vocabulary the code owns: its file is the truth, and the reference pass removes a word
// the file does not hold. A word an event names can never leave: the pass is refused at the event's key, fails loudly —
// CHAIN_RED reference-failed — and is rolled back whole, so the table keeps what it held, the word no event names
// among it. This is the one `chain up` run on that instance after the words: every later one would be red the same way.

/** What the chain says when the file omits a word an event names: the server's refusal at that file, then the run red. */
const A_WORD_AN_EVENT_NAMES = [
  'FAILED reference/event_types.json update or delete on table "event_types" violates foreign key constraint "events_type_fkey" on table "events"',
  "CHAIN_RED reference-failed applied=0",
];

export function aWordAnEventNames(aCase: Step): void {
  aCase(`T4.3 a word an event names cannot leave: an event naming ${THE_WORD} committed by the writer; chain up of the real root — whose event_types.json omits both test words — → ${A_WORD_AN_EVENT_NAMES.join(", then ")}, exit 1; os.event_types, read whole, as it was — the twenty-nine file words, ${THE_WORD} and ${THE_UNNAMED_WORD}, which no event names and the failed pass did not take either; the event read back as it was written`, 2 * COMMAND_MS, async () => {
    const said: Told = { type: THE_WORD, actor: THE_TESTS_ACTOR, company: null, client: null, payload: '{"case": "t4.3"}', alert: false };
    const made = await committedByTheOwner((owner) => told(owner, said));
    const chain = await chainCommand([...CHAIN_UP], COMMAND_MS);
    expect(chain.lines, chain.stderr.slice(-1_500)).toEqual(A_WORD_AN_EVENT_NAMES);
    expect(chain.code).toBe(1);
    expect(await asTheOwner(theCatalogueRows)).toEqual([...THE_WORDS, { slug: THE_WORD }, { slug: THE_UNNAMED_WORD }].sort(bySlug));
    expect(await asTheOwner((owner) => theEvent(owner, made))).toEqual([asWritten(made, said, null)]);
  });
}
