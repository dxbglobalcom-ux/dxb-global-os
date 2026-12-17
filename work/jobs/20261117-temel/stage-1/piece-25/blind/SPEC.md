# B85 — stage 1, piece 25: the halal screen, thin

**What stands when it closes:** nothing is born unscreened. The CEO's rulings are rows that only his own door writes. A job whose words
plainly match one is not born, and the refusal is kept with its ruling and its source. A job whose words raise a doubt is born and stands
still until he has answered. Every job begins with a screening part, and no other part of it can begin before that one has said what it found.
No model rules: it finds nothing, or it asks him. Nothing is on his screen yet (35), and no ruling of his is in the chain: until his look at E1 the rows are the tests'.
**Which command proves it:** `pnpm foundation:verify --all --rev <the code's commit>` prints `LOCKS_GREEN pieces=23`, the new lock `piece-25` among them.

Written 2026-12-17 by the lead (Fable 5.2, thought at xhigh, written at high) from PLAN.md §2 D, §2 H, N.5, BUILD.md §3, §6 (25 to 28) and §11, wishes §12,
`E1/RULINGS.md` and the SPECs of pieces 18 to 24. **This contract holds no code.** A sentence marked **[choice]** decides what no source decides; its reason stands beside it.

**The boundary of this piece itself.** The boundaries are his alone (the core, §2). This contract builds how they are kept and says nothing of what they are. No file of the chain
seeds a ruling or a term, no default stands for one, and no door of ours widens or narrows one.

## 1. What the piece leaves standing

- Five tables in one schema file, `0021`: `os.rulings`, `os.ruling_terms`, `os.screenings`, `os.screening_rulings`, `os.screening_answers`; one kind of desk entry, `answer`; four words of the catalogue.
- Two doors of his, granted to `authenticated`: `ruling_write`, `screen_decide`. Two of the engine's: `rulings_read`, `screen_report`. Three doors of doors, granted to nobody: `fn_screen_form`, `fn_rulings_in_force`, `fn_screen`.
- Eight standing functions changed: `job_open`, `fn_part_open`, `job_transition`, `part_transition`, `needs_sweep`, `fn_desk_write`, `desk_read`, `desk_headlines`.

Not here, each named with its piece in §7: the outward door that calls the same code step (27), his word against a refusal (stage 2), his screens (35), the seat that reads (38, 39), the real lists (E1, his look).

## 2. What is decided here [the lead], with the reason

### His rulings

1. **`os.rulings`: a row is one version of one ruling**, in his words. It never changes; a later version takes its place.

   | Column | Type and rule |
   |---|---|
   | `id` | `uuid`, the primary key |
   | `number` | `bigint generated always as identity`, unique (`rulings_number_key`): which rulings stood at a moment is said by one number |
   | `key` | `text not null`, 1 to 64, a slug as memory's keys are (`rulings_key_check`) |
   | `base`, `version` | `integer not null`; `base` 0 or more, `version` is `base` + 1 (`rulings_version_check`); `before` generated, `base` or empty for 0; unique `rulings_version_key (key, version)`; key `rulings_before_fkey (key, before)` onto it |
   | `withdraws` | `boolean not null`, only where `base` > 0 (`rulings_withdraws_check`) |
   | `covers` | `text`: what it covers, in his words, 1 to 2,000 characters, not blank, as a memory's body is; empty exactly where it withdraws (`rulings_covers_check`) |
   | `reach` | `text`: `all`, `own` (the company's own work alone) or `client` (a client's work alone); empty exactly where it withdraws (`rulings_reach_check`) |
   | `written_by`, `written_at` | key `rulings_actor_fkey` onto `os.principals (id)`; `timestamptz not null`, finite (`rulings_time_check`) |

   - **In force** is the highest version of a key, unless it withdraws. `os.fn_rulings_in_force()` returns `id, number, key, version, covers, reach` and is the one place that says so.
   - A ruling that permits under a condition is a ruling like another: its words say so, it has no terms, and the code step is silent about it.
