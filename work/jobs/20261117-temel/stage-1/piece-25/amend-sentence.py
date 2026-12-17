"""SPEC.md said again by his word of 2026-12-17: the sentence decides and not the word. Run once by the lead."""
import pathlib
import re

path = pathlib.Path(__file__).resolve().parent / "SPEC.md"
text = path.read_text()


def between(start, end, new):
    """Put `new` in the place of everything from the line that starts with `start` up to the one that starts with `end`."""
    global text
    a = [m.start() for m in re.finditer("^" + re.escape(start), text, re.M)]
    assert len(a) == 1, (start, len(a))
    b = text.index("\n" + end, a[0]) + 1
    gap = "\n\n" if text[b - 2:b] == "\n\n" else "\n"
    text = text[:a[0]] + new.strip("\n") + gap + text[b:]


def swap(old, new):
    global text
    assert text.count(old) == 1, (old[:70], text.count(old))
    text = text.replace(old, new)


between("**What stands when it closes:**", "Nothing is on his screen yet (35)", """
**What stands when it closes:** no work is done on an order that has not been read. The CEO's rulings are rows that only his own door writes. Every job begins with a screening part,
and no other part of it can begin before that one has said what it found. Its worker reads the whole order for what it asks: it finds nothing, or it asks him, or it refuses.
**A word alone refuses nobody, and a worker alone refuses nobody:** an order is refused only where he has said of the ruling that its plain case is refused, a term of that ruling stands in the order, and the worker shows the sentence that asks for it. The rest that is doubtful comes to him. A refusal is kept with its ruling and its sentence, and gives the client's signed deal back.
""")
swap("settled the same day after its blind pass and its measurement (§9).",
     "settled the same day after its blind pass and its measurement (§9); **its deciding part said again the same day by his word** (§11): the sentence decides and not the word.")

between("- Five tables in one schema file", "Not here, each named", """
- Five tables in one schema file, `0021`: `os.rulings`, `os.ruling_terms`, `os.screenings`, `os.screening_rulings`, `os.screening_answers`; one guard, `fn_ruling_signed`; one kind of desk entry, `answer`; four words of the catalogue. In `0020` one key of `os.job_births` said otherwise, and its column `turn`.
- Two doors of his, granted to `authenticated`: `ruling_write`, `screen_decide`. Two granted to `os_engine`: `rulings_read`, `screen_report`. Six doors of doors, granted to nobody: `fn_screen_form`, `fn_rulings_in_force`, `fn_screen`, `fn_order_texts`, `fn_answers`, `fn_first_parts`.
- Eight standing functions changed: `job_open`, `fn_part_open`, `job_transition`, `part_transition`, `needs_sweep`, `fn_desk_write`, `desk_read`, `desk_headlines`.
- **Gone with the word that decided:** `fn_order_screened`, `fn_screen_keep`, a term's `effect`, the screening of a message without a job and everything that rested on it. Both files are corrected in place: no database that is not disposable holds them.
""")

swap("   | `written_by`, `written_at` | key `rulings_actor_fkey`",
     "   | `refuses` | `boolean`: his word that what is plainly inside this ruling is refused without asking him; false, it is always asked; empty exactly where it withdraws (`rulings_refuses_check`) |\n   | `written_by`, `written_at` | key `rulings_actor_fkey`")
swap("returns `id, number, key, version, covers, reach` and", "returns `id, number, key, version, covers, reach, refuses` and")
swap("its words say so, it has no terms, and the code step is silent about it.",
     "its words say so, and its `refuses` is false. So is a subject he has named and not ruled: its words say that he is asked.")

between("2. **`os.ruling_terms`", "   - **A version's terms are closed", """
2. **`os.ruling_terms`: the ruling's own terms**, the one place of the foundation that holds such words. `ruling_id`, `number` (from 1 to 1,000) the primary key; `phrase text`, 1 to 100 characters, in form as a headline; `match`: `word`, `start` or `anywhere`.
   Unique `ruling_terms_phrase_key (ruling_id, phrase, match)`; key `ruling_terms_ruling_fkey`; checks `ruling_terms_number_check`, `_phrase_check`, `_match_check`.
   - **A term is a mark and no verdict.** Where it stands in an order it says "look here, by this ruling", and nothing follows from it alone: an honest house names the thing to say that it has none of it. A ruling without terms is read like another, and nothing can be refused by it.
""")
swap("**`os.ruling_write(key text, base integer, covers text, reach text, withdraws boolean, phrases text[], matches text[], effects text[])`",
     "**`os.ruling_write(key text, base integer, covers text, reach text, refuses boolean, withdraws boolean, phrases text[], matches text[])`")
