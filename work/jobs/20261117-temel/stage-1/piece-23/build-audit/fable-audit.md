# Piece 23: blind audit of the code

**Result: no A. Four B, two C, three UNVERIFIED.** I found no road from one client's memory to another's, no entry without his answer, and no withdrawn version that comes back. The four B are one scope comparison the reading test misses, one way a password is kept for good, one gap between what he sees and what is stored, and one untrue sentence in §7.

**What I could not check:**
- `evidence/first-run.out` is not in the tree I was given: piece 23's `evidence/` holds two reports and no `.out` file. The other checkout refused me the folder. I have seen no run, so every claim below comes from reading.
- I had no git, so I read the working tree, not `git show e2760e61` / `d9ef910e`.
- I did not read piece 21's SPEC, and piece 22's only to decision 7. I opened no `*-report.md`.

## Part 1: ways it could be wrong and still pass (listed from the contract before opening the SQL)

| # | Way | What the code does |
|---|---|---|
| 1 | An absent client read as "any client" | no: `is not distinct from`, `fn_memory_last:28,40` |
| 2 | `= NULL` hides the company's own entries | no, same lines |
| 3 | Scope id alone is the boundary | no: company and client are compared too |
| 4 | Withdrawals dropped before the last version is taken | no: `fn_memory_in_force:12` filters after |
| 5 | Last version read in the statement that waits | no: `memory_decide:62-67`, two statements |
| 6 | Existing decision read before the proposal's lock | no: `:40`, then `:48` |
| 7 | Company row locked for a client's entry | no: `:61-65` |
| 8 | A repeated answer gives the newest version | no: it joins `entry_id`, `:49` |
| 9 | Empty reason compared with `=` | no: `:52` |
| 10 | `replaces <> NULL` falls through | no: `coalesce`, `memory_propose:140` |
| 11 | Withdrawing at `replaces` 0 passes | no: `:140` |
| 12 | `base` ignores a withdrawal | no: `last_version`, `:156` |
| 13 | Retry breaks after a withdrawal | no: recovered at `:88-96` |
| 14 | Retry looked up by request alone, across jobs | no: `:84` |
| 15 | Retry judged before the right to act | no: `:66-80` first |
| 16 | Empty body against empty body is unknown | no: `:100` |
| 17 | Evidence looked up by number alone | no: `:129` |
| 18 | Evidence replaced between check and write | no: the job's row is held |
| 19 | The twenty counts decided or foreign proposals | no: `:144-147` |
| 20 | Two pass the twentieth place | no: job lock |
| 21 | NULL body beside `or` in the front rule | falls to "pass", which is right, `:115` |
| 22 | Refusal words tell unknown from wrong kind | no: one text per sort of job |
| 23 | A server error's detail prints the words | door and CHECK use the same rules, so none is reached |
| 24 | `is_ceo` NULL lets a stranger through | no: `acting is null`, `memory_decide:18-21` |
| 25 | Shape judged before who calls | no |
| 26 | Limit 50 cut before withdrawals leave | no: `memory_recall:76-81` |
| 27 | The server's collation orders or compares | no: "C" on both |
| 28 | A withdrawn cursor skips or repeats | no: pair comparison |
| 29 | Rights asked before the wait only | no: `:64-70` |
| 30 | Bytes counted, not characters | no: `char_length` |
| 31 | A refused recall leaves a row | no: raised before the insert |
| 32 | Argument, variable and column of one name | all qualified |
| 33 | A card found inside a longer number | no: the whole run is consumed |
| 34 | Turkish letters left to the locale | no: spelled out, collation "C" |
| 35 | **Net asks each argument alone, so a split secret passes** | **true: B2** |
| 36 | **A second scope comparison the reading test cannot see** | **true: B1** |
| 37 | **He approves text with characters he cannot see** | **true: B3** |

## Part 2: the findings

