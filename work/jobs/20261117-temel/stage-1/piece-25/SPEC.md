# B85 — stage 1, piece 25: the halal screen, thin

**What stands when it closes:** nothing is born unscreened. The CEO's rulings are rows that only his own door writes. An order whose words plainly
match one opens no job, and the refusal is kept with its ruling and its source. An order whose words raise a doubt opens none either until he has answered.
Every job begins with a screening part, and no other part of it can begin before that one has said what it found. No model rules: it finds nothing, or it asks him.
Nothing is on his screen yet (35), and no ruling of his is in the chain: until his look at E1 the rows are the tests'.
**Which command proves it:** `pnpm foundation:verify --all --rev <the code's commit>` prints `LOCKS_GREEN pieces=23`, the new lock `piece-25` among them.

Written 2026-12-17 by the lead (Fable 5.2, thought at xhigh, written at high) from PLAN.md §2 D, §2 H, N.5, BUILD.md §3, §6 (25 to 28) and §11, wishes §12,
`E1/RULINGS.md` and the SPECs of pieces 18 to 24; settled the same day after its blind pass and its measurement (§9). **This contract holds no code.** A sentence marked **[choice]** decides what no source decides; its reason stands beside it.

**The boundary of this piece itself.** The boundaries are his alone (the core, §2). This contract builds how they are kept and says nothing of what they are. No file of the chain
seeds a ruling or a term, no default stands for one, and no door of ours widens or narrows one. Every example here is an invented word.

## 1. What the piece leaves standing

- Five tables in one schema file, `0021`: `os.rulings`, `os.ruling_terms`, `os.screenings`, `os.screening_rulings`, `os.screening_answers`; one guard, `fn_ruling_signed`; one kind of desk entry, `answer`; four words of the catalogue.
- Two doors of his, granted to `authenticated`: `ruling_write`, `screen_decide`. Two granted to `os_engine`: `rulings_read`, `screen_report`. Seven doors of doors, granted to nobody: `fn_screen_form`, `fn_rulings_in_force`, `fn_screen`, `fn_answers`, `fn_order_screened`, `fn_screen_keep`, `fn_first_parts`.
- Eight standing functions changed: `job_open`, `fn_part_open`, `job_transition`, `part_transition`, `needs_sweep`, `fn_desk_write`, `desk_read`, `desk_headlines`.

Not here, each named with its piece in §7: the outward door that calls the same code step (27), his word against a refusal (stage 2), his screens (35), the seat that reads (38, 39), the real lists (E1, his look).

## 2. What is decided here [the lead], with the reason

**Every column below is `not null` unless it is said to be empty somewhere; every check is true or false and never unknown; every key is ON DELETE RESTRICT; "empty" is NULL and nothing else.**
"In form as a headline" is memory's rule for one (`0019`: one line, no control and no tag character, no blank at an edge); "not blank" is memory's rule for a body.

### His rulings

1. **`os.rulings`: a row is one version of one ruling**, in his words. It never changes; a later version takes its place.

   | Column | Type and rule |
   |---|---|
   | `id` | `uuid`, the primary key |
   | `number` | `bigint generated always as identity`, unique (`rulings_number_key`): which rulings stood at a moment is said by one number |
   | `key` | `text`, a slug of 1 to 64 (`rulings_key_check`) |
   | `base`, `version`, `before` | `integer`; `base` 0 or more and `version` is `base` + 1 (`rulings_version_check`); `before` generated, `base`, empty for 0; unique `rulings_version_key (key, version)`; `rulings_before_fkey (key, before)` onto it |
   | `withdraws` | `boolean`, true only where `base` > 0 (`rulings_withdraws_check`) |
   | `covers` | `text`: what it covers, in his words, 1 to 2,000 characters, not blank, no tag character; empty exactly where it withdraws (`rulings_covers_check`) |
   | `reach` | `text`: `all`, `own` (the company's own work alone) or `client` (a client's work alone); empty exactly where it withdraws (`rulings_reach_check`) |
   | `written_by`, `written_at` | key `rulings_actor_fkey` onto `os.principals (id)`; `timestamptz`, finite (`rulings_time_check`) |
   | `signed_in` | `xid8 default pg_current_xact_id()`, as `os.books` has it |

   - **In force** is the highest version of a key, unless it withdraws: the version is chosen first and the withdrawal and the reach asked after, or an older one would rise again. `os.fn_rulings_in_force()`, STABLE, returns `id, number, key, version, covers, reach` and is the one place that says so.
   - A ruling that permits under a condition is a ruling like another: its words say so, it has no terms, and the code step is silent about it.
