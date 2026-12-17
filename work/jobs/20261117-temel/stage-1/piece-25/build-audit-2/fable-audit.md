# Blind audit: the halal screen, commit 438aab48

**Verdict: no A. Two B, both missing cases and not wrong code. Four C.** Every decision of §2 stands in the files. I found no road by which a worker alone refuses, a machine ends a job without both witnesses, or a job reaches work unread.

**What this rests on**
- I had only file reading: no database, no git, no way to run a script. I read the working tree, so that it equals commit 438aab48 is **UNVERIFIED**.
- `sentence-first-run.out` (253 of 253) names revision 855c9fed with the db changes still uncommitted. It is not proof of the committed bytes. To settle it, run `git diff 438aab48 -- db` (must be empty), then the halal tests at that commit.
- Every trace below is by hand.
- I opened no `*-report.md` and no `ASTRA-contract*.md`.

## Part 1: ways it could be wrong and still pass (written before the SQL)

| # | Suspected fault | Found |
|---|---|---|
| 1 | The term is looked for in the order, not in the quotation | No |
| 2 | Another ruling's term in the quotation counts | No |
| 3 | A term of an older version counts | No |
| 4 | Only a yes under the same ruling protects the job | No, any yes does |
| 5 | Only open runs of other parts are counted | No, all runs |
| 6 | An earlier run of the screening part itself counts as work | Code right, **no case (F1)** |
| 7 | The quotation meets the order by one reading of `I`, the term by another | Code right, **no case (F2)** |
| 8 | The quotation is matched without word edges | No |
| 9 | A replay compares a marked ruling, not the named one | No |
| 10 | A replay fails once the job or run has ended | No |
| 11 | `own` is taken from the giver, not from the client | No |
| 12 | Only the deal's latest job is judged for the next turn | No |
| 13 | The deal's history is read before the deal's lock | No |
| 14 | The next turn is a count and not the highest plus one | No |
| 15 | `birth.no_rulings` speaks before a replay | No |
| 16 | An older version rises after a withdrawal | No |
| 17 | The number, rulings and terms come from different snapshots | No |
| 18 | His right is asked in the statement that waits | No |
| 19 | The principal is first waited for at the answer's key | No |
| 20 | The sweep looks only at the newest question | No |
| 21 | `done` accepts an earlier run's report | No |
| 22 | A CHECK answers unknown and passes | No |
| 23 | A phrase is printed by a constraint's detail | No |
| 24 | A later edition of the brief is judged | No |

## Part 2: findings

### F1. No case refuses after an earlier run of the screening part itself
- **Claim:** "No other part ever ran" is the contract's line, and no test tells it apart from "no other run ever was".
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. **Class B** (a test; the code is right).
- **Finding:** The code compares parts in `screen_report.sql:163` and `job_open.sql:189`. Suppose someone later writes `x.id <> screen_report.run`, or `x.id <> sc.run_id`:
  1. The reader's first run ends `broken`.
  2. The second run reads a plain case and says `refuse`.
  3. The first wrong form asks him instead of refusing. The second leaves the client's deal taken for ever.
- **Evidence:** Every case that reaches `refused` has exactly one run on the job: W12, W18 to W24, W27, B17, B20, B22, B23. W17 and B19 have an earlier run, but of another part too.
- **Correction required:** One case: `seated` with "Quennit", `run_end(run,'broken')`, take the part again, refuse, expect `refused`. Then the corrected message must be `born` with `turn` 2.

### F2. A condition of the refusal has no case, and the contract does not name it
- **Claim:** `reading.named_id = any(reading.rulings)` (`screen_report.sql:162`) can be deleted with every test green.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. **Class B** (a test and one sentence; the code is right).
- **Finding:**
  1. The term is `zilva`, the order says `Zılva`, the worker quotes `ZILVA`.
  2. The quotation stands in the order, because capital `I` meets `ı`.
  3. The term stands in the quotation, because capital `I` meets `i`.
  4. The term does not stand in the order, because `i` and `ı` are two letters.
  5. Today the answer is `asked`, which is right.
  6. Without line 162 the row breaks `screening_rulings_shape_check` (`0021:144`). The report is then an error, and the `refuse` is lost instead of asked.
