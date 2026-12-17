# Piece 25 bench report: the halal screen, measured before the tests (PostgreSQL 17.6)

The contract does not hold as written. Its event payload, its description of the code step and the reading order of its form all break on the server, and three of the five tables have holes; the details are in section 1. Nothing deadlocked.

**Bench.** Before I started, `status` said INSTANCE_ABSENT. I ran `up`, `chain up` (CHAIN_GREEN applied=20 standing=20 functions=39 reference=5), `logins` and `ceo` (CEO_BOUND). At the end I ran `down` (INSTANCE_DOWN), and `status` now says **INSTANCE_ABSENT**. `git status -- db foundation piece-25` shows only the lead's untracked `piece-25/`; I changed no file in the repository. Everything I built is in `/tmp/b25/`:
- the tables: `0021.sql`;
- the doors: `f01-form.sql`, `f02-rulings.sql`, `fn/*.sql` (patched from the real files by `patch.py`);
- the tests: `t01` to `t08`, `mk-time.py`, `mk-birth.py`.

The seed was 3 companies, clients, deals, 5 agents (one of them a screener seat), three job types (two of them begin with the screening part) and one job standing before the file. Every door is my rough build, not the contract's code.

## 1. What breaks or underspecifies the contract

1. **The event cannot carry `rulings` as a list (decision 16).** I sent `fn_event('screen.refused', …, {'rulings': ['zorblat','quennit']})`. The server answered `23514 events_payload_check`. A joined string longer than 64 characters fails the same check, and so does a payload over 1,024 bytes. Fix: "`rulings` is the keys joined by `,` in key order, at most 64 characters; beyond that the event carries `rulings_count` and the keys stay in `os.screening_rulings`."
2. **Decision 5 reads the invisible characters after NFKC, which opens a way round it.** `s`+U+200B+U+0327+`orblat` looks like `şorblat` but its form is ` sorblat `, so a phrase `şorblat` misses it (`t01`). U+00AD in the same place does the same. Fix: "take out what shows nothing first, then NFKC, then small letters, `ı`→`i`, then the marks."
3. **Decision 5's list of what shows nothing is short.**
   - U+FE0F, U+180B and U+2800 (braille blank) split a word in two: `zorb lat`.
   - U+3164 becomes U+1160 under NFKC, which the server counts as a letter, so the word stays whole but changed (`zorbᅠlat`); the phrase misses.
   - Fix: list all of Unicode's Default_Ignorable_Code_Point: add U+115F–1160, U+17B4–17B5, U+180B–180F, U+3164, U+FE00–FE0F, U+FFA0, U+1BCA0–1BCA3, U+1D173–1D17A, and widen U+E0000–E007F to U+E0000–E0FFF.
4. **Only ASCII digits count as digits under `pg_c_utf8`.** Arabic-Indic, Persian and Devanagari digits disappear: `١٢٣ abc` gives ` abc `, and `۱۲۳` gives `''`. Under the database's own ICU collation they would count. Fix: either "digits are 0–9 after NFKC; others are blanks", or map Unicode decimal digits to 0–9 before the class.
5. **Marks that are not letters split words in Indic, Hebrew and Thai.**
   - `नमस्ते` gives `नमस ते` (the virama splits it); `ज़रा` gives `ज रा` (the nukta).
   - Thai `น้ำ` gives `น ํา` (the tone mark).
   - Hebrew cantillation splits a word, while Hebrew points are kept as letters, so pointed and unpointed Hebrew differ. Arabic marks, by contrast, are removed.
   - A `word` phrase can therefore match inside a word.
   - Fix: add U+0591–05C7 except U+05BE, U+093C, U+094D (and the other Indic viramas and nuktas), and U+0E47–0E4E to the marks taken out; or let the lead decide per script.
6. **Other places where decision 5 gives a wrong or unclear result:**
   - Greek final sigma: `ΟΔΟΣ` gives ` οδοσ ` but `οδος` gives ` οδος `. Fix: "`ς` written `σ`", like `ı`.
   - U+02BC (the modifier apostrophe) counts as a letter, so `zorblatʼün` stays one word and `word` misses it. Fix: name it as a blank, or say it stays a letter.
   - A letter with no precomposed form loses its mark: Yoruba `ẹ́` gives `ẹ`. This contradicts "no other letter loses its mark".
   - `ß` and `ss` stay two (`ẞ` gives `ß`).
