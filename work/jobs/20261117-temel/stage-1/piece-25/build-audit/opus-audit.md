# Audit of piece 25, the halal screen: the code

**Result.** The piece does not close yet. Every decision of §2 stands in the files, but the owner's answer to an order does not always bind that order.
- His "no" is forgotten once the list falls silent (F1).
- A "no" given after the same order has already been born is answered `refused`, while the job goes on (F2).

Both are class A, with one root. Five findings are B and two are C. I found no road by which a worker, a machine or another account rules, none to unscreened work, no deadlock, and no fault in the matcher.

**How it was judged.**
- I had tools that find and read files, nothing else. No SQL ran and nothing was written.
- `git show` was not available, so I judged the working tree, not the commits.
- The matcher and the desk were worked on paper. What only a run can settle is marked UNVERIFIED, with its statements.

**The runs on hand.** `first-run.out` shows all 207 cases green. After your change, `second-run.out` shows 73 of them again, all green. The other 134, including the eight that read the files, are not shown on the final text.

## PART 1: ways to be wrong and still pass

Written from the contract before any SQL. After each stands the case that holds it.

1. A withdrawn version is dropped before the highest is chosen, so an older one rises. S1
2. Reach is filtered before the version. S1
3. Texts are joined and a phrase spans two. S3, B4
4. A place is one letter short or long. S5
5. A `start` place ends at the phrase, not at the word. S5
6. A `clear` silences another ruling's hit. S5
7. Two half covers add up. S6
8. A matcher that consumes letters misses an overlapping place. S5
9. `i` meets `ı`. F3 (the test)
10. A `clear` silences by the folded spelling alone. **No case (F7)**
11. The lowest number is named though silenced, or of the other effect. S4, S5
12. A ruling that only asks is named beside a refusal. S4
13. An allowance follows the key, not the version. B9
14. An allowance ignores message, client or company. B7
15. The last row is chosen by the clock. B9
16. The look-up runs outside the source's lock. B11
17. A refusal is raised and its row rolls back. B3
18. His no falls when the list changes. **No case (F1)**
19. His words are lost when the step later passes. **No case (F1)**
20. An empty `own` falls through. S2
21. An empty list passes. S2
22. `ruling_at` comes from another snapshot. Held by reading only: it is one statement.
23. The rulings are read in the statement that waited. B12, W7
24. A name is both variable and column. Held by reading only.
25. An error prints a phrase. R1, R3, B3
26. An event says which term. B3
27. An earlier run's report ends the part. P4
28. An empty run passes. P4
29. A worker's `failed` ends the job. P4
30. A part opened late lacks the need. P2
31. The need stands twice. P2
32. The sweep resumes another wait. A5
33. A ruling wait with no question resumes. A6
34. A wait ends with one question open. W5
35. An ended job's question takes an answer. A3
36. A second answer overwrites the first. A7, A9
37. A worker replaces or closes the `answer`. A12
38. The sheltered rows pass the floor. A15
39. His words break out of the JSON. **No case (F7)**; right by reading.
40. A term is added after signing. R6
41. The digest's bytes differ. B3, B4, B6
42. The index does not serve the look-up. **No case (F4)**
43. A text makes the step quadratic. **No case (F5)**
44. Numbers run against the order of commits. R7
45. `0021` looks before it locks. The migration test

F2 was not on this list. The code showed it.

## PART 2: the audit

### Does every decision of §2 stand in the files?

| Decision | Where | Result |
|---|---|---|
| 1 | `0021:16-45`, `fn_rulings_in_force.sql:8-12` | stands |
| 2 | `0021:47-92`, `:196-208` | stands |
| 3 | `ruling_write.sql:17-120` | stands; F6 |
| 4 | `fn_order_screened.sql:21-23` | stands |
| 5 | `fn_screen_form.sql:42-50`, `fn_screen.sql:44-96` | stands |
| 6 | `fn_screen.sql:15-109` | stands |
| 7 | `job_open.sql:239-246`, `:270-295`, `fn_order_screened.sql` | stands by its letter; F1, F3 |
| 8 | `0021:94-220` | stands; F4 |
| 9 | `job_open.sql:215-238`, `fn_part_open.sql:78-88` | stands |
| 10, 11 | `rulings_read.sql`, `screen_report.sql` | stand |
| 12 | `part_transition.sql:74-85` | stands |
| 13 | `screen_decide.sql:19-85` | stands; F2, F6 |
| 14 | `fn_answers.sql`, `0021:222-247`, the desk's doors | stands |
| 15 | `job_transition.sql:51-64`, `needs_sweep.sql:23-75` | stands |
| 16 to 19 | catalogue, `0021:3-14`, the rule names, the locks | stand |
| 20, 21 | method; nothing in the files to check | – |