2. **`os.ruling_terms`: the ruling's own terms**, the one place of the foundation that holds such words. `ruling_id`, `number` (from 1 to 1,000) the primary key; `phrase text`, 1 to 100 characters, in form as a headline; `match`: `word`, `start` or `anywhere`; `effect`: `refuse`, `ask` or `clear`.
   Unique `ruling_terms_phrase_key (ruling_id, phrase, match)`; key `ruling_terms_ruling_fkey`; checks `ruling_terms_number_check`, `_phrase_check`, `_match_check`, `_effect_check`.
   - `refuse`: the word alone decides. `ask`: it may or may not be meant, so he is asked. `clear`: a longer phrase in which the word means something else, as `zorblat free` beside `zorblat`. **A `clear` permits nothing**: it keeps this ruling's code step from speaking of those words, and the screening part still reads them.
   - **Why three effects [choice]:** with a hit and a pass alone every list is wrong one way: a word left out lets the work in, a word put in turns away an honest house that says it has none of it. Which word has which effect is his list's and never the code's.
   - **A version's terms are closed when it is written.** `os.fn_ruling_signed()`, the guard of `os.fn_book_signed` for these two tables, after insert of each row (`rulings_signed`, `ruling_terms_signed`): a term only in the transaction that wrote its ruling, a savepoint of it too, and none on a withdrawal; a `signed_in` not this transaction's refused; `23001`.
3. **`os.ruling_write(key text, base integer, covers text, reach text, withdraws boolean, phrases text[], matches text[], effects text[])` returns the version, an integer.** Granted to `authenticated`. In this order:
   - his right and his principal read in one reading (as `memory_decide`), else `42501`; the shape, `22023`: what the checks ask, asked first; the three lists all empty, or each of one dimension from 1, of one length from 1 to 1,000, with nothing empty in them (a list of no members is a wrong shape); a withdrawal brings no words, reach or lists; a phrase whose form (decision 5) is `''`; two of one form and one `match`;
   - `law.read_committed`; `ruling.looks_secret`, over the words and each phrase; `ruling.clears_nothing`: a `clear` in whose form no `refuse` or `ask` phrase of this ruling stands by decision 5's rule, for it would silence what it does not hold;
   - his principal's row `for no key update`, so that his rulings stand in one order; then, read anew, the key's highest version, 0 where there is none: equal to `base`, it is written; `base` + 1 with the same words, reach, withdrawal and lists, letter for letter, that version is answered and nothing written (his answer was lost); else `ruling.moved_on`. A new withdrawal whose `base` is a withdrawn version is `ruling.moved_on` too. After a withdrawal the key goes on counting.
   It writes the ruling, its terms numbered as they stand in the lists, and the event `ruling.written`, its payload `ruling`, the id, on the shared topic. A refusal names no phrase.
4. **Nothing in force is a closed door, never an open one.** Where no ruling in force reaches a job, nothing is judged and no job is born: `birth.no_rulings`, raised. *Why:* a company installed without his rulings, or a list lost, would otherwise pass everything in silence.

### The code step

5. **`os.fn_screen_form(words text)` returns text**, IMMUTABLE, `''` for NULL: the form in which words are compared, for a brief and a phrase alike. In this order:
   1. out: every character Unicode 15.1 calls default-ignorable, and U+2800;
   2. the composed compatibility form, `'NFKC'`;
   3. small letters by `pg_catalog.pg_c_utf8`, the server's own Unicode table and no locale; but a capital `I` without a dot stays `I`, and `ς` is written `σ`;
   4. out: every character of the categories Mn and Me that `[[:alnum:]]` of that collation does not count, every mark (Mn) from U+0591 to U+05C7, from U+064B to U+065F and U+0670, and U+0640. The punctuation among them is no mark and parts two words;
   5. every run of anything that class does not count, and of U+02BC, is one blank; one blank before and one after. Without a letter or a digit left: `''`.
   - **Two letters meet where they are the same, or where one is `I` and the other `i` or `ı`.** Small `ı` and `i` are two letters: a Turkish pair that differs in them alone stays two words. A capital `I` is either, for a Turkish word in capitals is typed on many a keyboard without its dot.
   - `ş` is not `s`, and a spelling without marks is a phrase of its own: to fold them would make everyday words of one language the indecent ones of another. A letter for which Unicode has no single sign does lose its mark (step 4). Digits other than 0 to 9 are no digits here.
   - **Where a phrase stands.** `word`: its form stands in the form of the words, blanks and all. `start`: without its last blank, and its place runs to the end of that word. `anywhere`: without both. A place is counted from its first letter to its last, the outer blanks no part of it; two places may share a blank or a word, and every place counts.
   - **A `clear` silences** a `refuse` or an `ask` of its own ruling at each place that one place of the `clear` covers whole, from the first letter to the last. Nothing is taken out of the words: a hit that stands beside it, or reaches over its edge, stands.