### B1. A second scope comparison stands in `memory_propose`, spelled so the reading test misses it
- **Claim:** §5 L says the scope's comparison stands in `fn_memory_last` alone.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:**
  - `db/functions/memory_propose.sql:93-94` joins `(b.scope_id, b.kind, b.key, b.version) = (h.scope_id, …)`.
  - No leak today: `h` comes from `fn_memory_last`'s own proposal id, so `b` is in the same scope.
  - The fault is the guard. A later door could write a real second boundary in this form and L stays green.
- **Evidence:** In `fixtures/source.ts:262-268`, `equalities` takes the single token on each side of `=`. For a row comparison those are `)` and `(`, so nothing matches. Written plainly, `b.scope_id = h.scope_id` would be reported as `second scope` (`:347-352`).
- **Correction required:** Make `equalities` pair row comparisons member by member, with a planted control. Then name this one walk in L as allowed: both sides are memory rows, and one was given by `fn_memory_last`.

### B2. A password named in the headline and written in the body is kept for good
- **Claim:** §6 admits only an unknown form, or a secret split over *two entries*.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `memory_propose.sql:119-125` asks each argument alone, as step 8 orders.
  1. A master proposes key `cms-password`, headline `The client's CMS password`, body `Qx9zVw7Lm`.
  2. Each argument alone passes, and the row is inserted.
  3. He refuses it. The words still stay, because the table is kept whole.

  This is the natural way to word such an entry. The quoted form `"password": "Qx9zVw7Lm"` passes too, because `fn_looks_secret.sql:13` allows only letters and blanks before the `:`.
- **Evidence:** Form 5 needs `:` or `=` after the word, and neither text has one. To confirm: `select os.fn_looks_secret('The client''s CMS password'), os.fn_looks_secret('Qx9zVw7Lm'), os.fn_looks_secret('"password": "Qx9zVw7Lm"');` should give three `false`.
- **Correction required:** Amend step 8 and decision 4:
  - Where the headline or key *ends* in a word of form 5 or 6, judge the body as that word's value.
  - Allow one quote mark after the word.
  - Do not simply join the headline and body with `: `. That turns the passing sample `pwd=` plus five characters red at `net.ts:49`.

### B3. What he accepts can hold characters he cannot see
- **Claim:** Nothing becomes memory with words he did not see.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:**
  - `0019-memory.sql:61-67` and `memory_propose.sql:37-47` refuse invisible characters only at a headline's ends. Inside a headline, and anywhere in a body, U+202E and U+200B pass.
  - The tag characters U+E0020–E007F are in no list, so a headline made only of them passes.
  - A master copies a web page into a body, he reads the visible sentence and accepts. Later workers are handed the hidden one.
- **Evidence:** The character classes in both files. `proposing.ts:78` requires that such marks are accepted inside a headline. The form is piece 22's decision 1, which takes them on purpose for scripts and joined emoji.
- **Correction required:** No code now. One clause in §7's row for 35: his screen makes every such character, the tag block included, visible before he answers. The same clause goes to 38 for what a model is handed.

### B4. "Memory's share enters in `fn_memory_in_force` alone" is not true
- **Claim:** §7, the grants row.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** Suppose a grant opens another client's or company's entry of the same kind and key.
  - An exact recall loops twice and writes `entries = 2` for an `entry`. `memory_reads_shape_check` refuses it with `23514`.
  - In a list, the cursor `kind/key` is strictly greater (`memory_recall.sql:80`), so a twin falling on the page's edge is skipped silently.
  - No answer column says whose entry it is.
- **Evidence:** `memory_recall.sql:75-104`, `0019-memory.sql:153-155`.
- **Correction required:** Say in §7 that grants also change `memory_recall`'s answer columns, its cursor and the reads' shape.

### C (named only)
- **C1.** The headline and body form behind B3 is older: `0018-the-desk.sql:56-62`.
- **C2.** The desk looks for no secret (piece 22), so B2's password can also lie there as the evidence.

### UNVERIFIED