### F1 · Class A · His "no" to an order is forgotten

- **Claim.** An order he refused is born, without a word to him, once the list falls silent on it.
- **Verdict.** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding.** `db/functions/fn_order_screened.sql:29` looks at earlier rows only where the step says `refused` or `asked`.
  1. Ruling `vren` asks on `quennit`. Ruling `vren-b` has no terms and still reaches.
  2. `job_open(M)` with the words "Quennit" answers `asked` and writes question Q1.
  3. `screen_decide(Q1, false, 'Not this')` answers `refused`, and so does `job_open(M)`.
  4. He narrows or withdraws `vren`.
  5. M is asked again, by 28 after `screen.answered` (§7) or by a redelivery. The step says `passed`, line 29 is skipped, and the job is born.

  **Impact:** work he refused in person begins. No alert is raised, and the screening seat is not told, because `fn_answers.sql:19` carries allowances only.
- **Evidence.**
  - The code follows decision 7's letter. That sentence narrows his yes after a change of rulings and never mentions his no.
  - §6's "a corrected list lets the same message in" is about a wrong refusal by the code.
  - The plan says "a ruling made for one subject applies to that subject" (`PLAN.md:558-560`).
  - B8 tries his no over an unchanged list. B9 changes the list only after a yes or a refusal by the code.
- **Correction required.**
  - Read the newest answered question of this message and subject, whatever the step says. Where it was a no and the step says `passed`, answer `refused` and write nothing.
  - Add one clause to decision 7. B9 and B14 stay green.
  - The same reading mends a smaller loss: after a yes with a condition in words, a silent list gives a job whose desk lacks the condition.
  - If you read decision 7 as lifting his no too, that is his to say, in one question.

```ts
// allowance.ts
const asks = await writeRuling(w.owner, "vren", [["quennit", "word", "ask"]]);
await writeRuling(w.owner, "vren-b");
const q = { ...mail(w), words: "Quennit" };
const id = await hit(w, q, "asked", [{ ruling_id: asks.id, term: 1 }]);
await answer(w, id, false, "Not this");
await writeRuling(w.owner, "vren", [], { base: 1, withdraws: true });
await retry(w, q, "refused");            // by reading, today: born
```

### F2 · Class A · An answer to an overtaken question changes nothing

- **Claim.** He can refuse an order at the door, be told `refused`, and that order's job goes on.
- **Verdict.** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding.** `db/functions/screen_decide.sql:38-45`, `:60-85`.
  1. Q1 is asked and not yet answered.
  2. He corrects `vren` so that it no longer asks.
  3. M is redelivered, the step says `passed`, and job J is born.
  4. Q1 still stands with its alert. `screen_decide(Q1, false, 'Not this')` finds no job on the question, writes `allowed = false`, and returns `refused`. J is untouched.

  **Twin:** if the new version still asks, step 3 writes Q2. His yes to Q1 returns `allowed`, but the next asking reads Q2 and answers `asked`.

  **Impact:** forbidden work goes on after he has said no, or his yes is lost, and the door tells him otherwise.
- **Evidence.** The door reads only the question's own row and the job named on it. Nothing closes or marks a question when a later row of the same message and subject is written.
- **Correction required.**
  - For a question without a job, take the message's own lock after the question's: the source's row, or his principal. Then look for a later row of that message and subject, or a birth of that message.
  - Where a job was born, his no should cancel it, as decision 13 does for a part's question.
  - Where a newer question stands, refuse with a rule of its own (say `screen.overtaken`), so he answers the one that counts.
  - The extra lock makes no deadlock: `job_open` touches a question's row only by a key share.