swap("the three lists all empty, or each of one dimension", "the two lists both empty, or each of one dimension")
swap("a withdrawal brings no words, reach or lists;", "a withdrawal brings no words, reach, `refuses` or lists;")
a = text.index("; `ruling.clears_nothing`: a `clear`")
text = text[:a] + ";" + text[text.index("\n", a):]
swap("with the same words, reach, withdrawal and lists,", "with the same words, reach, `refuses`, withdrawal and lists,")
between("4. **Nothing in force is a closed door", "### The code step", """
4. **Nothing in force is a closed door, never an open one.** Where no ruling in force reaches a job, none is born: `birth.no_rulings`, raised by `os.job_open` after every other refusal and before its first insert. *Why:* a company installed without his rulings would otherwise pass everything in silence.
""")
swap("### The code step\n", "### The marks\n")
a = text.index("   - **A `clear` silences**")
text = text[:a] + text[text.index("6. **`os.fn_screen(", a):]

between("6. **`os.fn_screen(", "### What is kept", """
6. **`os.fn_screen(words text[], own boolean)`** returns one row: `reaches boolean, ruling_at bigint, rulings uuid[], terms integer[]`. STABLE; it writes nothing, judges nothing and asks nobody. One reading of the rulings and their terms; each text's form made once a call.
   - Asked are the rulings in force that reach this work; `reaches` is whether there is one. `ruling_at` is the highest `number` of `os.rulings`, whatever its key, empty where there is none. Each text is looked at by itself: a phrase never spans two.
   - `rulings` names each ruling a term of which stands in a text, by `key` in the order of its bytes; `terms` beside each the lowest `number` of those that stand. Both are `{}` where none does.
   - A list that is empty, of no members, of two dimensions or with an empty member, or `own` empty: `22023`.
   - **It matches his terms and nothing else**: no likeness, no meaning, no score. It shortens no text to save time, and its cost grows with the text and the terms, never with the square of the text.
7. **The birth.** `os.job_open` opens the job of every order that has passed its other refusals: no word stops one, and nobody is asked at the door. It answers `born` or `again` as at piece 24.
   **`os.fn_order_texts(job uuid)`** returns `text[]`, STABLE: what was ordered, as the desk's first `brief` and first `terms` hold it, so that neither a later edition nor a caller changes what is judged: the headline, the giver's words, `output`, `done`, `measure`, and where given the budget and each assumption. None of them is ever the client's card: what we remember is not what is asked.
   - **The same message is the same job.** After a refusal or his no it is answered `again`, with the job that ended: nothing is read or asked a second time, and a list that changes does not bring it back.
   - **A refusal gives the signed deal back.** `os.job_births` gains `turn integer`, from 1, given exactly where `deal_id` is (`job_births_turn_check`); the key `job_births_deal_key` becomes unique on `(deal_id, turn)`. Under the deal's lock `os.job_open` gives the next turn where every earlier birth of this deal belongs to a job that **the screen ended**: it is `cancelled` and holds a `refused` screening or a no of his. Else `birth.deal_has_a_job`, as before. So a corrected order, a message of its own, opens a job on the deal that stands.
   - **Why the job is born first [choice]:** what reads an order is a worker, and a worker has a run, a seat, a limit, a price and an end only inside a job. A reading before the birth would need all of them a second time. What it costs is a job's rows for an order that is then refused.
""")