2. **`os.ruling_terms`: the ruling's own terms**, the one place of the foundation that holds such words. `ruling_id`, `number` (from 1) the primary key; `phrase text`, 1 to 100 characters on one line, in form as a headline is; `match`: `word`, `start` or `anywhere`; `effect`: `refuse`, `ask` or `clear`.
   Unique `ruling_terms_phrase_key (ruling_id, phrase, match)`; key `ruling_terms_ruling_fkey`; checks `_number_`, `_phrase_`, `_match_`, `_effect_check`.
   - `refuse`: the word alone decides. `ask`: it may or may not be meant, so he is asked. `clear`: a longer phrase in which the word means something else, as *alcohol free* does beside *alcohol*. **A `clear` permits nothing**: it keeps this ruling's code step from speaking of those words, and the screening part still reads them.
   - **Why three words [choice]:** with a hit and a pass alone, every list is wrong one way: a word left out lets the work in, a word put in turns away an honest restaurant that says it serves none. The three let the list say what he would say. Which word has which effect is his list's and never the code's.
3. **`os.ruling_write(key text, base integer, covers text, reach text, withdraws boolean, phrases text[], matches text[], effects text[])` returns the version.** Granted to `authenticated`. In this order:
   `os.fn_is_ceo()`, else `42501`; the shape, `22023` (the three lists all empty, or of one dimension from 1, of one length, 1 to 2,000; a withdrawal brings no words, reach or lists; a phrase whose form by decision 5 is empty; two with the same form and `match`);
   `law.read_committed`; `ruling.looks_secret`, `os.fn_looks_secret` over the words and each phrase; his principal's row `for no key update`, so his rulings stand in one order;
   then the key's highest version: equal to `base`, it is written; `base` + 1 with the same words, reach, withdrawal and lists, that version is answered and nothing written (his answer was lost); else `ruling.moved_on`.
   It writes the ruling, its terms and the event `ruling.written`, with `key` and `version` in its payload, on the holding's shared topic. A refusal names no phrase.
4. **Nothing in force is a closed door, never an open one.** Where no ruling in force reaches a job, nothing is judged and no job is born: `birth.no_rulings`, raised. *Why:* a company installed without his rulings, or a list lost, would otherwise pass everything in silence.

### The code step

5. **`os.fn_screen_form(words text)` returns text**, immutable: the form in which words are compared, for a brief and a phrase alike. In this order: Unicode's compatible composed form (NFKC); small letters by the server's own Unicode table and no locale (`pg_catalog.pg_c_utf8`); `ı` written `i`;
   what shows nothing taken out (U+00AD, U+034F, U+061C, U+180E, U+200B to U+200F, U+202A to U+202E, U+2060 to U+206F, U+FEFF, U+E0000 to U+E007F), and so the marks that can stand alone after the first step (U+0300 to U+036F, U+0640, U+064B to U+065F, U+0670);
   then every run of anything but letters and digits is one blank, with one blank before and after. `''` where no letter or digit is left.
   - So `ALKOL`, `alkol` and `Alkol'ün` open with the same word. **`ı` and `i` are one letter [choice]**: a Turkish word in capitals, typed on another keyboard, is otherwise another word; the pairs this makes are the list's to clear. **No other letter loses its mark**: `ş` and `s` stay two, for that would make an everyday Turkish word an indecent one. A spelling without marks is a phrase of its own.
   - `word`: the phrase's form, blanks and all, stands in the words' form. `start`: the same without its last blank, so a word that goes on is met (`alkollü`). `anywhere`: without both, for writings that put no blank between words.
6. **`os.fn_screen(words text[], own boolean)`** returns one row: `answer text, ruling_at bigint, rulings uuid[], terms integer[]`. One statement reads the rulings and their terms. It writes nothing and asks nobody.
   - The rulings asked are those in force that reach this work. `ruling_at` is the highest `number` of `os.rulings`, whatever its key; `answer` is `none` where no ruling reaches.
   - Each text is judged by itself: a phrase never spans two. For each ruling, its `clear` phrases are taken out of the text first, the longest form first, then by `number`, a `start` one with the rest of its word, each leaving a mark no phrase can span; what is left is asked for its `refuse` and `ask` phrases.
   - `refused` where any ruling's `refuse` phrase stands; else `asked` where any `ask` phrase does; else `passed`. With `refused`, `rulings` names every ruling that refuses; with `asked`, every one that asks; by `key`; `terms` beside them the lowest `number` that stood.
   - An empty list, a NULL among the texts, or `own` NULL is `22023`.
   - **It matches his terms and nothing else**: no likeness, no meaning, no score.