**U1. The cost of a page where one scope holds 100,000 entries.**
- `fn_memory_last.sql:34-44` reads the whole scope for every page. The kind, the cursor and the limit apply only afterwards.
- The contract measured 2,000 entries at about 4 ms and 5,000 at about 11 ms. In proportion, 100,000 would be some 220 ms a page, with the job's row held.
- One name by its key is an index walk and is not affected.
- Over such a scope: `explain (analyze, buffers) select * from os.fn_memory_in_force('<company>', null, null, null);`
- No change is required now.

**U2. The net's slowest text.** Forms 1 to 5 and 7 have no nested repetition. Form 6's look-ahead can start about 571 times over 4,000 characters, roughly a million steps. Run with `\timing on`:
```sql
select os.fn_looks_secret(repeat('secret=', 571));
select os.fn_looks_secret(repeat('1a', 2000));
select os.fn_looks_secret(repeat('1 ', 2000));
```

**U3. A GET on `memory_decide`.** It should be refused, since the door is volatile and locks a row. Send `GET /rest/v1/rpc/memory_decide?proposal=<id>&accept=true&reason=x` with his token, and expect an error and no row in `os.memory_decisions`.

### The questions, a to h

**Does every decision of §2 stand?** Yes, in all seventeen, as far as reading shows. B1 is against §5's reading rule, not §2.

**a. Another's memory: REFUTED.**
- The scope always comes from the job's row, read after its lock.
- The outside party's two clients are two ids.
- The four kinds of missing name share one `raise`, and no refusal carries an id or a text.
- A foreign service's run is refused before any wait.

**b. What becomes memory: REFUTED, but for B3.**
- `memory_decide` is the only writer of decisions and entries, and the only door of his here.
- It has one signature, and a proposal's words cannot change between his reading and his answer.
- The owner's hand can still name any decider, which decision 6 says itself.

**c. Locks: no deadlock found.**

| Door | Takes, in order |
|---|---|
| `memory_propose`, `memory_recall` | job, run |
| `memory_decide` | proposal, then client or company (acceptance only) |
| Pieces 20 to 22 | engine, job, run, parts |

- The two families meet only through foreign keys' `key share`, which `no key update` allows.
- Each fact is read in a new statement after its wait.
- A failed send is recorded and the act stands. A cancellation undoes the whole act.

**d. Versions: REFUTED.** The unique version, the key onto the one before and the place key hold 1, 2, 3 without gap or branch, against the owner too.

**e. The net: all seven forms match decision 4, character by character.** The gaps in B2 are the contract's, not the patterns'.

**f. What no test sees.**
- No CHECK can answer unknown.
- The only keys with an empty member are the two onto a client, the version before and a refusal's entry. Each is covered by another rule.
- I found no broken rule of the-chain §3 and no comment that says something false.

**g. What comes later.**

| For | Cost beyond §7 |
|---|---|
| 24, 28, 31, 39 | none found |
| 35, 38 | B3's clause |
| B87 | A fact he tells Hamza outside any job has no way in, because `job_id`, `run_id` and `evidence` are `not null`. It matters only if Hamza's turn has no job. |
| Erasure | No key onto `key` is deferrable, so proposals and entries must be blanked in one statement. |

**h. The tests against §5.**
- **Green for a wrong door:** any scope comparison in row form (B1).
- **Judged by no case:** the `p.own` guard (`fn_memory_last:31,43`), which §6 relies on, and an `after` in good form whose kind does not exist. Neither needs a case before the close.
- **Red for a right door:** none found.

## Part 3: what the brief needs that the piece does not meet

1. A password worded the natural way is kept for good (B2).
2. His yes can cover characters he did not see (B3).
3. The reading test does not hold "the boundary is said once" (B1).
4. §7 promises the grants piece a smaller change than it will need (B4).
5. The first run's output is missing from the tree I was given. Check that it is committed.

**The three I would change first:** B2, because what it lets in can never be removed; then B1, because that test guards the client boundary in every later piece; then B3's clause in §7, before 35's contract is written.