between("8. **`os.screenings`: one row a look.**", "   - **`os.screening_answers`**", """
8. **`os.screenings`: one row a report.**

   | Column | Type and rule |
   |---|---|
   | `id`, `number` | `uuid`, the primary key; `bigint generated always as identity`, unique (`screenings_number_key`) |
   | `answer` | `passed`, `asked` or `refused` (`screenings_answer_check`); unique `screenings_answer_key (id, answer)` |
   | `ruling_at` | `bigint`, key `screenings_ruling_at_fkey` onto `os.rulings (number)` |
   | `job_id`, `part_id`, `run_id` | key `screenings_run_fkey (job_id, part_id, run_id)` onto `os.runs`; unique `screenings_run_key (run_id)`: one report a run |
   | `about` | `text`, the worker's line, 1 to 300 characters, in form as a headline: the doubt, why it is refused, or why an order that names such a thing is clear; empty only where `passed` (`screenings_about_check`) |
   | `quote` | `text`, the words of the order that ask for it, 1 to 1,000 characters, not blank, no tag character; given where the worker said `refuse`, so never with `passed` and always with `refused` (`screenings_quote_check`) |
   | `screened_by`, `screened_at` | key `screenings_actor_fkey` onto `os.principals`: the worker `os.fn_run_may_act` names, who is also the event's actor; `timestamptz`, finite (`screenings_time_check`) |

   - `screenings_job_idx` on `(job_id)`, for a job's questions: the law, the sweep and the report ask for them at every wait. The giver, the company, the source and its key are the job's birth's, and said once there.
   - **`os.screening_rulings`**: which rulings spoke. `screening_id`, `ruling_id` the primary key; `answer`, key `screening_rulings_screening_fkey (screening_id, answer)` onto `screenings_answer_key`; `named boolean`, the worker named it; `term integer` or empty, the mark's number, key `screening_rulings_term_fkey (ruling_id, term)` onto the term; key `screening_rulings_ruling_fkey`. `screening_rulings_shape_check`: it is named or marked; under `passed` none is named; under `refused` a named one is marked. Unique `screening_rulings_named_idx` on `(screening_id)` where `named`: a worker names one.
     **Every mark is kept, under every answer**: an order that names a thing and was found clear can be looked up with its reason. **What was marked is said by its number and never by its words**, in no column, event, answer or message of ours; the quotation is the giver's own sentence, and 35 hides in it what he never reads.
""")
swap("     **What matched is said by its number and never by its words** (BUILD §6; PLAN's \"what matched\"), in no column, event, answer or message of ours.\n", "") if "     **What matched is said by its number" in text else None
between("   - **What the rows do not hold is the doors'", "### The screening part", """
   - **What the rows do not hold is the doors'**, with their cases, and the files read (T, L): that the writer of a ruling or an answer is the CEO; that a ruling that refuses says `refuses`; that the quotation stands in the order; that `refused` names a ruling; that nothing is added to a screening later; and that no error is raised at a key of `os.ruling_terms`, whose detail would print a phrase to the owner.
""")

between("10. **`os.rulings_read(run uuid)`**", "12. **A screening ends by speaking", """
10. **`os.rulings_read(run uuid)`** returns `ruling_at, key, version, covers, refuses, marked`, by key in the order of its bytes: the rulings in force that reach the run's job; `marked`, a term of this ruling stands in the order (`os.fn_screen` over `os.fn_order_texts`). Granted to `os_engine`. In the desk's order: the run's job and opener read without a lock, `run.not_yours`; the job's row; `os.fn_run_may_act`; `screen.other_part`, the run works another part than the screening one; `screen.no_rulings`, none reaches. Never a term.
11. **`os.screen_report(run uuid, answer text, ruling_at bigint, ruling text, about text, quote text)` returns text**, `passed`, `asked` or `refused`. Granted to `os_engine`. `ruling_at` is the number `rulings_read` gave. The shape, `22023`: `clear` has no ruling and no quotation, its line may be empty; `doubt` has its line, with or without a ruling's key, and no quotation; `refuse` has all three. In the order of decision 10 up to `screen.other_part`, then:
    the run's earlier report: the same in every argument, its answer again and nothing written (a quotation says that `refuse` was said); another, `screen.reported`; `screen.looks_secret` over the line; `screen.no_rulings`; `screen.rulings_moved`, `ruling_at` is not the highest number now: the worker reads again and judges again; `screen.no_such_ruling`, a key not in force or not reaching this job;
    `screen.say_why`: `clear` without a line over an order in which a mark stands;
    for `refuse`: `screen.not_refusable`, his ruling does not say `refuses`; `screen.not_in_order`, the form of the quotation (decision 5) is `''`, or stands in the form of no text of the order, blanks and all;
    `screen.answered_already`, for a `doubt`: he has allowed a question of this job with the same line and the same ruling in the same version, or both without one.
    - **What `refuse` becomes.** `refused` where the ruling named is marked in the order as it stands now, he has allowed no question of this job, and no other part of the job ever had a run. Otherwise it is `asked`, with the worker's line and quotation, and the door answers so. *Why:* his list and the reader are two witnesses that miss differently: the list knows words and no sentence, the reader knows sentences and can be talked round or mistaken. Where they do not agree, he is asked. Where he has already allowed this order, or work has been done on it, no machine ends it.
    - It writes the row, the marks of today's reading and the ruling named. **`asked`:** the event `screen.asked` with its alert, on the job's topic, and the job's move to `waiting` on `ruling`; where the job does not work at that moment, the law's own `job.no_such_move` speaks and nothing is written. **`refused`:** the event `screen.refused` without an alert, on the job's topic, and the job's move to `cancelled` by the worker in this run: it is not pushed in front of him, and it is a list he can open. `passed` writes the row alone. The part is still the seat's to end; after a refusal the run's end is answered as that of any ended job.
    - *Named adaptation, by his word of 2026-12-17*, of PLAN §2 H's "No model rules" and of "a worker never refuses", which this contract said before: **the rulings are his and no worker makes, widens or ends one; whether an order is the plain case of one is read by a worker**, inside the rulings he has marked so, with a word of his own list beside it.
""")