7. **The birth door** (decision 4 of piece 24, step 9, after every other refusal and before anything is written). Judged are, in this order, the giver's words, the headline, `output`, `done`, `measure`, and where given the budget and each assumption, by whichever road they came.
   - `none`: `birth.no_rulings`, raised. Its cause lies with us, as `birth.no_master`'s does.
   - `refused`: **returned, not raised**: `answer` `refused`, `job` empty. Written are the screening's row, its rulings and the event `screen.refused`, and nothing else: no job, no principal, no entry. No alert: it is not pushed in front of him, and it is a list he can open (PLAN §2 H).
     The same message again is judged again. Where the words and the rulings are the same, `refused` is answered and nothing is written. Where he has changed a ruling since, the new judgement stands and has a row of its own.
   - `asked`: the job is born whole, as any, and then stands: after `routed` it goes to `waiting` on `ruling`. `answer` is `asked`, `job` its id. **Why born [choice]:** the deal is signed and the message came, so there is a job and it waits; its words, its key and its place are kept, and the same message again answers `again`. *Named reading* of BUILD §11, which left both roads open.
   - `passed`: born as before, with a row that says so.
   - **Every birth has its screening's row**, which says by which rulings it was judged. A job's `need` is looked at after its doubt: `waiting` on `ruling` comes first.
   - Not judged: the client's card (what we remember is not what is asked), and what hangs on the message and is no text (28).

### What is kept

