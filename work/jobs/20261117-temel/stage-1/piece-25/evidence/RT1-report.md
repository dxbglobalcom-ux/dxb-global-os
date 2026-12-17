Six of the eight case files in my half match the contract. The other two do not: `allowance.ts` (B10) fails against a correct build, and three wrong builds would pass every case in my half. I read all eight case files line by line; no case was run on an instance.

**What I did.**
- **Read whole:** SPEC.md, TG-report.md, cases `rulings.ts`, `signing.ts`, `form.ts`, `matching.ts`, `intake.ts`, `allowance.ts`, `atomic.ts`, `parts.ts`, and halal fixtures `first`, `rulings`, `watch`, `subjects`, `vanishing`, `gate`, `brief`, `answers`. Outside halal: `birth/fixtures/{scene,work,part-opening}.ts`, `runs/fixtures/stage.ts`, `memory/fixtures/doors.ts`, and in `db/functions` `job_open.sql`, `fn_part_open.sql`, `part_transition.sql`, `fn_event.sql`, `fn_look.sql`.
- **Read in part:** `fn_fixed.sql` (head), `0020` lines 160–301, `0019` lines 55–104, `0017` lines 44–87, `memory_propose.sql` lines 66–85, `barrier.ts` lines 30–70, `samples.ts` (head).
- **Searched:** `fn_run_over`, `job_transition`, `fn_run_may_act`, the refusals of `memory_propose`, every `notify`, `serverFields`, `the-platform.ts` exports, and every `needs:` and `"start"` in `halal/`.

**What I measured.**
- `pnpm -s foundation:typecheck` → exit 0.
- **Digests:** I recomputed all 36 vectors in `subjects.ts` with my own Python script (`/tmp/p25-reader/dig.py`). All match, as do the B4 pair (`85396239…`, `febfc2f6…`) and B6 (`865feec1…`). The keys are `message, words, headline, output, done, measure, budget, assumptions` with `" : "` / `", "` spacing, a `text[]` as `["a","b"]`, a missing budget as `null` and missing assumptions as `[]`.
- **Vanishing sets:** I rebuilt them with Perl Unicode 15.0 (`/tmp/p25-reader/van.pl`). Both are identical to `vanishing.ts`: 4,175 removed before normalisation and 920 after.
- **B6 body:** 130 characters, as asserted.

## 1. Each §5 sentence of my half

