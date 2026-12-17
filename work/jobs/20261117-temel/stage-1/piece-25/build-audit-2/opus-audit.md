# Blind audit of piece 25, the halal screen: the code

## Result

Every decision of §2 stands in the files, except one sentence of decision 6 (Finding 1). I found no road by which a worker, a machine or another account makes or widens a ruling. I also found no road from a birth to unscreened work, none to two open jobs on one deal, and no deadlock. Five findings stand:

| | Finding | Class | Verdict |
|---|---|---|---|
| 1 | On one shape of text, the cost of the form grows with the square of the text, in a loop nothing can stop | A, if its statement confirms it | UNVERIFIED |
| 2 | In a script without blanks, a true quotation is answered "not in the order" | B | STANDS AFTER ATTEMPTED REFUTATION |
| 3 | The letter I lets a refusal rest on a sentence that does not hold his term | B | STANDS AFTER ATTEMPTED REFUTATION |
| 4 | Three conditions of `screen_report` that no case holds | B | STANDS AFTER ATTEMPTED REFUTATION |
| 5 | §7 does not say how stage 2 sets a refused order going again | B, words only | STANDS AFTER ATTEMPTED REFUTATION |

**What this rests on**
- I only read; I had no database, shell or git. I judged the working tree and cannot confirm that it equals 438aab48.
- `sentence-first-run.out` shows 253 of 253 passed. Its header names revision 855c9fed with the changed files listed as uncommitted. No later run lies beside it.
- I worked the matcher of section h by hand.
- I wrote nothing and opened no forbidden report.
- The core asks a first reply to open with the position of the work. This brief fixes the reply's form and language, so I followed the brief.

## Part 1: ways to be wrong and still pass

I wrote these from the contract before opening the SQL. What the files then showed follows each one.

1. The allowed question is looked for only in the latest run. Closed: `screen_report.sql:148-154` asks all of the job's.
2. "No other part ever ran" is read from a part's status or attempts. Closed in code (`:162-164`), but no case would notice (Finding 4).
3. The next turn is a count, not the highest plus one. Closed: `job_open.sql:168, 182`.
4. An earlier birth without a screening drops out of a join and the deal looks free. Closed: `:183-191`.
5. The deal's history is judged on the snapshot from before the wait. Closed: lock at `:156`, reading at `:160`.
6. `cancelled` alone gives the deal back. Closed: `:183-191`.
7. The replay compares with `=`, so empty values never match. Closed: `screen_report.sql:74-76`.
8. The replay looks for the named ruling among today's rulings in force. Closed: `:71-72`, by id.
9. The replay is asked after the question whether the run may act. Closed: `:66-80` comes before `:82`.
10. His right is asked again on the old snapshot. Closed: `screen_decide.sql:49`, `ruling_write.sql:73`.
11. The key's share does not wait for a sign-in being taken away. Closed: `sign_in` is a full unique column (`0008-principals.sql:15`).
12. A text is left out, or the latest edition is read. Closed: `fn_order_texts.sql:14, 19, 24-39`.
13. Budget or assumptions change on their way through JSON. Closed: `:28-39`.
14. The capital I rule is in the matcher but not in the quotation's search. Closed: `screen_report.sql:127-135`; half of it has no case (Finding 4).
15. "Blanks and all" is asked of scripts that have no blanks. **Stands: Finding 2.**
16. A quotation is found across two joined texts. Closed: `:130-137`.
17. The cost is linear on the one text tried and quadratic on another. **Stands: Finding 1.**
18. The event counts the marks and forgets the named ruling. Closed: `:173-184`.
19. The 8,000 characters are counted in bytes, or before escaping. Closed: `fn_answers.sql:31-33`.
20. The sweep resumes with a question open, or asks only before the lock. Closed: `needs_sweep.sql:27-31, 52-56`.
21. An earlier run's report ends the part. Closed: `part_transition.sql:79-82`.
22. The screening need is added twice and breaks a key. Closed: `fn_part_open.sql:85`.
23. A door's test is looser than a check, whose detail then prints a phrase. Closed: `ruling_write.sql:33-57`.
24. A new door of doors stays open to everyone. Closed: each file revokes it.
25. His order on a client's deal is judged as the company's own work. Closed: `own` follows the client (`0016:15`).
26. `rulings_moved` misses a withdrawal. Closed: `fn_screen.sql:31` takes the highest number of all.
27. An optional screening row lets a job be delivered without it. Closed: `0016:79`, `0020:252`.
28. One code point is wrong in the form's lists. Closed by the case that walks every code point.