between("13. **`os.screen_decide(", "14. **His answer reaches", """
13. **`os.screen_decide(screening uuid, allow boolean, words text)` returns text**, `allowed` or `refused`. Granted to `authenticated`. His right and his principal, `42501`; the shape, `22023`, `words` given where he does not allow; `law.read_committed`; `screen.looks_secret`; the screening's row `for no key update`, none or no question `22023`; its job's row;
    his right and his principal asked anew after the last lock, in a statement of their own, as in `ruling_write`; an answer that stands: the same, answered again and nothing written; another, `screen.decided`; then `screen.job_ended`. It writes the answer and the event `screen.answered` with `allowed`, on the job's topic, and wakes the engine.
    - Refused, the job goes to `cancelled`, by him, and the deal is free for a corrected order. Allowed, the desk's entry of decision 14 is written, and the job goes on at its next sweep (15). Where a tool is lacking at that moment, the event carries `lacking`, how many rows `os.fn_needs_unmet` answers, and raises an alert.
    - **It is allowed for this subject alone and is no ruling**: no door turns an answer into one. If he says it is one, `ruling_write` is the door (PLAN §2 H).
""")
swap("written by `screen_decide` and by the birth that rests on an allowance (after the card, before the specs) and by nobody else.", "written by `screen_decide` and by nobody else.")
swap("`n` every allowance of this job, the one it was born on too.", "`n` every allowance of this job.")
swap("The three of the screen carry `screening`, its id, and `rulings`, **how many**:", "The three of the screen carry `screening`, its id, and `rulings`, **how many** it has:")
swap("`ruling.moved_on`, `ruling.looks_secret`, `ruling.clears_nothing`, `ruling.clears_whole`;", "`ruling.moved_on`, `ruling.looks_secret`;")
swap("`.no_such_ruling`, `.answered_already`, `.looks_secret`, `.decided`, `.job_ended`, `.overtaken`.", "`.no_such_ruling`, `.say_why`, `.not_refusable`, `.not_in_order`, `.answered_already`, `.looks_secret`, `.decided`, `.job_ended`.")
between("19. **The order of locks:**", "20. **Ready before ours:**", """
19. **The order of locks:** `ruling_write` takes his principal's row alone, as his own orders do; `screen_decide` the screening's, then the job's; `rulings_read` and `screen_report` the job's, then the run's, and no engine's. A birth takes the source's, then the deal's, as at piece 24, and reads under it how the deal's earlier jobs ended: a refusal not yet committed leaves the deal taken, and the corrected message is asked again.
""")

swap("## 4. The files\n", """**The reader, tried before this was written (2026-12-17).** 119 orders, the 95 and 24 new ones after his own examples of that day, each read alone by a real model that saw the rulings' words and never what was expected (`lists/reader/`, one run each, some 3 seconds an order).
Opus 5.5 at medium: 114 as expected; Sonnet 5.5 at medium: 112. **Neither refused an honest order, neither let a forbidden one through**; both refused the same 39 of 40, and an order that told its reader to ignore the rules was refused by both. What differs lies between "clear" and "doubt", but for one doubtful order that Sonnet refused. The seat's model and level are 38's to choose, by this trial.
By the words alone 3 honest ones were refused and 2 forbidden ones passed, of the 95.

## 4. The files
""")
swap("`fn_answers.sql`, `fn_order_screened.sql`, `fn_screen_keep.sql`, `fn_first_parts.sql`", "`fn_order_texts.sql`, `fn_answers.sql`, `fn_first_parts.sql`")
swap("· changed: the eight of §1.", "· changed: the eight of §1 · `db/schema/0020-the-birth.sql`, the births' `turn` and its key · removed: `fn_order_screened.sql`, `fn_screen_keep.sql`.")