7. **Decision 6 can be written in more than one way.**
   - **The removed `clear` and its blanks.** The mark either keeps the blanks or eats them. On the server, `replace(' beer zorblat free ',' zorblat free ','#')` gives ` beer#`, so a `word` "beer" is missed. With the blanks kept, a plain `replace` handles repeats wrongly: ` zorblat free zorblat free ` gives ` # zorblat free `, so the second occurrence is not cleared. The lookahead `' zorblat free(?= )'`→`' #'` gives ` # # `. Fix: "each occurrence becomes ` # `, its blanks shared with the next occurrence".
   - **"Longest form first":** measured on the phrase or on the pattern with its blanks, in characters or bytes?
   - **`terms` for a ruling that has both an `ask` and a `refuse` hit:** the lowest number among the refusing terms, or among all terms that stood?
   - **`rulings` and `terms` when the answer is `passed` or `none`:** NULL or `{}`?
   - **Whether a 2-D `words` array is `22023`.**
8. **"One statement reads…" pushes the step into a costly shape.**
   - If the whole judgement is one recursive statement, the texts' CTE gets inlined and every text's form is computed again for each ruling: 200,000 characters with 20 rulings of 1 term took 551 ms, against 40 ms with `materialized`.
   - The recursion keeps every step: 1,000 terms with 100 clears per ruling spilled **820 MB of temp files in one call** (3.1 s).
   - Fix: "one statement reads the rulings and terms; each text's form is computed once a call; clears are applied in a loop that keeps only the last text."
9. **A ruling's terms are not closed once it is written.** The owner adding a term to a ruling in force, and adding one onto a withdrawn version, were both TAKEN. This contradicts "it never changes". Fix: a guard like `fn_book_signed` (terms only in the ruling's own transaction).
10. **MATCH SIMPLE holes.**
    - `screening_rulings.term` NULL on a refused brief is TAKEN. Fix: carry `what` with a key and check `(term is null) = (what = 'part')`.
    - The rule "job empty exactly where refused" has no named constraint. Without one, a `part` row with no job and an invented part and run is TAKEN, because `screenings_run_fkey` is never checked, and a `passed` brief with no job is TAKEN. Fix: name `screenings_job_check (job_id is null) = (answer = 'refused')`.
11. **The order in which checks speak.** PostgreSQL tries check constraints in alphabetical order.
    - If `screenings_shape_check` is a CASE on `what` with `else false`, a bad `what` is answered by `shape_check`, and `screenings_what_check` can never speak.
    - A `part` row with `refused` answers at `job_check` before `shape_check`.
    - The contract should say which constraint speaks in each case.
12. **Names and rules the contract does not give:**
    - `screening_rulings`: its three keys.
    - `screening_answers`: its key, the words check and the time check.
    - `screenings`: the digest form, the `about` line, the source key's 1,000 bytes, the `came_through` vocabulary, and source_id given exactly for `client`. I wrote all of these into `shape_check`; "under the births' rules" is too vague.
    - The upper bound of `ruling_terms.number`.
    - `desk_entries_one_answer_idx`.
    - That 0021 must say again `desk_entries_kind_check`, `_run_check`, `_body_check` and `desk_reads_shape_check`. §1 names only "one kind of desk entry".
13. **The digest's JSON bytes.** `to_json(array)` gives `["a","b"]`; `json_build_array` and `jsonb` give `["a", "b"]`. The contract must spell the bytes.
14. **`part.circle` (decision 9).** The screening part is `ready`, `working` or `done` in every ordinary case, so naming it in `before` answers `part.not_waiting` first. Only a screening part taken back to `waiting` answers `part.circle` (measured both). Fix: say "`part.not_waiting`, or `part.circle` where it waits".
15. **The answer's body has no bound (decision 14).** At a job's start (short spec, own job, a 3,008-character brief):
    - an answer up to 15,000 characters is handed together with the brief;
    - from 16,000 to 18,000 the answer is handed and **the brief's body is withheld**;
    - at 19,000 the answer's body itself is withheld; the headline stands, and `desk_open` (which takes any kind) reads it.
    - One real answer with 1,000 words of his comes to 1,113 characters, so about 13 answers push out the brief that the screening seat must read; with an 8,000-character spec, about 6.
    - Fix: bound the body (for example 8,000), or keep only the newest answers in the slice, or put `answer` after `brief`.