### F3 · Class B · A refused or asked order loses its run

- **Claim.** An order given from a run leaves an event that does not name the run.
- **Verdict.** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding.** `fn_order_screened` has no `run` argument, and its call at `:49-51` passes empty values. `job_open.sql:279` carries the run only at a birth. **Impact:** small, the cause of a refusal on the CEO's road cannot be followed.
- **Evidence.** Piece 21 says "every event a door writes, asked or unasked, carries the run it was given" (`piece-21/SPEC.md:130`). `fn_event` accepts a run without a job. The fixture expects `args.run` (`halal/fixtures/brief.ts:60`), but every order in these tests has none.
- **Correction required.** Add a `run` argument to `fn_order_screened` and hand it to the event. The row's `run_id` stays empty for a brief. One case.

### F4 · Class B · The look-up's index does not serve it

- **Claim.** Each refused or asked order reads every brief of its road.
- **Verdict.** STANDS by reading; the time is UNVERIFIED.
- **Finding.** `fn_order_screened.sql:32` says `source_id is not distinct from source`. PostgreSQL 17 cannot use that as an index condition, and `source_id` is the index's second column (`0021:159`). **Impact:** I expect tens of milliseconds at 200,000 rows, growing with the years. After F1's correction it would run at every birth.
- **Evidence.** `job_open.sql:118` asks the same thing in a form the index serves. Piece 24 measured 0.2 ms for it under both kinds of plan.
- **Correction required.** Use that spelling here. Then run this over 200,000 client briefs, in both spellings and under both kinds of plan:

```sql
explain (analyze, buffers) select s.id from os.screenings s
 where s.what = 'brief' and s.came_through = 'client' and s.source_id is not distinct from :source
   and s.source_key = :key and s.company_id = :company
   and s.client_id is not distinct from :client and s.digest = :digest
 order by s.number desc limit 1;
```

### F5 · Class B · A text can be made slow

- **Claim.** The step's time grows with the square of the text in one case.
- **Verdict.** UNVERIFIED; from the code and on paper.
- **Finding.**
  - `fn_screen.sql:71-72` runs `substr` over the whole text for every place of a `start` term. Each call measures the text from its beginning, about 0.5 to 1 ms at 200,000 characters. 50,000 places would take 25 to 60 seconds.
  - It happens only where the same ruling has a `clear` that may stand in that text.
  - 500 hits beside 500 clears read the text once each and may also take tens of seconds.
  - The order's words have no upper length.

  **Impact:** the mailbox's row is held meanwhile, and a message that always times out is never judged.
- **Evidence.** §3's 1,754 ms for 20 rulings of 1,000 terms comes from rough doors. No timing of the real ones is on hand.
- **Correction required.** Find the words' ends in one pass over the blanks. Hand 28 an upper length for the words. Then run:

```sql
-- one ruling: ('zor','start','ask'), ('zor nuf','word','clear'); n = 5000, 10000, 20000, 50000
explain (analyze, buffers) select * from os.fn_screen(array['zor nuf ' || repeat('zor ', n)], true);
-- one ruling: 500 asks 'zor0'..'zor499' and 500 clears 'zor0 nuf'..'zor499 nuf'
explain (analyze, buffers) select * from os.fn_screen(array[(select string_agg('zor'||i||' nuf',' ')
  from generate_series(0,499) i) || repeat(' vim', 48000)], true);
```

### F6 · Class B, small · His right is not asked again after the wait

- **Claim.** A ruling can be written by an account that is no longer his.
- **Verdict.** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding.** `ruling_write.sql:17` reads his right, `:94` waits for his row, and `:95` asks only whether the row still exists.
  1. Session A: `begin; update os.principals set sign_in = '<new account>' where is_ceo;`
  2. Session B, with the old token: `ruling_write('zex', 0, 'Vuli', 'all', false, null, null, null)` waits.
  3. A commits. B returns 1, and the ruling stands.

  `screen_decide.sql:19` has the same gap while it waits for its rows.

  **Impact:** one call already in flight. The same call a moment earlier would have stood anyway, and no door rebinds his account today.