- **Evidence:** No case of `witnesses.ts`, `reports.ts` or `turns.ts` holds `ı` or `İ`. W15 does not reach the line, because its ruling has no terms. §2.11 says `refused` where "all of this holds" and does not list this condition.
- **Correction required:** That one case, expecting `asked` with the link `named true, term null`. Add to §2.11: "and the ruling is marked in the order".

### F3. §7 tells piece 38 to end a run in a way no door allows
- **Claim:** "After `screen.no_rulings` the run ends as an outage and never `broken`" cannot be done today.
- **Verdict:** STANDS. **Class C**.
- **Finding:** `run_end.sql:14` takes `done`, `failed` and `broken` only. `outage` is written by `engine_sweep.sql:79` alone, for a run of an earlier engine life. If his last reaching ruling is withdrawn after a birth, the seat can only end `broken` or fall silent. Both count, and at the cap the part is blocked with an alert. Nothing unread gets through.
- **Correction required:** §7's row for 38 says that `os.run_end` must be changed to take it, and what keeps a part that is ready again at once from being claimed in a circle.

### F4. His word against a refusal costs more than §7 says
- **Claim:** Stage 2 meets three closed doors, and §7 names none of them.
- **Verdict:** STANDS. **Class C**.
- **Finding:**
  - A `cancelled` job has no move (`job_transition.sql:41-48`).
  - The same message can bear no second job (`job_births_source_key`, `0020:213`; `job_open.sql:118-151` answers `again`).
  - A new job is read again and can be refused again, because an earlier yes is looked for on that job alone (`screen_report.sql:148-154`).
- **Correction required:** §7's stage 2 row names the source key and that `screen_report` must ask for his word. Nothing changes now.

### F5. A second reader is not told of his yes
- **Claim:** He can be asked the same thing twice in other words.
- **Verdict:** STANDS. **Class C**, the contract's own choice.
- **Finding:**
  1. Run 1 asks and then ends `broken`.
  2. He allows.
  3. Run 2 gets the order and the rulings, and by decision 9 no earlier answer.
  4. `screen.answered_already` compares a doubt's line letter for letter (`screen_report.sql:150`). A model seldom repeats a line exactly, so he is asked again.
- **Correction required:** One sentence in §6, or in 38's row: the service tells a repeated reading what he has allowed.

### F6. His own no beside a corrected birth is not raced
- **Verdict:** STANDS. **Class C**.
- **Finding:** B22 and B23 race the worker's refusal only. The code reads both ends in one statement after the deal's lock (`job_open.sql:160-194`), so I expect the same result.
- **Correction required:** None needed now.

## What was attacked and held (REFUTED)

**a. The two witnesses**
- `refused` is written at one place (`screen_report.sql:161-166`), under the job's lock, with all of the contract's conditions.
- A `refuse` that lacks his `refuses`, the term in the quotation, or an untouched job becomes `asked`, with its line and quotation.
- What raises instead is what the contract names: `not_in_order`, `rulings_moved`, `no_such_ruling`, `answered_already`.
- An order that steers its reader to `clear` over a mark still needs a line, and the mark is kept. Over an unmarked order nothing stops it, as §6 says.

**b. Whose word rules**
- Rulings, terms and answers each have one writer.
- Both doors ask his right in a new statement after the last wait.

**c. What passes unread**
- Parts are opened by `fn_part_open` alone, and it adds the need every time. A `before` that names the screening part is refused.
- `done` needs the latest run's own report. Delivery needs every mandatory part done.
- The worker's texts and the marks' texts come from the same function, and from the first editions only.

**d. The deal**

| History of the deal's jobs | Next birth |
|---|---|
| All ended by the screen, no other part ran | `born`, next turn |
| One open, done, failed or cancelled otherwise | `birth.deal_has_a_job` |
| Refusal or his no not yet committed | `birth.deal_has_a_job` |
| His no after another part ran | `birth.deal_has_a_job`, for good, as the contract says |
| Two births at once | One wins; the other reads it after the deal's lock |