16. **A job allowed but lacking a tool keeps `waits_on = 'ruling'`.** It is not moved to `need`; only the event's `lacking` and its alert say what it really waits for. Fix: either say it is moved to `need`, or say that `ruling` stands.
17. **Facts for the writer.**
    - `pg_catalog.normalize(x, NFKC)` is `42703 column "nfkc"`: the bare word works only unqualified. Write `'NFKC'`.
    - `pg_catalog.unnest(a,b,c)` is `42883`. Write `rows from (pg_catalog.unnest(a), …)`.
    - `needs_sweep` states its wait condition twice; both must change.
    - A refused birth also writes one `realtime.messages` row, on `os:company:<id>` (through `fn_look`).
    - A GET to `screen_decide` reaches the door and stops at its first lock (`405 25006`); nothing is written.

## 2. Figures

**The form (1).** The database is UTF8 with ICU en-US as its default. `pg_c_utf8` is there (builtin, collversion 1, Unicode 15.1). `normalize`, `lower` and `regexp_replace` are marked immutable. An expression index on my IMMUTABLE SQL and plpgsql forms (security definer, `search_path = pg_catalog, pg_temp`) was accepted, and the two forms agreed on all 63 samples. These come out as intended:
- the four letters i, in capitals and small, all become `i`;
- composed and decomposed ş, ç, ğ, ü, ö give the same form, and ş and s stay two;
- `Zorblat'ün` gives ` zorblat ün `;
- Russian capitals, full-width Latin, the ligature fi, superscripts, half-width kana and Arabic presentation forms;
- Arabic harakat and tatweel are removed, and Persian ZWNJ joins the word;
- Chinese and Japanese stay as written (`ー` counts as a letter);
- emoji and underscores become blanks.

The breakages are in section 1, items 2 to 6.

**The code step (2).** My rough step computes the forms at each call; medians of 3, in ms.

| 20 rulings of | clears | 1,000 | 20,000 | 200,000 |
|---|---|---|---|---|
| 100 terms | none | 15.3 | 79.8 | 639 |
| 100 terms | 10 a ruling | 18.0 | 96.9 | 786 |
| 1,000 terms | none | 107.9 | 260.9 | 1,754 |
| 1,000 terms | 100 a ruling | 143.5 | 408.6 | 3,113 to 3,165 (820 MB temp) |
| 100, form stored | none | 6.4 | 70.9 | 633 |
| 1,000, form stored | none | 23.6 | 178.9 | 1,664 |
| 1,000, texts materialized | none | 102.7 | 212.6 | 1,259 |

- Computing 20,000 phrase forms costs about 84 ms a call (about 4 µs a term).
- At 200,000 characters, `strpos` dominates the cost.
- A probe, not the step: joining the text's words to 20,000 stored single-word forms took 39 ms at 200,000 characters.

**Inside a birth** (his order, passed, the same rough step; ms):

| 20 rulings of | 1,000 | 20,000 | 200,000 |
|---|---|---|---|
| 1 term | 11.1 | 64.1 | 569 (mostly item 8) |
| 100 terms | 22.3 | 85.0 | 652 |
| 1,000 terms | 113 | 266.6 | 1,759 |
| 1,000 terms, with clears | 139 | 411 | not run |

**The keys (3).** Every check and key stands on 17.6. Each wrong row was refused at its own name:
- `rulings`: `_key_`, `_version_` (base+2 and −1), `_withdraws_`, `_covers_` (null, blank, 2,001 characters, and on a withdrawal), `_reach_`, `_time_check`, `_before_fkey`, `_actor_fkey`, `_version_key`; a number given is 428C9; an update is 23001.
- `ruling_terms`: `_number_`, `_phrase_` (empty, an edge blank, a line feed, 101 characters), `_match_`, `_effect_check`, `_ruling_fkey`, `_phrase_key`, `_pkey`.
- `screenings`: `_answer_check`, `_ruling_at_`, `_company_`, `_client_`, `_job_`, `_job_own_` (both ways), `_job_client_`, `_run_`, `_source_` and `_actor_fkey`, `_run_key`, `_one_brief_idx`, and `_refused_idx`. The last is a partial unique index with NULLS NOT DISTINCT; it refuses his order (source empty) a second time and takes the same message under another `ruling_at`.
- `screening_answers`: `_screening_fkey` for a passed or refused screening, `_asked_check`, `_words_check`, `_actor_fkey`, `_pkey`.