| Sentence | Case | Verdict |
|---|---|---|
| R written by him over the data API | R5 `signing.ts:58-63` | held |
| R other account, nobody, service login, installer refused (also with his row locked, forged claims) | R1 `rulings.ts:26-55` | held |
| R second version, withdrawal, second withdrawal, the key again | R5 `signing.ts:82-93` | held |
| R same call twice; an old `base` | R5 `:63,74-80,83` | held |
| R two at once, commit and rollback | R7 `signing.ts:132-169` | held |
| R every shape alone; unequal lists, no members, empty member, 1,000 and 1,001; two phrases of one form | R3 `rulings.ts:103-141`, R2 `:65-99` | held |
| R a `clear` that holds no term | R4 `rulings.ts:150,162-165` | held |
| R a ruling with no terms | R3 `:110`, R5 `:82` | held |
| R a term on a committed version, on a withdrawal, in a savepoint | R6 `signing.ts:96-128` | held |
| R the set in force at each step | R5 `:53-93` | held (one key at a time) |
| F each step by hand; i/ı/I/İ every pair; composed and decomposed with an invisible between; full-width; variation selector; apostrophes; Arabic and Hebrew; Devanagari and Thai; sigmas; Russian; Chinese; two kinds of digits; no letter; ş≠s | F1 `form.ts:7-34`, F3 `matching.ts:55-74` | held |
| F every code point: steps 1 and 4 remove exactly what they say | F2 `form.ts:36-51` | held (UNVERIFIED against PG 17.6's own tables, see 2.4) |
| S `word`/`start`/`anywhere` each met and missed by one letter | S3 `matching.ts:31-38` | **WEAK**: every `start` hit begins its text |
| S three words across a line end and a comma; across two texts | S3 `:33,39-40` | held |
| S `refuse` beside `ask`, one ruling and two; the higher number named | S4 `:44-53` | held |
| S `clear` over, beside, one of two, twice, overlapping a longer refusal, another ruling's | S5 `:78-109`, S6 `:111-118` | held |
| S `own`/`client` from both sides; withdrawn and replaced ask nothing; `ruling_at` after a ruling that does not reach; none; none reaching | S1 `:122-137` | held |
| S the wrong shapes | S2 `:139-143` | held |
| B three roads × each text: refused, nothing of a job or principal or entry or part; row, rulings, term, source, key, event without alert | B3 `intake.ts:52-68`, `brief.ts:37-69` | held |
| B the phrase nowhere else | B3 `:61-66`, B6 `allowance.ts:61-64` | held |
| B a doubt: asked, one alert; again: nothing new | B3, `brief.ts:13-15,77` | held |
| B he allows: born, `allowed`, his words on the desk | B6 `:33-59` | held |
| B he refuses; corrected message on the same deal is born | B8 `:99-108` | held |
| B one word, the digest, budget in place of assumption changed → asked anew | B7 `:80-88` | held |
| B ruling changed, another added, withdrawn; a row only where it differs; allowed then refused | B9 `:110-133` | held |
| B two rulings in one doubt | B6 | held |
| B each earlier refusal speaks first | B5 `intake.ts:86-118` | held |
| B a fault after each write | B15 `atomic.ts:108-151` | held |
| B a ruling written during the deal wait | B12 `:50-66` | held |
| B none in force; last withdrawn | B1 `intake.ts:33-44` | held |
| B a birth with no doubt has its row | B4 `:69-83` | held |
| (decision 7) the client's card is not judged | B10 `allowance.ts:136-154` | **RED for a right door** (2.1) |
| P invalid first screen: absent, second, twice, owner's seat, lanes, kinds, origin | P1 `parts.ts:58-90` | held |
| P every other part needs it (with and without a type row; at birth, later, after done; twice is once) | P2 `:92-112` | **WEAK** (2.3) |
| P named in `before` while ready and while waiting; a second screen | P2 `:103,116`, P3 `:133` | held |
| P nothing claimed before done; taken back, the rest waits again | P2 `:104-115` | held |
| P `done` without a report, another part's run, an earlier run; `failed` | P4 `:145-169` | held |
| P broken at its cap: blocked, one alert, nothing begins | P5 `:171-186` | held |

## 2. Defects, gravest first

**2.1 (b) B10 fails for a faithful door.** At `allowance.ts:143-144`, `accept(w, run, …)` offers a memory from the screening part's run. `memory_propose.sql:74-81` refuses unless `j.owner_id = acting and p.kind not in ('check','walk')`. The screening part is a `check` sitting in a seat that is not the owner's (SPEC §2.9), so the call raises `memory.not_the_owner` before the card is ever reached. `memory_propose` is not among the eight functions SPEC §1 changes, so a faithful build keeps that refusal and B10 goes red.
- **Repair:** first report `clear` on the screening run and end it `done`. Then take the master's part (`master(w, job)`, `answers.ts:92`) and `accept` on that run.

**2.2 (a) A `start` term only matched at the start of a text passes.**
- Every `start` hit in my half begins its text: `qun`, `qunx`, `q\u0301un` (`matching.ts:32-34`) and `qen`, `qenlu`, `pivqtox`, `pivq tox` (`:91-96`).
- The misses (`xqun`, `qum`, `xpivqtox`) need no `start` hit, and B, P and R4 use `word` terms only.
- So a door that tests `' '||phrase` only at position 0 of each form passes every case. A forbidden prefix in the middle of a brief would then pass the birth in silence.
- **Repair:** add `"zim qunx"` and `"vim\nqun"` → term 2 to S3, and `"zim qenlu"` → 3 and `"zim pivqtox"` → passed to S5.

**2.3 (a) The screening need added only when the caller names no needs passes.**
- P2 opens later parts with `needs` either null or containing the screen (`parts.ts:100,101,110,111`).
- At birth, `job_open.sql:280-283` hands `fn_part_open` either null or `[screen]`.
- So a `fn_part_open` that adds the screen only when `needs is null` passes. Any part opened with `needs:[another part]` would then start before the screening — exactly what SPEC §2.9 forbids ("no caller can forget it").
- **Repair:** in P2, open a part with `needs:[the work part at place 2]` and assert it has dependency rows on both that part and the screen.

**2.4 (b, risk, UNVERIFIED) F2 compares against tables from a different Unicode version.**
- The expected sets come from Perl's Unicode 15.0; the server's `pg_c_utf8` and `normalize` use 15.1 (SPEC §3).
- I confirmed the sets reproduce under 15.0, but no case has run on the bench. If one code point's Alphabetic or default-ignorable property differs, F2 goes red for a right door.
- **Repair:** generate the sets from the Unicode 15.1 data files, or confirm F2 on the bench before it is locked.

**2.5 (a, minor) `birth.no_rulings` raised too early passes.**
- B1 judges only valid messages that were never born. A door that raises `no_rulings` before the other refusals, or before the `again` replay, passes.
- That contradicts SPEC §2.7 "after every other refusal" and §7 (28: the message is asked again after `no_rulings`).
- **Repair:** in B1, after the last withdrawal, retry a message born earlier and expect `again`, and send one with `headline:null` and expect 22023.

The red cases that come from the contract's ambiguities are in §4 (B6's JSON spacing, R5's `ZILDOR`, S5's term numbers, `screened_by`).

## 3. Wrong doors of my own and which case catches them