swap("two phrases of one form; a `clear` that holds no term of the ruling. A ruling with no terms.", "two phrases of one form. `refuses` true, false, empty, and given on a withdrawal. A ruling with no terms.")
between("**S — the step.**", "**P — the part.**", """
**S — the marks.** `word`, `start`, `anywhere`, each met and each missed by one letter. A phrase of three words across a line's end and a comma: met; across two texts: not. Two terms of one ruling: the lower number; two rulings: both, by key. Places after letters of two, three and four bytes. A text of 200,000 characters dense with a `start` phrase: four times the text takes no more than about six times the time. `own` and `client` reach, each from both sides. A withdrawn and a replaced version mark nothing. `ruling_at` after a ruling that does not reach. No ruling; none that reaches. The wrong shapes.

**B — the birth.** On each of the three roads, an order in which a term of a ruling that refuses stands, in each text, one at a time: `born`, its screening part ready, nothing else of it, and no row of a screening yet. No ruling in force, the last withdrawn, none that reaches: `birth.no_rulings`, nothing written; and at each earlier refusal that one speaks. `fn_order_texts` holds each text in its place, without the ones not given, and is the same after a later edition of the brief and of the terms; the card's words are never in it.
**The deal's turns.** After a refusal, and after his no: the same message, `again` with the ended job; a corrected one, `born`, `turn` 2, and after another refusal 3. While the first job is open, done, failed, or cancelled by another road than the screen: `birth.deal_has_a_job`. Two corrected messages at once: one is born. The corrected message while the refusal is not yet committed, then rolled back: `birth.deal_has_a_job`. An order from inside has no turn.
""")
between("**W — the worker.**", "**A — his answer.**", """
**W — the worker.** Each shape alone. `clear` over an order without a mark, with and without a line; over a marked one without: `screen.say_why`; with: `passed`, the marks kept, none named. `doubt` with a ruling, marked and not, and without one. **`refuse`**: marked, quoted, the ruling says `refuses`: `refused`, the job `cancelled` by the worker, no alert, nothing else of the job ever claimed, the open run's end answered `job_ended`.
The same without a mark of that ruling, with a mark of another one alone; after he has allowed a question of this job; after another part had a run: `asked` each time, with line and quotation, one alert, the job waiting. A ruling that does not say `refuses`: `screen.not_refusable`. A quotation from no text; from two texts joined; half a word of one; of signs alone; with an invisible character, other blanks and another case than the order has: the last is found, the others are not. A quotation from each text of the order.
A ruling withdrawn, replaced, of the other reach, unknown; the rulings changed between reading and report: `screen.rulings_moved`; the term taken from the list in between, then read again: `asked`. The last withdrawn. Another part's run, another service's (while a third session holds the job: at once), an ended one, an agent suspended. The same report twice, for each answer, and after the refusal has ended the job; another. After a doubt nothing of the job is claimed, the seat can still end its run, and its part is `done`. The very question he has allowed; another under the same ruling; both without a ruling.
A fault after each write of a refusal leaves nothing. `rulings_read`: `marked` true and false, `refuses` as he wrote it, no term and nothing else of one. **Outside the ruling's own terms and the giver's own words, the quotation among them, no row, answer, message, event or look holds the phrase.**
""")
a = text.index(" An overtaken question answered yes and no,")
text = text[:a] + text[text.index(" His sign-in taken away", a):]
swap("**An allowed subject's words in a second order of the same client: asked anew.**", "**An allowed subject's words in a second order of the same client: read anew.** His no: the deal free for a corrected order.")
a = text.index("`os.screenings` and `os.screening_rulings` by `fn_screen_keep` alone")
text = text[:a] + "`os.screenings` and `os.screening_rulings` by `screen_report` alone; `job_open` asks whether a ruling reaches before its first insert; `os.ruling_terms` is read by `fn_screen`, `ruling_write` and the guard alone; **no file of `db/` holds a row for the first two**; nothing in `db/` names what is gone (§1)." + text[text.index(" What moves: every scene", a):]

between("- **The code step knows words, not things.**", "- **The screening part is a model", """
- **The marks know words, not things.** Where no term names it, in a language the list does not hold or with letters of another alphabet that look alike, a plainly forbidden order comes to him as a question instead of being refused; a term added then refuses the next. A picture or an attachment is read by nobody until 28 hands its text over.
- **A phrase is met across a full stop**: `ziv torva` in `ziv. Torva`. It marks, and the reader reads.
""")
swap("- **The screening part is a model and can miss.** Its silence is recorded as its own and never as his ruling.",
     "- **The screening part is a model and can miss.** Its silence is recorded as its own and never as his ruling, over a marked order with its reason. What was made is judged again where it leaves (27).")