No check answers unknown when written as `(x is null) = withdraws and x in (…)`.

**The flow (4).** Each step was run, with these answers:
- A refused birth writes 1 screening, 1 ruling row, 1 event (no alert) and 1 realtime row. It writes no job, principal (for a client message too), entry or part; the same message again writes nothing; a later message on the same deal is born.
- A doubt is born `routed`, then `waiting` on `ruling`, in this order: `…job.routed > screen.asked(alert) > job.waiting`. The sweep answers `nothing`, a claim answers `nothing`, and a resume by hand answers `job.ruling_open`.
- After his allow the sweep answers `resumed`, and the claim takes the screening part first; every other part needs it.
- A report of a doubt while the run is open puts the job to `waiting`. `run_end('done')` then gives part `done` and its dependent `ready` inside the waiting job, and nothing is claimed until his next answer. One `answer` entry, replacing the earlier one, carries both answers.
- `broken` after a report puts the part back to `ready`; the next run's doubt on the same ruling answers `screen.answered_already`, and ending without a report answers `part.not_screened`.
- His refusal while the run is open gives `cancelled`; the run's end then answers `job_ended`.
- A tool lacking at his answer gives the event `lacking: 1` with an alert; the sweep answers `nothing`; once the tool is given, `resumed`.

**Two sessions (5)**, both orders, commit and rollback:
- His order's birth and `ruling_write` wait on each other at his principal's row; after the commit the birth reads the new ruling (`refused`).
- A client's birth does not wait.
- Two `ruling_write` on one base: the other words get `ruling.moved_on`; the same words get the same version.
- `screen_decide` and `run_end` wait on each other at the job's row in both orders.
- The sweep skips the locked job and answers `nothing`, then `resumed` after the commit.
- Two answers at once: the same answer is answered again; the opposite one gets `screen.decided`, or after a rollback is taken.
- Deadlocks: 0 before and 0 after.

**The slice (6).**
- Arithmetic: 47 sheltered single rows and decisions plus 22 notes make 69 rows × 280 = 19,320, under 19,400; notices: 7 sections × 80 = 560, under 600.
- Run, the fullest desk (40 decisions, a plan, a handover, 30 check notes, the answer): at 20,000, 71 rows handed and 1 notice, **19,386 characters**, 5 left out; at 24,000, 23,394 characters.

**The data API (7)**, over his bench sign-in:
- `ruling_write` with three lists of 2,000: 200 in 77 ms. With 2,001: `22023`.
- Empty lists `[]`: taken. Null lists without a withdrawal: `22023`. A withdrawal with nulls: taken. A withdrawal with `[]`: `22023` under my reading; the contract leaves this open.
- A null inside a list: `22023`. A 2-D list: `22023`. An argument missing: `404 PGRST202`.
- Another signed-in account: `403 42501`. Anonymous: `401`.
- `screen_decide`: allowed, then the same again, then `screen.decided`; words with a refusal: `22023`.

## 3. What I could not measure, and what was only reasoned

- **Not built:** `rulings_read` and its cases.
- **Not run:** the 1,000-terms-with-clears birth at 200,000 characters (the step alone was run: 3.1 s); the trading office's scale; a mixed minute; the fault-after-each-write test; `desk_headlines` beyond the `answer` section. All doors are my rough builds.
- **Only reasoned:**
  - that Default_Ignorable_Code_Point is the right list;
  - which Indic and Thai marks to remove;
  - that the token join covers only single-word `word` terms;
  - that forms change with the server's Unicode version on a major upgrade; nothing stores a form, so I did not test it.
- **Read whole:** piece-25 `SPEC.md`; `the-chain.md` §3 and §5; piece-24 `BENCH-report.md`; `db/schema/0016` to `0020`; in `db/functions/`: `job_open`, `fn_part_open`, `job_transition`, `part_transition`, `needs_sweep`, `fn_run_over`, `run_end`, `fn_desk_write`, `desk_read`, `desk_headlines`, `fn_run_may_act`, `fn_event`, `fn_needs_unmet`, `fn_looks_secret`, `run_claim`, `fn_is_ceo`.
- **Read in part or searched:** `memory_decide` (the head), `engine_start` (the head), `desk_open` (a grep for `kind`), `foundation/bench/src/ceo.ts` and `cli.ts`, `event_types.json`, the old `/tmp/b23` and `/tmp/b24` helpers.