| Wrong door | Caught by |
|---|---|
| In force chosen after filtering out withdrawals | R5 `signing.ts:90`; S1 `matching.ts:135` |
| Reach filtered before the version is chosen | S1 `:128` |
| `ruling_at` = highest among rulings that reach or are in force | S1 `:128,135` |
| Last-row look-up keyed on the message without the subject | B7 `allowance.ts:92` |
| Look-up keyed on the subject without the message | B7 `:81` (`source_key` "43"), B6 `:60` |
| Any earlier matching row instead of the last | B9 `:123` |
| Same rulings compared by key, or by count | B9 `:126` |
| Same rulings compared as a subset or superset | B9 `:121,123` |
| `clear` deletes its words and the text is judged again | S5 `:95` (`xi vat qaz xa`) |
| `clear` silences on any overlap | S5 `:93`; S6 `:117` |
| `clear` silences every place once one is covered | S5 `:92` (`zor nuf zor`), `:95` (`qazazaz`) |
| `clear` silences only `refuse` | S5 `:94` (`vntazrx`) |
| `clear` across rulings | S5 `:107-108` |
| `start` place not run to the end of the word | S5 `:94` (`qenlu`), `:96` (`pivqtox`) |
| Term = lowest of any effect, or first in text order | S4 `:50,52` |
| Rulings ordered by number or a linguistic collation | S4 `:50` |
| Lowercase by a Turkish locale, or a plain lowercase of `I` | F1 `form.ts:9`; F3 |
| Invisible characters removed after NFKC | F1 `:11`; F2 composed check |
| Every Mn removed, alphabetic ones too | F1 `:17`; F2 |
| Replay keyed on (key, version) alone | R5 `:74-77` |
| Withdrawal onto a withdrawal accepted | R5 `:88` |
| Lock per key, or `FOR UPDATE`, instead of his row `FOR NO KEY UPDATE` | R7 `:146-150` |
| Highest version read before the lock | R7 'other'/commit (409, not `moved_on`) |
| `clears_nothing` judged against all rulings' terms | R4 `rulings.ts:162` (`zex0` belongs to R3's `qeva`) |
| `clears_nothing` by raw substring | R4 `:162` (`xzorblat`) |
| Rulings read before the deal lock | B12 |
| His principal locked during a client birth | B13 |
| Budget and assumptions joined into one text | B16 `intake.ts:132-133` |
| Code step before the `again` replay, or before `no_screening` | B5 `:109,115` |
| `not_screened` accepting any run of the part that has a row | P4 `:161,164` |
| Screen may fail once it has reported | P4 `:165` |
| Screen required at place 1 | B16 `:130-133` |
| Screening need added after the `before`/circle checks | P2 `:116` |
| `start` only at the start of a text | **none** (2.2) |
| Need added only when `needs` is null | **none** (2.3) |
| `no_rulings` raised early | **none** (2.5) |

## 4. Where the contract is ambiguous or wrong

1. **The Hebrew range in step 4 is wrong.** U+0591–05C7 includes punctuation: maqaf U+05BE, paseq U+05C0, sof pasuq U+05C3 and U+05C6. Removing them glues two words into one, so a `word` term next to a Hebrew full stop or maqaf is missed. F2 locks the literal range in (1425–1479 whole). The range should be limited to the marks (Mn).
2. **"Terms … that stood" does not say whether silenced terms count.** S5 `:93` (`tor zor nuf` → 2) and `lar zor nuf` → 5 assume only unsilenced ones; a literal reader reports 1. Writing "unsilenced" in the contract settles it.
3. **Replay equality is raw text or form?** "The same words … and lists" is unclear. R5 `:75` (`ZILDOR`) requires raw text; a writer comparing forms answers the replay and goes red.
4. **Which row is "last" is not defined.** No column fixes the order: ids are random and `screened_at` can be `now()`.
5. **`screened_by` for a `brief` is not named.** The actor or the giver are both possible. The tests fix the actor (`brief.ts:52`, `intake.ts:79`).
6. **`fn_answers` → `rulings` spacing.** `to_json(text[])` gives `["brell","tiv"]`; `json_agg` gives `["brell", "tiv"]`. B6 `:53` fixes the first. "Made as the terms'" points that way but does not say it.
7. **"Two of one form" vs the I rule.** `qIz` and `qiz` have different forms but match each other. Is that a duplicate? Not decided, not tested.
8. **Replaying a withdrawal.** "A withdrawal onto a withdrawn version is `moved_on` too" can be read as overriding the replay answer. R5 `:63` (replay after v3) assumes it does not.
9. **The digest's missing assumptions.** "Where given … as the terms write theirs" leaves `[]` or `null` open; the vectors fix `[]`.

**Could not do:** no instance case was run (the bench is not mine), so every "held" above is from reading. B10 being red is from reading `memory_propose.sql:74-81`. F2's agreement with PostgreSQL 17.6's own Unicode tables is UNVERIFIED.

Scratch files are in `/tmp/p25-reader/` (`dig.py`, `van.pl`, `cmp.py` and their outputs).