## Part 2: the audit

### Does every decision stand in the files?

| Decision | Where |
|---|---|
| 1 | `0021:15-46`; `fn_rulings_in_force.sql:8-12` |
| 2 | `0021:48-91, 168-180` |
| 3 | `ruling_write.sql:17-99`, in the contract's order |
| 4 | `job_open.sql:254-259`, before the first insert at `:267` |
| 5 | `fn_screen_form.sql:38-52` |
| 6 | `fn_screen.sql:18-65`; its sentence on cost does not hold (Finding 1) |
| 7 | `job_open.sql:108-206`; `fn_order_texts.sql:13-39`; `0020:180, 196-198` |
| 8 | `0021:95-192` |
| 9 | `job_open.sql:230-253`; `fn_part_open.sql:25-26, 80-122`; `order_read.sql:12-42` |
| 10 | `rulings_read.sql:15-60` |
| 11 | `screen_report.sql:32-193`, with one condition more at `:162` (Finding 3) |
| 12 | `part_transition.sql:74-85` |
| 13 | `screen_decide.sql:19-89` |
| 14 | `fn_answers.sql:13-37`; `0021:195-219`; `fn_desk_write.sql:30-31`; `desk_read.sql:76, 139, 172, 185-187`; `desk_headlines.sql:68, 141` |
| 15 | `job_transition.sql:51-63`; `needs_sweep.sql:23-65` |
| 16 | `event_types.json:20-23`; `screen_report.sql:184-189`; `screen_decide.sql:69-77`; `ruling_write.sql:97-98` |
| 17 | `0021:4-13` |
| 18 | Every name is raised, and none prints a value |
| 19 | `screen_decide.sql:38-44`; `ruling_write.sql:68`; `screen_report.sql:64`; `job_open.sql:93, 156` |
| 20 | Nothing of the server's text search stands in `db/` |
| 21 | It speaks of the process, not of a file |

### Finding 1 · class A, if its statement confirms it

**Claim.** The cost of the form grows with the square of the text.

**Verdict.** UNVERIFIED. It stands on reading; the statements below settle it.

**Finding.** `fn_screen_form.sql:42` hands the giver's whole text to `normalize(…, 'NFKC')`. To order the marks on a letter, the server swaps neighbours and steps back one place at a time. With n marks of a high class followed by n of a lower one, that takes about 2n² steps.

1. An authorised client with a signed deal sends a letter followed by 100,000 times U+0301 and 100,000 times U+0323, about 400 kB. `job_open` never makes the form, so the order is `born`.
2. The screening part is claimed and `order_read` answers.
3. `rulings_read` enters `normalize` and stays there, holding the job's and the run's rows. I estimate minutes at this size and hours at a million characters.
4. `run_renew` waits. `engine_sweep`, `run_claim` and `needs_sweep` skip the job. As I know the source, the loop never checks for a cancel or a terminate.
5. When it ends, the run has been given up and the part is claimed again, up to its cap. `screen_report` makes the form once more, and twice for a `refuse` (`:106, 131`).

Each such message leaves a job standing for hours and a server process that cannot be stopped. No honest text has this shape. `job_open` is granted to nobody until piece 28, so nothing outside reaches it today.

**Evidence.**
- `fn_desk_write.sql:81`: "The giver's words have no ceiling."
- Decision 6 and `the-chain.md:320-325` promise that the cost never grows with the square of the text.
- The only cost case repeats `ziv ` (`cost.ts:14-15`).
- `statement_timeout` is set for `authenticated` alone (`0009:27`).
- The loop is in PostgreSQL's `unicode_norm.c`, which I know but could not open here.

Run this as `os_owner` on a disposable instance:

```sql
\timing on
-- Each doubling takes four times as long if the claim stands. Every answer is 3.
select length(os.fn_screen_form('a' || repeat(U&'\0301',  5000) || repeat(U&'\0323',  5000)));
select length(os.fn_screen_form('a' || repeat(U&'\0301', 10000) || repeat(U&'\0323', 10000)));
select length(os.fn_screen_form('a' || repeat(U&'\0301', 20000) || repeat(U&'\0323', 20000)));
-- Control, the marks in rising order: fast.
select length(os.fn_screen_form('a' || repeat(U&'\0323', 20000) || repeat(U&'\0301', 20000)));
-- Does a limit stop it? If the error comes only after the full time, nothing can.
set statement_timeout = '2s';
select length(os.fn_screen_form('a' || repeat(U&'\0301', 20000) || repeat(U&'\0323', 20000)));
```