8. **`os.screenings`: one row a look.**

   | Column | Type and rule |
   |---|---|
   | `id` | `uuid`, the primary key |
   | `what` | `brief`, the code step at the birth, or `part`, what the screening part said (`screenings_what_check`); 27 adds its own |
   | `answer` | `passed`, `refused`, `asked` (`screenings_answer_check`); unique `screenings_answer_key (id, answer)` |
   | `ruling_at` | `bigint not null`, key `screenings_ruling_at_fkey` onto `os.rulings (number)` |
   | `company_id`, `client_id`, `own` | as `os.job_births` has them; key `screenings_client_fkey (company_id, client_id)` onto `os.clients` |
   | `job_id` | `uuid`, empty exactly where `refused`; keys `screenings_job_fkey`, `_job_own_fkey`, `_job_client_fkey`, as on the births; `screenings_company_fkey` for the row without one |
   | `part_id`, `run_id` | key `screenings_run_fkey (job_id, part_id, run_id)` onto `os.runs`; unique `screenings_run_key (run_id)`: one report a run |
   | `came_through`, `source_id`, `source_key` | the message's, under the births' rules; key `screenings_source_fkey` onto `os.message_sources (id)` |
   | `digest` | `text`, SHA-256 in small hexadecimal letters of the JSON list of the texts judged, in their order |
   | `about` | `text`: the doubt in one line, 1 to 300 characters, in form as a headline |
   | `screened_by`, `screened_at` | key `screenings_actor_fkey` onto `os.principals`; `timestamptz not null`, finite |

   - `screenings_shape_check`: a `brief` has `came_through`, `source_key` and `digest` and no part, run or `about`; a `part` has part and run, none of the message's, is never `refused`, and has `about` exactly where `asked`.
   - `screenings_one_brief_idx`, unique on `job_id` where `what` is `brief`. `screenings_refused_idx`, unique on `(came_through, source_id, source_key, digest, ruling_at)`, NULLS NOT DISTINCT, where `refused`.
   - **`os.screening_rulings`**: `screening_id`, `ruling_id` the primary key, `term integer`; keys onto the screening, the ruling, and `(ruling_id, term)` onto the term. **What matched is said by its number and never by its words** (BUILD §6; PLAN's "what matched"), in no column, event, answer or message.
   - **`os.screening_answers`**: what he answered. `screening_id` the primary key; `answer`, always `asked` (`screening_answers_asked_check`), key `(screening_id, answer)` onto `screenings_answer_key`, so nothing but a question is answered; `allowed boolean not null`; `words text`, his, 1 to 1,000 characters, not blank, or empty; `decided_by`, `decided_at`.
   - All five tables are kept whole: `os.fn_keep` before update, delete and truncate.

### The screening part

9. **Every job begins with it.** The type's row with the lowest `place` in `os.job_type_parts` is a `check` of origin `class` with the rule `halal.screen`, in a seat role that is not the type's owning one; it is the only row of the type with that rule. Else `birth.no_screening`, raised, asked after `birth.no_first_part`. *Why not the owner's seat [choice]:* the master would screen his own work.
   **`os.fn_part_open` makes every other part of a job need it**, whoever opens it and whether he names it or not, and also when it is done: the job's part with the rule `halal.screen`, where the job has one, is added to `needs` where it does not stand there. So no list of a type and no caller can forget it, and the law of dependencies alone holds the rest back. Named in `before`, it is `part.circle`. A second part with that rule on one job is `part.screen_stands`.
10. **`os.rulings_read(run uuid)`** returns `key, version, covers`, by key: the rulings in force that reach the run's job, for the screening part's run alone, else `screen.other_part`. Never a term, nor that terms exist.
11. **`os.screen_report(run uuid, answer text, ruling text, about text)` returns text**, `passed` or `asked`. Granted to `os_engine`. Shape: `answer` is `clear`, the rest empty, or `doubt`, with `about` and with or without a ruling's key. Then in the desk's order: the run's job and opener read without a lock, `run.not_yours`, the job's row, `os.fn_run_may_act`, `screen.other_part`;
    the run's earlier report: the same, its answer again and nothing written; another, `screen.reported`; `screen.looks_secret` over `about`; `screen.no_such_ruling`, a key that is not in force or does not reach this job; `screen.answered_already`, that ruling in that version is one he has allowed for this very job.
    It writes the row, its ruling, and for a doubt the event `screen.asked` with its alert and the job's move to `waiting` on `ruling`. The part is still the seat's to end.
    - **A worker never refuses.** It asks, and may say which ruling it thinks of. *Named adaptation* of PLAN §2 H, whose screening part "may only point at a ruling … that the subject matches word for word": whether words match word for word is the code step's to say, and it has spoken. A quotation the code could check would let a worker refuse an honest job with any common word that stands in both texts. *What it costs:* something plainly forbidden that his list does not name comes to him once; a term added then refuses the next.
12. **A screening that said nothing is not done.** `os.part_transition`, `working` to `done`, of a part with the rule `halal.screen`: `part.not_screened` where the run named has no row in `os.screenings`. A seat that ends without a report cannot open the job by its silence.

### His answer

13. **`os.screen_decide(screening uuid, allow boolean, words text)` returns text**, `allowed` or `refused`. Granted to `authenticated`. `os.fn_is_ceo()`, `42501`; the shape, `22023`, `words` given where he does not allow; `law.read_committed`; `screen.looks_secret`; a screening that is no row or was no question, `22023`; the job's row; an answer that stands: the same, answered again and nothing written; another, `screen.decided`; `screen.job_ended`.
    It writes the answer, the event `screen.answered` with `allowed`, and then:
    - **refused**: the job goes to `cancelled`, by him.
    - **allowed**: the desk's entry of decision 14, and the engine is woken. The job goes on at its next sweep (15). **It is allowed for this job alone and is no ruling**: no door turns an answer into one. If he says it is one, `ruling_write` is the door (PLAN §2 H).
    - Where a tool is lacking at that moment, the event carries `lacking` and raises an alert, for the job cannot go on yet.
14. **His answer reaches every worker of the job.** A kind of desk entry of its own, `answer`, written by his door alone, with no run. One stands at a time: a later one replaces it and carries all of them. Its headline: `Answered by the CEO: <n>`. Its body is the text of a JSON list, the oldest first, each with `about` (the worker's line, or null), `rulings` (their keys), `allowed` (true), `words` (his, or null), `at` (UTC, as the terms write it).
    No run writes, replaces or closes it, and it is none of the forty decisions (BUILD §11, piece 22). 26 and 27 write his choice and his release into the same kind.
    - In the slice it stands second, after `spec`, is always shown, and is a section of `desk_headlines`. **The sheltered notes of checks become twenty-two**, so the rows are 69 as before and the floor of 20,000 and the 600 stand: a section of one row loses none. Piece 24's promise that a client's front reaches the master whole is for a job on which he has answered nothing.
15. **A wait for his ruling ends by his answer alone.** `os.job_transition`, `waiting` on `ruling` to `working`: `job.ruling_open` where the job has no question, one without an answer, or one not allowed. Asked after `job.no_such_move` and before `job.need_unmet`.
    `os.needs_sweep` resumes such a job too, once all its questions are allowed and no need holds it: `resumed`. Where a need holds it, it stays and shows what is lacking (§7, 35).

### The rest

16. **The words of the catalogue:** `ruling.written`, `screen.refused`, `screen.asked`, `screen.answered`. The three of the screen carry `screening`, its id, and `rulings`, the keys; `screen.refused` is said on the company's topic, the others on the job's. At a birth `screen.asked` stands between `job.routed` and `job.waiting`, with the one alert of the two.
17. **Refusals** are `OS001` as before, and name no row's value. Seventeen new or first used here: `ruling.moved_on`, `ruling.looks_secret`; `birth.no_rulings`, `birth.no_screening`; `part.screen_stands`, `part.not_screened`; `job.ruling_open`; `screen.other_part`, `.reported`, `.no_such_ruling`, `.answered_already`, `.looks_secret`, `.decided`, `.job_ended`; and the standing `law.read_committed`, `run.not_yours`, `part.circle`.
18. **The order of locks:** `ruling_write` takes his principal's row alone; `screen_decide` the job's; `screen_report` the job's, then the run's. A birth takes none for the screen: a ruling he writes beside it is in force before its one reading or after it.
19. **Ready before ours:** `library/STACK.md` names no carrier. The server's full-text search was weighed and not taken: it stems by a language's dictionary, so a word would be refused by a list that does not hold it, and no dictionary of it covers every market's language.
20. **The piece is heavy**: it is the halal boundary. One blind pass over this contract before any test; three auditors at once over the code.

## 3. Measured first, on the bench

To be measured before the tests: `normalize` and `pg_c_utf8` inside an immutable function on 17.6; the forms of Turkish, Arabic, Russian, German, Chinese samples; the time of `fn_screen` over a brief of 1,000, 20,000 and 200,000 characters with 20 rulings of 100 terms; the fullest desk's slice with the eleventh kind.

**Measured after the code and before any live job rests on it (PLAN §8, 16):** what the code step catches, wrongly refuses and asks, over a set of briefs the lead writes, with the draft lists of E1. The lists and the briefs lie in `piece-25/lists/` and nowhere else.

## 4. The files

`db/schema/0021-the-halal-screen.sql`; four words in `event_types.json` · new in `db/functions/`: `ruling_write.sql`, `screen_decide.sql`, `rulings_read.sql`, `screen_report.sql`, `fn_screen_form.sql`, `fn_rulings_in_force.sql`, `fn_screen.sql` · changed: the eight of §1.

## 5. The cases

The rules of pieces 22 to 24 hold whole. **The words of every case are invented** (`zorblat`, `quennit`): no word of a real ruling stands in a test, a title or a record (wishes §12).

**R — his rulings.** Written by him over the data API; by the engine's login, another signed-in account, the installer, the owner without him: refused. A second version, a withdrawal, a key written again after one. The same call twice; another on an old `base`; two at once. Every shape alone. Lists of unequal length, of 2,000 and 2,001, a phrase with no letter, two phrases of one form. A ruling with no terms. The set in force read at each step.

**F — the form.** Each sentence of decision 5 alone, spelled by hand: the four letters of `i`; a composed and a decomposed letter; full-width letters; an invisible character inside a word; a Turkish suffix after an apostrophe; Arabic with and without its vowel marks; Cyrillic capitals; digits; a text with no letter. `ş` is not `s`.

**S — the step.** `word`, `start`, `anywhere`, each met and each missed by one letter. A phrase of three words across a line's end and a comma: met; across two texts: not. `refuse` beside `ask`, in one ruling and in two. A `clear` around the word, beside it, twice, inside a longer `clear`; another ruling's `clear` clears nothing. `own` and `client` reach, each from both sides. A withdrawn and a replaced version ask nothing. `ruling_at` after a ruling that does not reach. No ruling; none that reaches.

**B — the birth.** Each of the three roads with a hit in each text judged, one at a time: `refused`, and nothing of a job, a principal, an entry, a part; the row, its rulings, its term's number, its source and key; the event without an alert. **No answer, message, event, row or look holds the phrase or the words that matched**, read from every table and every message sent. The same message again: nothing new. After he changed the ruling: born; after he changed another: refused, a second row.
A hit in a message that would be refused at each earlier step: that step speaks. The deal of a refused message stands, and a later message on it without the word is born. A doubt: born whole, `routed`, then `waiting` on `ruling`, one alert; again: `again`. A doubt and a lacking tool. A passed one has its row. A fault after each write leaves nothing, the refusal's row too. A ruling written while the birth waits for the deal's row: judged by it. No ruling in force; withdrawn the last: `birth.no_rulings`.

**P — the part.** A type without it, with it second, twice, in the owner's seat, of another kind: `birth.no_screening`. Every other part needs it, with and without a row that says so, opened at the birth, later, and after it was done. Named in `before`; a second one. Nothing else of the job is claimed before it is done. Ended `done` without a report, with another run's report: `part.not_screened`. Broken after its report: the next run reports anew.

**W — the worker.** `clear`; `doubt` with a ruling, without one; each shape alone; a ruling withdrawn, replaced, of the other reach, unknown. Another part's run, another service's, an ended one. The same report twice; another. After a doubt nothing of the job is claimed, the seat can still end its run, and its part is `done`. A doubt on what he has allowed; on the same ruling after a new version: asked. `rulings_read` by another part; it holds no term and no sign of one.

**A — his answer.** Allowed: the sweep resumes, the screening part is taken, every worker's slice has the answer, at 20,000 and the fullest desk too. Refused: `cancelled`, the open run over. By anyone else: refused. Twice the same; the other way; two at once. A job ended before it. Two questions on one job, one after another: one entry that carries both. A resume asked with the question open, refused by him, and with no question. A tool lacking at his answer: the alert, the job still waiting; the tool given: `resumed`. The owner's hand answering a row that was no question: its key. **An allowed job's words on a second job of the same client: asked anew.** A worker that writes an `answer`: refused.

**T, L, M** — as at piece 24. Read from the files, each with a planted control: `os.rulings` and `os.ruling_terms` are written by `ruling_write` alone, `os.screening_answers` by `screen_decide` alone; `os.ruling_terms` is read by `fn_screen` and `ruling_write` alone; **no file of `db/` holds a row for the two tables**; `os.job_open` calls `os.fn_screen` before its first insert. What moves: every scene of a birth needs a ruling in force and a type that begins with the screening part, said once in a shared fixture; the cases of pieces 20 and 24 that resume a job from `ruling`.

## 6. Known limits, said before the build

- **The code step knows words, not things.** What no term names, a picture, an attachment, a word with blanks between its letters or with letters of another alphabet that look alike, passes it. The screening part reads after it, and the outward door judges what was made.
- **The screening part is a model and can miss.** Its silence is recorded as its own and never as his ruling.
- **A wrong refusal is seen only where somebody opens the list.** His word against one is stage 2's door; until then a corrected list lets the same message in.
- **A ruling he writes touches no job already born**; what such a job delivers is judged by the rulings of that day (27).
- **A giver's words are kept as they came**, the words he never reads among them: hiding them is his screen's (35).
- **Who wrote `covers` in his words is known by his sign-in alone.**

## 7. Done when

§8's commits stand; the verdict is green; the audit's A and B are fixed, each on its own case; `the-chain.md` is at the twenty-first file; PLAN.md names the adaptations; BUILD.md has its Done note; and §11's rows:

| For | What this contract hands it |
|---|---|
| 27 | the outward door calls `os.fn_screen` over what leaves, read from the released bytes, and keeps a row of `what` its own with the content's hash: a pass is for that hash and that `ruling_at`, and a changed content or a later ruling is judged anew — the case "a delivery whose content changed after its brief passed"; whether his allowance on a job covers the same ruling at its delivery; his release written as an `answer` |
| 26 | his choice written as an `answer`; what is made of pictures and films is text to no code step |
| 28, 29 | `refused` is an answer and no error: the message's record keeps it, the caller commits, and who tells the giver; `birth.no_rulings` and `birth.no_screening` are asked again; an attachment's text handed to the step, or its absence said |
| 30 | the site type's first row is the screening part, its seat role and its instructions |
| 35 | the refusals as a list: the ruling's words, the source and the time, never the term; the questions that wait, with the brief; a waiting job shows what it lacks beside what it waits for; the words he never reads are hidden on every surface |
| 38, 39 | the screening seat is given the brief as data, and `rulings_read`; its text says that it finds nothing or asks, and never rules |
| E1 | his look at the rulings; then they are written over his own sign-in, with their lists, and the test rows never leave the bench |
| stage 2 | his word against a refusal: one row for that very message and digest, after one warning, which the step asks before it answers `refused` |
| a trading office | the step over tens of thousands of listings: its cost by §3 |
| the erasure's door | `os.screenings`: `source_key`, `about`; `os.screening_answers`: `words` |

## 8. The order, the hands and the commits [the lead]

1. This contract, read blind by GPT-6.3 Astra at max, while an Opus hand measures §3 on the bench; both taken in by the lead. 2. The tests by one Astra session at high, read against the contract by two Opus hands, seen red, locked, committed.
3. The code by another Astra session at high; the lead reads every line. 4. M by an Astra session during the audit. 5. Fable 5.2 at high, Opus 5.5 at max and Sol at xhigh at once, blind to each other; the fixes; the measurement over the lead's briefs; the verdict; the records.