6. **`os.fn_screen(words text[], own boolean)`** returns one row: `answer text, ruling_at bigint, rulings uuid[], terms integer[]`. STABLE; it writes nothing and asks nobody. One reading of the rulings and their terms; each text's form made once a call.
   - Asked are the rulings in force that reach this work. `ruling_at` is the highest `number` of `os.rulings`, whatever its key, empty where there is none. Each text is judged by itself: a phrase never spans two.
   - `none` where no ruling reaches; `refused` where a `refuse` phrase of any ruling stands unsilenced; else `asked` where an `ask` phrase does; else `passed`. `rulings` names each ruling that answers so, by `key` in the order of its bytes; `terms` beside each the lowest `number` among its terms **of that effect** that stand unsilenced. Both are `{}` with `none` and `passed`.
   - A list that is empty, of no members, of two dimensions or with an empty member, or `own` empty: `22023`.
   - **It matches his terms and nothing else**: no likeness, no meaning, no score. It shortens no text to save time.
7. **The birth door** (decision 4 of piece 24, step 9, after every other refusal and before anything is written). Judged are the giver's words, the headline, `output`, `done`, `measure`, and where given the budget and each assumption, by whichever road they came; `own` is that the job has no client.
   **The subject** is the company, the client, and `digest`: SHA-256, small hexadecimal letters, of the UTF-8 of the text `json_build_object` makes of `message` (the message's own digest, or null), `words`, `headline`, `output`, `done`, `measure`, `budget`, `assumptions` (`[]` where none is named), in this order, as the terms write theirs. **The message** is its door, source and key.
   - `none`: `birth.no_rulings`, raised. Its cause lies with us, as `birth.no_master`'s does.
   - `passed`: born as before, with a row that says so.
   - `refused` or `asked`: the message's last row for this very subject, the one with the highest `number`, is looked up under the source's lock. Where that row gave the same answer by the same rulings, in the same versions, **nothing is written**, and the answer is: `refused` for a refusal, and for a question that he has answered with no; `asked` for one that waits; **born** for one he has allowed. Otherwise a row of its own is written, with its rulings and its event.
     Both are **returned and not raised**, `job` empty. Nothing else is written: no job, no principal, no entry. So after a change of his rulings the same message is judged by the new ones, and an allowance holds for what he was asked and for no ruling that came after.
   - `screen.refused` raises no alert: it is not pushed in front of him, and it is a list he can open (PLAN §2 H). `screen.asked` raises one. Both are said on the company's topic.
   - **Three doors of doors carry it**, for `job_open` would pass the size a code file may have:
     `os.fn_order_screened(actor uuid, came_through text, source uuid, source_key text, company uuid, client uuid, message text, words text, headline text, output text, done text, measure text, budget text, assumptions text[])` returns `answer text, ruling_at bigint, digest text, follows uuid, rulings uuid[], terms integer[]`: it judges, looks the message's last row up, keeps a refusal or a question and raises `birth.no_rulings`, under its caller's name `os.job_open`; `answer` is `passed`, `allowed`, `refused` or `asked`, `follows` the question an allowance rests on.
     `os.fn_screen_keep(what text, answer text, ruling_at bigint, company uuid, client uuid, job uuid, part uuid, run uuid, came_through text, source uuid, source_key text, digest text, follows uuid, about text, actor uuid, rulings uuid[], terms integer[])` returns the row's id: the one writer of `os.screenings` and `os.screening_rulings`, and of the events `screen.refused` and `screen.asked`.
     `os.fn_first_parts(job uuid, actor uuid, run uuid, parts os.job_type_parts[], needs os.job_type_part_needs[])` returns nothing: what piece 24's decision 8 does at a birth, taken out of `job_open` as it stands.
   - **Why a doubt opens no job:** BUILD §11 says so, and a job would use up the client's signed deal before he has spoken.
   - **Every birth has its screening's row**, `passed` or `allowed`, which says by which rulings it was judged. Not judged: the client's card (what we remember is not what is asked), and what hangs on the message and is no text (28).

### What is kept

8. **`os.screenings`: one row a look.**

   | Column | Type and rule |
   |---|---|
   | `id`, `number` | `uuid`, the primary key; `bigint generated always as identity`, unique (`screenings_number_key`): of two rows of one message the later has the higher |
   | `what` | `brief`, the code step at the birth, or `part`, what the screening part said (`screenings_what_check`); 27 adds its own |
   | `answer` | `passed`, `allowed`, `refused`, `asked` (`screenings_answer_check`); unique `screenings_answer_key (id, answer)`, `screenings_kind_key (id, what, answer)` |
   | `ruling_at` | `bigint`, key `screenings_ruling_at_fkey` onto `os.rulings (number)` |
   | `company_id`, `client_id`, `own` | as `os.job_births` has them; keys `screenings_company_fkey`, `screenings_client_fkey (company_id, client_id)` onto `os.clients` |
   | `job_id` | `uuid` or empty; keys `screenings_job_fkey`, `_job_own_fkey`, `_job_client_fkey`, as on the births |
   | `part_id`, `run_id` | empty for a `brief`; key `screenings_run_fkey (job_id, part_id, run_id)` onto `os.runs`; unique `screenings_run_key (run_id)`: one report a run |
   | `came_through`, `source_id`, `source_key`, `digest` | empty for a `part`; the births' rules for each, `source_id` given exactly for `client`; key `screenings_source_fkey` onto `os.message_sources (id)` |
   | `follows`, `asked` | `uuid`, the question an `allowed` row rests on, empty elsewhere; `asked` generated, `asked` where `follows` stands, else empty; key `screenings_follows_fkey (follows, asked)` onto `screenings_answer_key` |
   | `about` | `text`: the worker's doubt in one line, 1 to 300 characters, in form as a headline; given exactly for a `part` that is `asked` |
   | `screened_by`, `screened_at` | key `screenings_actor_fkey` onto `os.principals`: the birth's `actor`, or the worker `os.fn_run_may_act` names, who is also the event's actor; `timestamptz`, finite (`screenings_time_check`) |

   - `screenings_shape_check` alone holds all the table says of which columns are given, `source_id`, `follows` and `about` among them, and the form of the source's key, the digest and the line; and: a `brief` has a job exactly where it is `passed` or `allowed`; a `part` has its job, part and run, and is `passed` or `asked`. `screenings_one_brief_idx`, unique on `job_id` where `what` is `brief`; `screenings_message_idx` on `(came_through, source_id, source_key, digest)`, for the look-up; `screenings_job_idx` on `(job_id)`, for a job's questions: the law, the sweep and the report ask for them at every wait, among the rows of all the years.
   - **`os.screening_rulings`**: `screening_id`, `ruling_id` the primary key; `what`, `answer`, key `screening_rulings_screening_fkey (screening_id, what, answer)` onto `screenings_kind_key`; `term integer`, given exactly for a `brief` (`screening_rulings_term_check`); keys `screening_rulings_ruling_fkey`, and `screening_rulings_term_fkey (ruling_id, term)` onto the term. An `allowed` row repeats the rulings of its question.
     **What matched is said by its number and never by its words** (BUILD §6; PLAN's "what matched"), in no column, event, answer or message of ours.
   - **`os.screening_answers`**: what he answered. `screening_id` the primary key; `asked text`, always `asked` (`screening_answers_asked_check`), key `screening_answers_screening_fkey (screening_id, asked)` onto `screenings_answer_key`, so nothing but a question is answered; `allowed boolean`; `words text`, his, 1 to 1,000 characters, not blank, no tag character, empty only where he allows (`screening_answers_words_check`); `decided_by`, key `screening_answers_actor_fkey`; `decided_at`, finite (`screening_answers_time_check`).
   - All five tables are kept whole: `os.fn_keep` before update, delete and truncate.
   - **What the rows do not hold is the doors', with their cases, and the files read** (T, L): that the writer of a ruling or an answer is the CEO; that a `brief` names its rulings where it refuses or asks; that a birth has its row; that nothing is added to a screening later.

### The screening part

9. **Every job begins with it.** The type's row with the lowest `place` in `os.job_type_parts` is a `check` of origin `class` on the lane `seat` with the rule `halal.screen`, in a seat role that is not the type's owning one; it is the only row of the type with that rule. Else `birth.no_screening`, raised, asked after `birth.no_first_part`. *Why not the owner's seat [choice]:* the master would screen his own work. *Why that lane:* a part of another lane is worked by the service itself, with no worker.
   **`os.fn_part_open` makes every other part of a job need it**, whoever opens it and whether he names it or not, and also when it is done: the job's part with the rule `halal.screen`, where the job has one, is added to `needs` where it does not stand there. So no list of a type and no caller can forget it, and the law of dependencies alone holds the rest back.
   The door refuses a part with that rule and another kind, origin or lane, `22023`; a second one on one job, `part.screen_stands`; and a `before` that names it, which answers `part.not_waiting`, or `part.circle` where it waits.
   - *Named reading* of BUILD §11's "taken or read by a worker before it is done": the only worker a job has until then is the screening one. It may read its desk whole, the other parts' instructions too: they are the holding's own words and it can do nothing with them.
10. **`os.rulings_read(run uuid)`** returns `ruling_at, key, version, covers`, by key in the order of its bytes: the rulings in force that reach the run's job. Granted to `os_engine`. In the desk's order: the run's job and opener read without a lock, `run.not_yours`; the job's row; `os.fn_run_may_act`; `screen.other_part`, the run works another part than the screening one; `screen.no_rulings`, none reaches. Never a term, nor that terms exist.
11. **`os.screen_report(run uuid, answer text, ruling_at bigint, ruling text, about text)` returns text**, `passed` or `asked`. Granted to `os_engine`. `answer` is `clear`, with neither of the last two, or `doubt`, with `about` and with or without a ruling's key; `ruling_at` is the number `rulings_read` gave. In the order of decision 10 up to `screen.other_part`, then:
    the run's earlier report: the same, its answer again and nothing written; another, `screen.reported`; `screen.looks_secret` over `about`; `screen.no_rulings`; `screen.rulings_moved`, `ruling_at` is not the highest number now: the worker reads again and judges again; `screen.no_such_ruling`, a key not in force or not reaching this job;
    `screen.answered_already`: he has allowed a question of this job with the same `about` and the same ruling in the same version, or both without one. Another doubt under that ruling is asked, and so is the same line with another ruling or with none.
    It writes the row, its ruling where one is named, and for a doubt the event `screen.asked` with its alert, on the job's topic, and the job's move to `waiting` on `ruling`. The part is still the seat's to end. Where the job does not work at that moment, because it waits for something else, the law's own `job.no_such_move` speaks and nothing is written.
    - **A worker never refuses.** It asks, and may say which ruling it thinks of. *Named adaptation* of PLAN §2 H, whose screening part "may only point at a ruling … that the subject matches word for word": whether words match word for word is the code step's to say, and it has spoken. A quotation the code could check would let a worker refuse an honest job with any common word that stands in both texts. *What it costs:* something plainly forbidden that his list does not name can come to him as a question; a term added then refuses the next.
12. **A screening ends by speaking or not at all.** `os.part_transition`, from `working`, of a part with the rule `halal.screen`: to `done`, `part.not_screened` where the run named is not the part's latest or has no row in `os.screenings`; to `failed`, `part.screen_cannot_fail`: a worker who cannot judge asks, and one who cannot work is `broken`, which gives the part back and at its cap blocks it with an alert. So no seat opens a job by its silence, and none ends one.

### His answer

13. **`os.screen_decide(screening uuid, allow boolean, words text)` returns text**, `allowed` or `refused`. Granted to `authenticated`. His right and his principal, `42501`; the shape, `22023`, `words` given where he does not allow; `law.read_committed`; `screen.looks_secret`; the screening's row `for no key update`, none or no question `22023`; its job's row, where it has one;
    an answer that stands: the same, answered again and nothing written; another, `screen.decided`; then `screen.job_ended`. It writes the answer and the event `screen.answered` with `allowed`, on the job's topic or the company's, and wakes the engine.
    - **A question at the door** has no job. Allowed, the same message opens one when it is asked again (28, 29); refused, it is answered `refused`, and the signed deal still stands for a corrected order.
    - **A question of the screening part**: refused, the job goes to `cancelled`, by him. Allowed, the desk's entry of decision 14 is written, and the job goes on at its next sweep (15). Where a tool is lacking at that moment, the event carries `lacking`, how many rows `os.fn_needs_unmet` answers, and raises an alert.
    - **It is allowed for this subject alone and is no ruling**: no door turns an answer into one. If he says it is one, `ruling_write` is the door (PLAN §2 H).
14. **His answer reaches every worker of the job.** A kind of desk entry of its own, `answer`, with no run, written by `screen_decide` and by the birth that rests on an allowance (after the card, before the specs) and by nobody else. One stands at a time: a later one replaces it.
    `os.fn_answers(job uuid)` returns its `headline` and `body`. The headline: `Answered by the CEO: <n>`, `n` every allowance of this job, the one it was born on too. The body is the text of a JSON object, made as the terms': `answers`, the newest first, each with `about` (the worker's line, or null), `rulings` (their keys, in the order of their bytes), `words` (his, or null), `at` (when he decided, as the terms write `due`); and `more`, how many are left out from the first older one on that would carry the text past 8,000 characters. The newest is never left out.
    No run writes, replaces or closes it, and it is none of the forty decisions (BUILD §11, piece 22). `0021` says again `desk_entries_kind_check`, `_run_check`, `_body_check` (an `answer` has a body) and `desk_reads_shape_check`, and adds `desk_entries_one_answer_idx`.
    - In the slice it stands second, after `spec`, its line always shown, and is a section of `desk_headlines`. **The sheltered notes of checks become twenty-two**, so the rows are 69 as before and the floor of 20,000 and the 600 stand (measured: 19,386 at the fullest desk). Its body, or the brief's or the card's, can be held back on a small budget; `whole` says so and 38 opens it unasked. Piece 24's promise that a client's front reaches the master whole is for a job on which he has answered nothing.
15. **A wait for his ruling begins with a question and ends by his answer alone.** `os.job_transition`, to `waiting` on `ruling`: `job.no_question` where the job has none without an answer. From it to `working`: `job.ruling_open` where a question of the job has no answer, or the job has no question at all; no other wait is asked for one. Both asked after `job.no_such_move`, the second before `job.need_unmet`.
    `os.needs_sweep` resumes such a job too, once every question of it is allowed and no need holds it: `resumed`; asked in both its readings, before the lock and after it, and whether or not the screening's run is still open. Where a need holds it, it stays, and nothing else is said: 33 finds what stands still, 35 shows what lacks.

### The rest

16. **The words of the catalogue:** `ruling.written`, `screen.refused`, `screen.asked`, `screen.answered`. The three of the screen carry `screening`, its id, and `rulings`, **how many**: an event holds no list (`0015`), and the ids stand in `os.screening_rulings`.
17. **The file over rows that stand:** `0021` locks `os.jobs`, looks, and refuses itself where a job stands that has not ended and has no part with the rule `halal.screen`: such a job would go on unscreened.
18. **Refusals** are `OS001` as before, and name no row's value. New: `ruling.moved_on`, `ruling.looks_secret`, `ruling.clears_nothing`; `birth.no_rulings`, `birth.no_screening`; `part.screen_stands`, `part.not_screened`, `part.screen_cannot_fail`; `job.no_question`, `job.ruling_open`; `screen.other_part`, `.no_rulings`, `.reported`, `.rulings_moved`, `.no_such_ruling`, `.answered_already`, `.looks_secret`, `.decided`, `.job_ended`.
19. **The order of locks:** `ruling_write` takes his principal's row alone, as his own orders do; `screen_decide` the screening's, then the job's; `rulings_read` and `screen_report` the job's, then the run's, and no engine's. A client's birth takes none for the screen: a ruling he writes beside it is in force before its one reading or after it.
20. **Ready before ours:** `library/STACK.md` names no carrier. The server's full-text search was weighed and not taken: it stems by a language's dictionary, so a word would be refused by a list that does not hold it, and no dictionary of it covers every market's language.
21. **The piece is heavy**: it is the halal boundary. One blind pass over this contract before any test; three auditors at once over the code.

## 3. Measured first, on the bench

On PostgreSQL 17.6, from the first draft and rough doors (`evidence/BENCH-report.md`). Decisions 5 to 7 were settled after it and are tried by the cases.
- `pg_c_utf8` is there, Unicode 15.1; `normalize`, `lower` and `regexp_replace` are immutable. `'NFKC'` is written as a text where the function is named with its schema.
- An invisible character before a lone mark, taken out after the composition, hid a word: hence step 1 before step 2.
- The step with the forms made at each call, over 1,000, 20,000 and 200,000 characters: 20 rulings of 100 terms 15, 80 and 639 milliseconds; of 1,000 terms 108, 261 and 1,754. In one recursive statement it wrote 820 megabytes of temporary files: the text is not carried through one.
- Two sessions, in both orders, with commit and rollback: no deadlock. A doubt reported while the run is open, then the run's end: the part `done`, nothing claimed until his answer.
- Over the data API: three lists of 1,000 and of 2,000 taken; another account `42501`; a GET writes nothing.

**Measured after the code and before any live job rests on it (PLAN §8, 16):** what the code step catches, wrongly refuses and asks, over a set of briefs the lead writes, with the draft lists of E1; and the step's time again. The lists and the briefs lie in `piece-25/lists/` and nowhere else.

## 4. The files

`db/schema/0021-the-halal-screen.sql`; four words in `event_types.json` · new in `db/functions/`: `ruling_write.sql`, `screen_decide.sql`, `rulings_read.sql`, `screen_report.sql`, `fn_screen_form.sql`, `fn_rulings_in_force.sql`, `fn_screen.sql`, `fn_answers.sql`, `fn_order_screened.sql`, `fn_screen_keep.sql`, `fn_first_parts.sql`, `fn_ruling_signed.sql` · changed: the eight of §1.

## 5. The cases

The rules of pieces 22 to 24 hold whole. **The words of every case are invented** (`zorblat`, `quennit`): no word of a real ruling stands in a test, a title or a record (wishes §12).

**R — his rulings.** Written by him over the data API; by another signed-in account, nobody, a service's login, the installer: refused. A second version, a withdrawal, a second withdrawal, the key written again after one. The same call twice; another on an old `base`; two at once, the first committed and rolled back. Every shape alone; lists of unequal length, of no members, with an empty one, of 1,000 and 1,001; two phrases of one form; a `clear` that holds no term of the ruling. A ruling with no terms. A term added to a committed version, to a withdrawal, in a savepoint of the writing. The set in force at each step.

**F — the form.** Each step of decision 5 alone, spelled by hand: the four letters of `i` in words and in phrases, every pair; a composed and a decomposed letter, with an invisible character between; full-width letters; a variation selector inside a word; a suffix after each kind of apostrophe; Arabic with and without its vowel marks, Hebrew with and without points; a Devanagari word with its virama and a Thai one with its tone mark, whole; Greek sigmas; Russian capitals; Chinese; digits of two kinds; a text with no letter. `ş` is not `s`. Over every code point of Unicode: steps 1 and 4 take out exactly what they say.

**S — the step.** `word`, `start`, `anywhere`, each met and each missed by one letter. A phrase of three words across a line's end and a comma: met; across two texts: not. `refuse` beside `ask`, in one ruling and in two; the lower number asks and the higher refuses: the higher is named. A `clear` over the word; beside it; over one of two; twice in a row with one blank between; one that overlaps a longer refusal: refused; another ruling's: nothing. `own` and `client` reach, each from both sides. A withdrawn and a replaced version ask nothing. `ruling_at` after a ruling that does not reach. No ruling; none that reaches. The wrong shapes.

**B — the birth.** On each of the three roads, a hit in each text judged, one at a time: `refused`, and nothing of a job, a principal, an entry, a part; read from a second session, the row, its rulings, its term's number, its source and key, the event with no alert. **Outside the ruling's own terms and the giver's own words where they were already kept, no row, answer, message, event or look holds the phrase.**
The same for a doubt: `asked`, one alert. Again: the same answer and nothing new. He allows: born, one row `allowed`, his words on the desk. He refuses: `refused`; a corrected message on the same deal: born. One word, the attachment's digest, the budget in the place of the assumption changed: another subject, asked anew. After he changed that ruling, another, withdrew it: judged by what stands, with a row only where the answer or its rulings differ. Allowed, then refused by a new term: `refused`.
Two rulings in one doubt. A hit in a message that would be refused at each earlier step: that step speaks. A fault after each write leaves nothing, the refusal's row too. A ruling written while the birth waits for the deal's row: judged by it. No ruling in force; the last withdrawn: `birth.no_rulings`. A birth with no doubt has its row.

**P — the part.** A type without it, with it second, twice, in the owner's seat, on each other lane, of another kind or origin: `birth.no_screening`. Every other part needs it, with and without a row that says so, opened at the birth, later, and after it was done; its need twice is once. Named in `before`, ready and waiting; a second one. Nothing else of the job is claimed before it is done; taken back, what waits behind it waits again. Ended `done` without a report, with a report of another part's run, of an earlier run of this very part: `part.not_screened`. Ended `failed`. Broken at its cap: blocked, its alert, nothing else begins.

**W — the worker.** `clear`; `doubt` with a ruling, without one; each shape alone; a ruling withdrawn, replaced, of the other reach, unknown; the rulings changed between reading and report: `screen.rulings_moved`; the last withdrawn. Another part's run, another service's (while a third session holds the job: at once), an ended one, an agent suspended. The same report twice; another. After a doubt nothing of the job is claimed, the seat can still end its run, and its part is `done`. The very question he has allowed; another under the same ruling; both without a ruling. `rulings_read` holds no term and no sign of one.

**A — his answer.** Allowed: the sweep resumes, and every worker's slice has the answer's line, at 20,000 and the fullest desk too. Refused: `cancelled`, and the open run's end is answered `job_ended`. By anyone else: refused. Twice the same; the other way; two at once, the first committed and rolled back. A job ended before it. A screening that was no question, in the door and by the owner's hand at its key. Two questions on one job, one after another: one entry that carries both; so many that the oldest are left out and counted. A resume asked with the question open; an entry into the wait with none. A tool lacking at his answer: the alert, the job still waiting; the tool given: `resumed`. **An allowed subject's words in a second order of the same client: asked anew.** A worker that writes an `answer`: refused.

**T, L, M** — as at piece 24. File `0021` over ended jobs, over an open one (refused whole). Each column empty alone, each check at its name. Read from the files, each with a planted control: `os.rulings` and `os.ruling_terms` are written by `ruling_write` alone, `os.screening_answers` by `screen_decide` alone, `os.screenings` and `os.screening_rulings` by `fn_screen_keep` alone, which `fn_order_screened`, `job_open` and `screen_report` alone call; `job_open` calls `fn_order_screened` before its first insert; `os.ruling_terms` is read by `fn_screen`, `ruling_write` and the guard alone; **no file of `db/` holds a row for the first two**. What moves: every scene of a birth needs a ruling in force and a type that begins with the screening part, said once in a shared fixture; the cases of pieces 20 and 24 that enter or end a wait for `ruling`.

## 6. Known limits, said before the build

- **The code step knows words, not things.** What no term names, a picture, an attachment, a word with blanks between its letters or with letters of another alphabet that look alike, passes it. The screening part reads after it, and the outward door judges what was made.
- **A phrase is met across a full stop**: `ziv torva` in `ziv. Torva`. What that costs is measured (§3).
- **The screening part is a model and can miss.** Its silence is recorded as its own and never as his ruling.
- **A wrong refusal is seen only where somebody opens the list.** His word against one is stage 2's door; until then a corrected list lets the same message in.
- **What the code step said at a birth stands for that job**; the screening part reads the rulings of its own day, and so does the delivery (27).
- **A job he cancels after it was born has used its deal**, until stage 2 brings a second job for one.
- **A giver's words, a worker's line and his own words are kept as they came**, the words he never reads among them, and a key or `covers` may hold them too: hiding them is his screen's (35).
- **A long list over a long brief takes seconds** while the mailbox's row is held.

## 7. Done when

§8's commits stand; the verdict is green; the audit's A and B are fixed, each on its own case; `the-chain.md` is at the twenty-first file; PLAN.md names the adaptations; BUILD.md has its Done note; and §11's rows:

| For | What this contract hands it |
|---|---|
| 26 | a screening taken back while the job waits for his choice cannot ask (decision 11): the choice comes first, or the wait is said anew; his choice is a record of its own, written on the desk as an `answer` too: `fn_answers` is said again with a word that tells the two apart; a picture or a film is text to no code step, and "no text" is never a pass |
| 27 | the outward door calls `os.fn_screen` over what leaves, read from the released bytes, and keeps a row of `what` its own with the content's hash, `screenings_shape_check` said again: a pass is for that hash and that `ruling_at`, and a changed content or a later ruling is judged anew — the case "a delivery whose content changed after its brief passed"; a delivery is a new subject, so his allowance of the order is shown beside the question and answers nothing by itself; his release as an `answer` |
| 28, 29 | `refused` and `asked` are answers and no errors: the caller commits, keeps them with the message and says who tells the giver; after `screen.answered` the message is asked again, and so after `birth.no_rulings` and `birth.no_screening`; an attachment's text handed to the step, or its absence said; a later message on an open job is a new subject and is judged before it reaches the desk |
| 30 | the site type's first row is the screening part, its seat role and its instructions |
| 31 | the story tells the screening first, its report, one doubt and his answer |
| 33 | a screening part blocked at its cap, or with no active agent in its seat, and a job he has allowed that a need still holds, are among what stands still |
| 35 | the refusals as a list: the ruling's words, the source and the time, never the term; the questions that wait, with the giver's words; a waiting job shows what it lacks beside what it waits for; the words he never reads are hidden on every surface |
| 38, 39 | the screening seat is given the brief as data, `rulings_read` and `screen_report`, and no other tool that changes anything; its text says that it finds nothing or asks, and that a condition it cannot see fulfilled is a doubt; an answer, a brief or a card whose body was held back is opened; a seat that cannot report ends `broken` |
| 40 | a screening sends nothing back: it has no maker's part before it |
| E1 | his look at the rulings; then they are written over his own sign-in, with their lists. *Named adaptation* of PLAN §6's "seeded by versioned migrations": his rulings are seeded by no file, at the install neither |
| stage 2 | his word against a refusal: one row for that very subject, after one warning, which the birth asks before it answers `refused`; a second job on a deal whose first he cancelled |
| a trading office | the step over tens of thousands of listings: its cost by §3 |
| the erasure's door | `os.screenings`: `source_key`, `about`; `os.screening_answers`: `words`; and the desk's `answer`, their copy |

## 8. The order, the hands and the commits [the lead]

1. This contract, read blind by GPT-6.3 Astra at max, while an Opus hand measured §3; both taken in by the lead. 2. The tests by one Astra session at high, read against the contract by two Opus hands, seen red, locked, committed.
3. The code by another Astra session at high; the lead reads every line. 4. M by an Astra session during the audit. 5. Fable 5.2 at high, Opus 5.5 at max and Sol at xhigh at once, blind to each other; the fixes; the measurement over the lead's briefs; the verdict; the records.

## 9. The contract's blind pass, and what was taken (2026-12-17)

GPT-6.3 Astra at max, 14 minutes (`ASTRA-contract.md`): eleven A, nine B. It kept the shape: the five tables, the one matcher, the dependency, the worker who asks and never rules, the door that is closed without rulings.
**Taken, each in its decision, case or row above:** A1 (an event holds no list; the bench found it too), A2 (a version's terms closed), A3 (every column's rule written out), A4 (a `clear` covers and takes nothing out), A5 (`ı` and `i` stay two; only the capital is either), A6 (the report names the reading it rests on), A7 (the seat's lane), A9 (a screening cannot fail), A10 (a doubt opens no job: the first draft said BUILD §11 left that open, and it does not), A11; B1 to B9; the file over an open job.
**From the bench:** the order of the form's steps, the whole list of invisible characters, the marks of other scripts, the digest's bytes, the answer's length, the text not carried through a recursion.
**Not taken:** A8, that the screening worker be kept from the other parts' instructions (decision 9 says why); A2's seal on the rulings of a screening, held by the files read; a tool lost between his answer and the sweep raising an alert of its own (33 finds what stands still).