If the time grows in step with the text, the finding falls and nothing is asked.

**Correction required.**
- Between steps 1 and 2 of the form, cut every run of characters whose canonical combining class is not 0 after its thirtieth. Thirty is Unicode's own bound for safe streams.
- This needs a list of its own. The `marks` list leaves out, for example, U+2DE0 and U+0E38.
- Add one sentence to decision 5, a walk over every code point for the new list, and this text to S9.
- Piece 28's longest message bounds the fault but does not cure it: 200,000 characters would still take minutes.

### Finding 2 · class B

**Claim.** A true quotation is refused in scripts that write no blanks, such as Chinese, Japanese, Thai, Lao, Khmer and Burmese.

**Verdict.** STANDS AFTER ATTEMPTED REFUTATION. The code does what decision 11 says; the contract did not see this.

**Finding.**
1. His ruling says `refuses`; its term is `佐布拉特`, `anywhere`.
2. The order is `请为我们设计一张佐布拉特海报，谢谢`.
3. The worker quotes `设计一张佐布拉特海报`, word for word.
4. `screen_report.sql:125-135` searches with a blank on both sides. The order has none before `设`, so the answer is `screen.not_in_order`.
5. The door then says "quote whole words", which the worker did. After a second refusal it reports a doubt (§7, 38).

Nobody is wrongly refused, but plain cases in these markets come to him as questions. §6 does not say so. For the same reason a term of the kind `word` never meets inside such a sentence.

**Evidence.** Cases W18 to W20 quote Latin words only (`witnesses.ts:164-192`). To confirm:

```sql
select strpos(os.fn_screen_form('请为我们设计一张佐布拉特海报，谢谢'),
              os.fn_screen_form('设计一张佐布拉特海报'));          -- expected 0
select strpos(os.fn_screen_form('请为我们设计一张佐布拉特海报，谢谢'),
              os.fn_screen_form('请为我们设计一张佐布拉特海报'));    -- expected 1
```

**Correction required.** Keep the rule and say it as it is. No third list of letters is needed.
- The door's words become: quote from one blank or sign to the next, out of one text.
- §6 and the rows for 38 and E1 say the same, and that a term in such a script must be `anywhere`.
- W19 gains the two quotations above.

### Finding 3 · class B

**Claim.** An order can be refused although the sentence quoted does not hold his term.

**Verdict.** STANDS AFTER ATTEMPTED REFUTATION.

**Finding.** By decision 5 a capital I meets both `i` and `ı`, which never meet each other.

1. His ruling says `refuses`; its term is `zorıt`, `word`.
2. The order is "Bizde zorıt yok. Bize zorit afişi yapın." It holds two different words, and the second sentence is honest.
3. The worker reports `refuse` and quotes "BIZE ZORIT AFIŞI YAPIN".
4. The quotation stands in the order, because its I meets the order's `i` (`screen_report.sql:127-135`).
5. The term stands in the quotation, because its `ı` meets the quotation's I (`:103`).
6. The ruling marks the order through the other sentence (`:162`).
7. The answer is `refused`. The job ends without an alert.

It needs a worker that rewrites the quotation in capitals and misreads the sentence, so it is narrow. It is also the one way left for the two witnesses to speak of two words.

**Evidence.** The comment at `:159-160` sees the gap. The condition below it closes it only where the term stands nowhere in the order. That condition is not in decision 11. For the order "Bize zorit afişi yapın." quoted as "ZORIT", decision 11 read literally says `refused`, while decision 8's shape check forbids that row. The code asks him, which is right.

**Correction required.** Take the matched stretch out of the order's own form, as in `substring(form from letters)`, and judge the term over that stretch instead of the quotation. Keep `:162` as a guard, and say so in decision 11. Add both orders as cases; each must answer `asked`.

### Finding 4 · class B

**Claim.** Some conditions of the door can be broken with all 253 cases green.

**Verdict.** STANDS AFTER ATTEMPTED REFUTATION.

**Finding.**
- **"No other part ever had a run."** W17 and B19 end the other run `broken`, which also raises `attempts` (`fn_run_over.sql:96-98`). A door that asked `attempts > 0` instead of `os.runs` would stay green. It would then refuse an order on which work was finished and taken back, since that sets `attempts` to 0 (`part_transition.sql:144-145`).
- **A capital I in the order under a small letter in the quotation** (`screen_report.sql:128-129`). W18 tries only the reverse. A door without this would reject a true quotation of an order typed in capitals.
- **The condition at `:162`.** Without it the worker would get a bare `23514` from `screening_rulings_shape_check`.