**e. Once and whole**
- The replay of a report is judged before the run is judged, so it answers after every end.
- Each door is one transaction.

**f. Locks and SQL**

| Door | Order of locks |
|---|---|
| `ruling_write` | his principal, no key update |
| `screen_decide` | screening, job, his principal by key share |
| Birth on his order | his principal, deal, then rows of its own |
| Birth on a message | source, deal, the contact's new principal |
| `order_read`, `rulings_read`, `screen_report` | job, run |

- No pair makes a circle. A key share does not wait for `ruling_write` or a birth.
- It does wait for a change of `sign_in`, a unique key column (`0008:15`).
- Taking only the `is_ceo` mark away is not waited for. The answer then simply stands before that change.
- No name is both a variable and a column where it is used. The reading joins answer one row.

**g. The waits**
- Two open questions on one job cannot arise through the doors.
- A yes while the run is open, while a tool is lacking, or after the job ended each has its branch.

**h. The marks.** 64 inputs traced by hand against decision 5. All agree with the code. Their running cost is UNVERIFIED.

| Phrase | Meets | Does not meet |
|---|---|---|
| `zor`, word | `zor` · `Zor.` · `(zor)` · `zor⏎zor` · `zo` + soft hyphen + `r` · `zor_nu` · `ＺＯＲ` · `zorʼu` · `zor’u` · list {a, zor} | `zorr` · `ozor` · empty · `z-or` · `zor2` · `zor²` · `zoŕ` · `zor` + combining acute · {zo, r} · `ЗОР` · `zor` + joiner + `ze` · `z.r` |
| `qi`, start | `qix` · `QIX` · `QİX` · `a qi` | `qıx` · `aqix` · `q i` |
| `qı`, start | `qıx` · `QIX` | `qix` · `QİX` |
| `QI`, word | `qi` · `qı` · `QI` | `QİI` |
| `or ze`, anywhere | `zor zen` · `zor, zen` · em space between | `zorzen` · `zor ven ze` |
| `ziv to`, start | `ziv torva` · `ziv. Torva` · `to ziv to` | `aziv torva` · `ziv a to` |
| `xe xe`, word | `xe xe xe` | `xe xex` |
| `a`, word | `a` | `ä` · `a` + combining diaeresis |
| `林` anywhere; `星` start; `林` word | `星林木` for the first two | `星林木` for the third |
| `กิข`; `كفز`; `σας`, word | `กิ่ข` · `كـفز` · `ΣΑΣ` | |
| `strasse`; `zor 5`, word | | `straße` · `zor ٥` |
| `z.r`; `C++`, word | `z r` · `c` | `zor` |

- **Cost:** a phrase is at most 100 characters and each text is searched once a term, so the cost follows the text and never its square.
- **The slow text**, to measure inside a transaction that is rolled back: write a ruling with the term `'b' || repeat('a',99)`, `anywhere`, then run `explain analyze select * from os.fn_screen(array[repeat('a',200000)], true);`.

**i. What is said.** Events carry ids and counts. Every check on a phrase is made before the insert, so no constraint prints one. No error of these doors holds a phrase.

**j. What no test sees**
- Every CHECK of `0021` over a nullable column is true or false.
- I found no leftover of the former piece in `db/`, and no comment that claims what its object does not do.

**k. What comes later.** F3 and F4 only. A subscription can go on counting `turn` under the same key; only the rule in `job_open` would change.

**l. The tests.** F1, F2 and F6. I found no case that turns red for a right door.

## Part 3

**What the brief needs that the piece does not meet**
1. A case for a refusal after a broken first reading (F1).
2. A case, and a contract sentence, for the ruling that must be marked in the order too (F2).
3. A green run on the committed bytes; today's run was made before the commit.
4. The three sentences for later pieces (F3, F4, F5).

**What I would change first**
1. Add the two cases of F1 and F2, with F2's sentence in §2.11.
2. Run the 253 cases and those two at the commit itself.
3. Correct §7's rows for 38 and stage 2, so that neither is built on a door that is closed.