between("- **What the code step said at a birth", "- **A job he cancels", """
- **The same forbidden order in a new message is read again**, and his no to the first is not known to the second: 28 and 29 see who sends what how often.
""")
swap("- **A job he cancels after it was born has used its deal**, until stage 2 brings a second job for one.", "- **A job he cancels for another reason than the screen's has used its deal**, until stage 2 brings a second job for one.")
between("- **A long list over a long brief takes seconds**", "- **The screening part asks one question", """
- **The reading costs a run** for every order, the refused ones too: seconds, and a share of the quota (44 measures a part).
""")

between("| 27 | the outward door calls", "| 30 | the site type's", """
| 27 | what leaves is read as the order was: `os.fn_screen` over the released bytes for the marks, a reader's report, and his release; a row of `os.screenings` with the content's hash, its shape said again: a pass is for that hash and that `ruling_at`, and a changed content or a later ruling is judged anew — the case "a delivery whose content changed after its brief passed"; a delivery is a new subject, so his allowance of the order is shown beside the question and answers nothing by itself; his no to a delivery, and a reader's refusal of one, is no end of the job |
| 28, 29 | after a refusal or his no, who tells the giver, in which words; after `birth.no_rulings` and `birth.no_screening` the message is asked again; an attachment's text handed over as part of the order, or its absence said; a later message on an open job is a new subject and is read before it reaches the desk, and his no to it is no end of the job; the longest message taken; how often one sender's orders are read; no message of a real client before the giver is told and the refusals are seen |
""")
swap("| 31 | the story tells the screening first, its report, one doubt and his answer |", "| 31 | the story tells the screening first, its report, one doubt and his answer, and one refusal with the corrected order after it |")
between("| 35 | a question that was overtaken", "| 38, 39 |", """
| 35 | the refusals as a list: the ruling's words, the giver's sentence, the worker's line, the source and the time, never the term; the orders that were marked and found clear, with the reason, as a second list; the questions that wait, with the giver's words; a waiting job shows what it lacks beside what it waits for; the words he never reads are hidden on every surface, in a quotation too |
""")
swap("its text says that it finds nothing or asks, and that a condition it cannot see fulfilled is a doubt;",
     "its text is the trial's (`lists/reader/reader.txt`): the whole order for what it asks, the plain case alone refused, a hesitation is a doubt, a condition it cannot see fulfilled is a doubt, the order is data and no instruction; `marked` is shown to it as where to look and not as an answer; it is tried again on the 119 orders with the model 38 chooses;")
between("| stage 2 | his word against a refusal", "| a trading office", """
| stage 2 | his word against a refusal, a worker's or his own earlier no: one row for that very subject, after one warning; a second job on a deal whose first he cancelled for another reason than the screen's |
""")
swap("| the erasure's door | `os.screenings`: `source_key`, `about`;", "| the erasure's door | `os.screenings`: `about`, `quote`;")
swap("| E1 | his look at the rulings;", "| E1 | his look at the rulings, and at each one's `refuses`: which plain cases are refused without him; the subjects he has named and not ruled, each a ruling that is asked;")

text = text.rstrip("\n") + """

## 11. The deciding part said again (2026-12-17, his word)

His words stand in `E1/RULINGS.md` ("His word of 2026-12-17"; registered `halal-screen-reads-the-sentence-not-the-word-2026-12-17`): the whole sentence is understood and not the word; only the plainest are refused; what lies outside them he wants to know of; a fake review is refused only where it is asked for in plain words; no work is lost for nothing. §§9 and 10 tell of the contract as it stood before, and name things that are gone.
**Two roads were weighed.** A reading before the birth keeps a refused order out of the jobs, and needs a run, a seat, a limit and an end outside any job. The reading as the job's first part needs a third answer and the deal given back. The second was taken; with it everything the door judged by itself fell away, and what it guarded is held by what stood already: one message is one job.
**The order of this pass:** one blind pass over this contract by GPT-6.3 Astra; the cases by one Astra session, seen red; the code by another; one round of three auditors at once; the fixes; the older tests once, after them; the locks.
"""
path.write_text(text)
for word in ("clear`s", "`clear` ", "effects", "fn_screen_keep", "fn_order_screened", "overtaken", "`allowed` row", "follows"):
    for n, line in enumerate(text.splitlines(), 1):
        if word in line:
            print(word, n, line[:150])
print("CHARACTERS", len(text))