**Evidence.** `witnesses.ts:154-161, 164-176`; `turns.ts:125-136`.

**Correction required.** Three cases:
- The other part ends `done` and both parts are taken back. A `refuse` is then `asked`, and after his no the deal stays taken.
- The order "ZIV QUENNIT" quoted as "ziv quennit" is `refused`.
- The two orders of Finding 3.

### Finding 5 · class B, words only

**Claim.** "One row for that very refusal" (§7, stage 2) cannot set a refused order going again.

**Verdict.** STANDS AFTER ATTEMPTED REFUTATION.

**Finding.**
- `cancelled` has no way out (`job_transition.sql:41-48`).
- The same message always answers `again` (`job_open.sql:108-151`), and `job_births_source_key` allows one birth a message (`0020:213`).
- A new order of his on the deal is read afresh, because an allowance belongs to a question of its own job.

**Evidence.** §7's stage 2 row does not say which of these gives way.

**Correction required.** Say in §7 that the standing job goes on. `job_transition` gains one move, `cancelled` to `working`, for that door alone. The screening part then goes to `done` on its `refused` report, which `part_transition.sql:79-82` already accepts. No key changes that way; a second birth for the same message would need the source key changed.

### Claims tried that fell

The verdict on every row is REFUTED.

| | Claim tried | Why it falls |
|---|---|---|
| a | Refused without his `refuses`, on an older reading, or with no term in the quotation | `screen_report.sql:161, 112, 101-104` |
| a | Refused after any yes of his, or after another part ran | `:148-154, 162-164`; the claim also holds the job's row (`run_claim.sql:72`) |
| a | A quotation from two texts, half a word, or signs alone | `:125-141` |
| a | A worker ends a job by another door | Only `screen_report.sql:190` and `screen_decide.sql:86` cancel; a screening cannot fail (`part_transition.sql:75-77`) |
| a | A `refuse` that lacks a witness is lost | It becomes `asked` with its alert (`:158, 185-187`); what is raised instead writes nothing and the run can speak again |
| a | An order steers its reader past the marks | The code makes them; a marked order found clear needs its reason (`:118-120`). An unmarked one is §6's limit |
| b | Someone else writes, changes or drops a ruling, term or answer | One writer each, asking for the CEO; all five tables kept, guards always on (`0021:168-192`) |
| b | His sign-in is taken away at a wait | Asked again after the last lock, in a new statement |
| b | A run writes an `answer` on the desk | `fn_desk_write.sql:30-31` |
| c | Another part is claimed or done first | Every part gets the need (`fn_part_open.sql:80-88`); it is asked at `ready` and twice at the claim |
| c | The screening ends by silence or on an old report | `part_transition.sql:79-84` |
| c | A later edition, the card or an instruction is read as the order | `fn_order_texts.sql:14, 19` |
| d | A history frees or keeps the deal wrongly | Free only if every earlier job was cancelled with a refusal or his no, and no other part ran (`job_open.sql:181-206`) |
| d | Two births, or a birth beside a refusal or his no, go wrong | The second birth waits, then reads anew. An uncommitted refusal leaves the deal taken (decision 19) |
| e | A repeated report or message writes twice or is refused | Both are answered before anything else is asked |
| e | A fault leaves half a write | One transaction each; only a failed look is caught after a write (`fn_look.sql:23-32`) |
| f | Two doors deadlock | One order of locks throughout. His principal's key share conflicts only with a change of `sign_in`, whose holder waits for none of ours |
| f | A name clashes, or a join answers two rows | Names that could clash are qualified; one named ruling a screening (`0021:147`), one first edition a kind |
| g | Two open questions on one job | The job works again only when every question is allowed (`job_transition.sql:57-63`) |
| g | His answer fails with a run open, a tool lacking or the job ended | `screen_decide.sql:63-76`; `needs_sweep.sql:27-65` |
| g | A job can never move again | Only Finding 1's; the rest §7 gives to 33 |
| i | A phrase appears in an event, alert, answer or error | Ids, counts and one boolean; error texts are fixed |
| i | A constraint's detail prints a phrase | The door refuses each such shape first (`ruling_write.sql:33-57`) |
| j | A check is unknown over an empty column, a comment is untrue, or something is left over | None found, read one by one |