- **Evidence.** `principals_fixed` does not hold `sign_in` (`0020:126-127`). No case rebinds the account.
- **Correction required.** After the last lock, in both doors, ask `os.fn_is_ceo()` and `os.fn_actor() = acting` in a new statement. In `ruling_write` it takes the place of the check at `:95`.

### F7 · Class B · Cases that are missing

A wrong door would pass today on each of these:
- his no, then the list narrowed or withdrawn; his yes with words, then a silent list (F1);
- an answer to an overtaken question, both forms (F2);
- an order with a run, refused and asked (F3);
- his sign-in rebound while each of his two doors waits (F6);
- a `clear` that differs from the text only in `i` and `ı`. With `zorit` refuse, `zorıt` ask and `zorıt nuf` clear, the text `zorit nuf` must be refused by term 1;
- his words holding a quotation mark, a backslash and a line's end, read back from the desk's JSON;
- `screen_decide` on a `refused` and on an `allowed` row. A3 tries only `passed` ones.

### Class C, named only

- `memory_decide.sql:18` and `:41` have F6's pattern.
- `0021` holds its lock and its look only to its own commit, while the doors are replaced in a later pass. An old `job_open` waiting there could still open a job with no screening part. Upgrades run with the services stopped (`piece-20/SPEC.md:632`), and nothing calls the door yet.

### The headings

**a. Whose word rules.** Only F6. I tried other accounts, forged claims, the services' logins, the owner through our doors, and a worker's report. A worker can only find nothing or ask, and cannot end a job.

**b. What passes unscreened.** Nothing at a birth, beyond F1. Every part comes through `fn_part_open`, which adds the need. The screening part is mandatory, so no delivery passes it, and a screening taken back holds the rest again. All seven kinds of text are judged.

**c. The matcher.** A matcher made from the contract alone agrees with the SQL on 124 inputs. r1 means refused by term 1, a2 asked by term 2.

List: 1 `zor` word refuse · 2 `qun` start ask · 3 `taz` anywhere ask · 4 `zor nuf` word clear · 5 `qunlu` start clear · 6 `ntazr` anywhere clear · 7 `tor zor` word refuse.

| Group | Inputs and results |
|---|---|
| Edges and blanks, 53 | **r1:** `zor`, `ZOR!`, `zor nufx`, `zor zor nuf`, `zor nuf zor`, `nuf zor`, `tor zor`, `zor qun`, `zor` after 200,000 letters, with an emoji, with an Arabic digit, in full-width, bold or circled letters, with a zero-width space, soft hyphen or enclosing mark inside, `zor’s`, `zorʼs`, and the lists [zor, nuf], [zor nuf, zor], ['', zor]. **r7:** `tor zor nuf`. **a2:** `qun`, `qunx`, `qunl`, `qunlu qun`, `zor nuf qun`. **a3:** `taz`, `xtazy`, `ntazrtaz`, `ntaz r`. **Pass:** `xzor`, `zorx`, `zo r`, `z-or`, `zor nuf` with a blank, comma, line's end, underscore, U+2028 or control character between, `zor nuf zor nuf`, `xqun`, `qunlu`, `qunluvex`, `vntazrx`, `zór`, `zor1`, `zor²`, `zorʻs`, `!!!`, [nuf, zor nuf] |
| The letters of i, 27 | all 16 pairs; six two-letter words; five texts against a `clear` spelled with `ı` |
| Scripts, 24 | Greek sigmas and accents, Cyrillic capitals, Arabic with and without marks, Hebrew points and maqaf, Devanagari virama, Thai tone mark, Chinese by `word` and `anywhere`, Hangul and Vietnamese composed and not, `ß`, `ﬁ` |
| Shapes, reach, keys, 12 | five wrong shapes; a list from index 0; none in force; other reach; withdrawn; replaced; a refuser beside an asker; keys in byte order |
| Overlap and cover, 8 | `xe xe` in `vim xe xe xe` with `vim xe xe` clear, r1; `vim zor zor` with `vim zor` clear, r1; `vim zor vim zor`, pass; `xtatat`, a1; `xi xa xo`, r1; `taz` pass and `tazx` a1 under a word clear; `zorblat` under a `zor` start clear, pass |

Limits §6 does not name, for the writer of the list:
- A capital with no composed sign loses its mark, while the small letter keeps it (`J̌` against `ǰ`).
- `ß` does not meet `SS`, and Greek capitals typed without accents do not meet an accented phrase.
- U+02BB counts as a letter.
- Javanese and Balinese viramas part a word.
- A `start` clear also silences a longer refusing word that begins the same way. S5's `pivqtox` fixes this as intended.

**d. Once, whole, for this subject alone.** The same message answers the same and writes nothing while answer and versions are unchanged. A changed version or word is judged anew. Two sessions leave one row, and a fault after each write leaves nothing (B11, B15). One yes reaches one message, company, client, digest and set of versions. The exceptions are F1 and F2.

**e. Locks.** No pair of doors forms a circle:

| Door | Order |
|---|---|
| `ruling_write` | his principal |
| `screen_decide` | question, job |
| `rulings_read`, `screen_report` | job, run |
| `job_open` | source or his principal, deal, new rows |
| `needs_sweep` | jobs, skipping locked ones |
| `memory_decide` | proposal, company or client |

Every reading that decides comes in a new statement after the wait, but for F6.

**f. The waits.** A ruling wait begins with an open question and ends only when every question is allowed. Two open questions on one job cannot arise. The other four waits are as they were. What can stand still (a blocked screening, a need still lacking) is in §7.

**g. The desk.** I worked six desks at 20,000 and 24,000, and all agree.
- The fullest desk costs 18,797 without bodies, leaving 603 characters of the spec at 20,000 and 4,603 at 24,000.
- Older notes, plain notes and inputs never push out a sheltered row.
- With a spec, an answer and a card of 8,000 each, the card's body is held back at both budgets, as decision 14 says.
- The notices cost at most 560 of the 600. His words are escaped by `json_build_object`.

**h. What is said.** No column, event, alert or error of ours holds a phrase or a sign of terms. Every check that could print a row is asked first by the door.

**i. What no test sees.** The checks are never unknown. F4 and F5 are the costs. The comment on `needs_sweep` (`:84`) does not say that it also resumes a job whose questions he has allowed. Birth, claim and sweep among 20,000 open and 200,000 ended jobs are UNVERIFIED: run piece 24's scale script again; its figures were 5.5, 24 and 0.7 ms.

**j. What comes later**, beyond §7:
- **27:** `screenings_run_key` (`0021:120`) allows a run one row of any kind, so two contents from one run collide. A partial unique index for `part` costs nothing now. `screening_rulings_term_check` must be said again too.
- **27, 28:** `screen_decide.sql:73-82` cancels whatever job a question names. His no to a later message or to one delivery would end the whole job. Only functions change.
- **Stage 2:** his word against a refusal needs one new column and one line of the shape check, with no rewrite of the table.
- **The subscription:** a monthly birth can name the first question in `follows`, where no unique key stands in the way.
- **A trading office:** every term's form is made again at each call, 108 ms for a short text at 20,000 terms by §3.
- **26, 29, 30, 31, 33, 35, 38, 40:** nothing more.

**k. The tests.** F7. Otherwise each sentence of §5 has a case, and I found none that turns red for a right door.

## PART 3

**What the brief needs that the piece does not meet**
1. His answer does not always bind the order it was given for (F1, F2).
2. A refused or asked order does not name its run (F3).
3. His right is not asked again after a wait (F6).
4. The cost is not shown: an index that does not serve, a text that can be made slow, no upper length, no timing of the real doors (F4, F5).
5. The cases of F7.
6. One run of all 207 cases over the final text.
7. The measurement over your briefs (§3), still owed before any live job.
8. Until 28 tells the giver and 35 shows the list, a refusal is seen by nobody. No real client's message should reach `job_open` before then.

**What I would change first**
1. Make his answer bind its order, before and after the list changes, and pass the run through in the same edit (F1, F2, F3).
2. Give the look-up the spelling its index serves, make the `start` place linear, then time the real doors (F4, F5).
3. Ask his right again after the last lock in both of his doors (F6).