### h. The marks

My matcher makes the form by decision 5's five steps. It then lays each phrase at every place, where two letters meet if they are equal or if one is I and the other `i` or `ı`. Worked by hand over these inputs, it agrees with `fn_screen` every time.

- **Edges.**
  - `zor` (`word`) meets "zor", "x,zor!" and 200,000 z followed by " zor". It misses "xzor", "zorx" and "zo r".
  - `qun` (`start`) meets "qunx" and misses "xqun" and "qu".
  - `taz` (`anywhere`) meets "xtazy" and misses "ta z".
- **Phrases.**
  - `ziv torva` meets across a line's end, comma, full stop, no-break blank, underscore, hyphen, emoji and U+0001. It misses "zivtorva" and two separate texts.
  - `ziv tor` (`start`) and `iv tor` (`anywhere`) meet "ziv torva".
- **Overlaps and lists.**
  - `ziv ziv` meets "ziv ziv ziv"; `xe xi` and `xi xo` both meet "xe xi xo".
  - The lowest term number is kept over several texts. Lists that begin at 0 or −2 are judged whole.
- **Nothing left, operators.**
  - "" and "!!!" mark nothing.
  - `z+r` meets "z-r"; `z.v` misses "zxv"; `zorblat` misses "zor", line end, "blat".
- **Letter I.**
  - `ziv` and `zıv` both meet "ZIV" and full-width "ＺＩＶ". Only `ziv` meets "ZİV", and neither meets the other.
  - The phrase `ZIV` meets all three. I and i with U+0307 meet `i`. "Ⅳ" meets `iv`.
- **Marks and invisible signs.**
  - `qşz` meets s with U+0327, also with a joiner between them, and misses "qsz".
  - A soft hyphen, U+200B, a variation selector or a tag character inside a word does not hide it.
  - Three kinds of apostrophe part a suffix. J with a caron meets `ǰ`.
- **Scripts.**
  - Greek sigmas and Cyrillic, Georgian and circled capitals meet. A Cyrillic о in "zоr" misses.
  - Arabic vowel marks and tatweel, Hebrew points, a Devanagari virama, half-width kana and Hangul jamo meet. A maqaf parts words.
  - Thai words that differ only in a tone mark meet each other.
  - `星林` (`anywhere`) meets "大星林区"; as `word` it misses, and it misses across "，".
- **Signs.**
  - "m²" meets `m2`, "ﬁ" meets `fi`, the Kelvin sign meets `k`, "ẞ" meets `ß`, and "24/7" meets "24–7".
  - "SS" misses `ß`, and Arabic-Indic digits mark nothing.
  - "zor®" meets `zor`; "Zor™" meets it only as `start`.

The cost is linear on every shape I tried except Finding 1's.

### k. What comes later

Beyond §7, no key, column or signature must change for pieces 26, 28 to 31, 33, 35 and 38 to 40. Stage 2 is Finding 5.

- **Subscriptions:** the key `(deal_id, turn)` already admits many jobs on one deal; only `job_open`'s body decides.
- **Piece 27:** its list of what is said again leaves out four things, all function bodies:
  - decision 11's "no question allowed";
  - decision 11's "no other part ever ran", since at a delivery another part has always run and every refusal would become a question;
  - `screen.other_part`;
  - `part.not_screened`.

  `screen_report` will also need an argument that names the subject.

### l. The tests

I compared §5's cases with the tests one by one. Every sentence has a case, except what Findings 1, 2 and 4 name. I found no case that would turn red for a right door.

## Part 3

**What the brief needs that the piece does not meet**

1. No job may stand for ever, and the cost must never grow with the square of the text (Finding 1, subject to its run).
2. Every market is to be served. In scripts without blanks a plain case is hard to refuse by its sentence, and nothing says so (Finding 2).
3. The two witnesses must speak of the same words. They do, except in one spelling (Finding 3).
4. The tests must hold every condition of a refusal. Three are not held (Finding 4).
5. What comes later must sit on this at once. Stage 2's row leaves open what gives way (Finding 5).

**The three things I would change first**

1. Run Finding 1's statements. If they confirm it, bound the runs of marks before `normalize` and add the slow text to S9.
2. In `screen_report`, judge the term over the order's own letters where the quotation stands, and make the door's words say how to quote in a script without blanks (Findings 2 and 3).
3. Add the cases of Finding 4 and the sentence on stage 2 in §7.
