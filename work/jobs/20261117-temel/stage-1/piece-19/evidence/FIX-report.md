<!-- The fixing hand's report (Fable 5.2 at high, 2026-12-14), saved whole by the lead from the task's output. -->

# Report — piece 19 fixing hand, F1–F8

All eight fixes are in, in tests only. All 20 test files of `tells/`, `fixed/`, `auditor/`, `shape/` and `workers/` are green after my last change, the typecheck exits 0, and no instance stands. Nothing is committed, staged or locked.

## §0 What I decided that the brief did not say, and where the database answered

**The database's answers (bench, as the owner, in a rolled-back transaction, by a temporary block since removed):**

| Statement | Answer |
|---|---|
| `select pg_catalog.current_database()` | `postgres` |
| `select count(*) from postgres.os.event_types` | `1` — a three-part name is taken |
| `query_to_xml('insert into os.event_types … returning slug', …)` | `0A000 INSERT is not allowed in a non-volatile function`, no row |
| `query_to_xml('select os.fn_look(''os:t4-by-xml'') …')` | answered, and the look row was written |
| `query_to_xml('select os.broadcast(…) …')` | answered, and the look row was written |
| `ts_stat('select to_tsvector(… os.fn_look(''os:t4-by-ts'') …)')` | answered, and the look row was written |
| F2(c), `assert false` in the stand-in | `P0004`, passed on, as both auditors read — nothing to correct |

**Decisions:**

1. **F1(c) refuses two routines more than the brief's parenthesis names.** `query_to_xml(` and `ts_stat(` run a text as a query without the word `execute`, and a sender called in a glued text would pass the name reading. I read them as inside (c)'s own sentence; strike the two entries in `BUILD_OR_RUN_A_TEXT` if you disagree.
2. **F1: a name left bare is taken for the name asked** (`events`, `broadcast(`, `messages`). The reader cannot know the search path, so it is closed there. `pg_catalog.broadcast(` and `"OS".broadcast(` are not the sender.
3. **F1: a name in `U&"…"` is refused, not decoded.**
4. **F1: no locked case elsewhere holds built SQL for function files, so nothing is doubled.** `passes/function-files-hold-their-function.test.ts` judges the statements after the function, not its body.
5. **F1: the eight real files are held by `arrayContaining`, not by a count**, so a later piece's function file does not move this lock unless it breaks the rule.
6. **F1: the reader is a new tolerant one, not `passes/fixtures/the-statements-of-a-file.ts`.** That one throws where the server would; this one must read on through half a statement in a literal.
7. **F3(a): the holder lets go only after the writer is seen waiting and is still waiting half a second later.** Released at first sight, a 250 ms bound leaked onto the event's row would pass. The caller's `lock_timeout` went from 3s to 20s, as the liveness ceiling.
8. **F3(c): I read "the cases that name the day's partition" as including `a-burst.ts` (T4.7).** It had the same straddle; it is a three-line change, revertible alone.
9. **F3(c): the far-zone case now sets the zone before the door's work.** That way existing assertions hold that the fixture gives the session back as the owner's and in its zone.
10. **F6: the one-row rule is now uniform** — UPDATE or DELETE, with a read-back or without. No existing act is a DELETE with a read-back.
11. **F6: the read-back you asked for in `a-removal.ts` already stood one line above** (`K(9), K(10), aside(9), aside(10)` → `[granted, needed]`). I added a line for that statement's two keys by name; it is redundant and can be dropped.
12. **F7: the take-out answers its three row counts and the cases assert them**, so `auditor/cases/it-reads.ts` had to change. An assertion inside the fixture's `finally` would mask a failed plant.
13. **F4 and F2 are new case files**; `theDoorsEarlierWork` and `whileTheTableIsLocked` are now exported from `a-send-that-fails.ts`.

## §1 Per fix

**F1** — `tells/fixtures/reading-a-function-file.ts` (new), `tells/without-the-bench.test.ts`.
- Holds, for every file of `db/functions`:
  - (a) none but `fn_event.sql` writes `os.events` or `os.alerts` (an insert into each), none writes `os.event_types`, and no schema file writes any of the three;
  - (b) only `broadcast.sql` and `fn_look.sql` (once) call `os.broadcast`; only `broadcast.sql` writes the view; none names `realtime.messages` or a day's partition;
  - (c) none says `execute`, calls `format(`, `query_to_xml(` or `ts_stat(`, or spells a name in `U&"`.
- Controls: twelve spellings by seven write statements for each of the three tables, the view, the platform's table and a partition; twelve spellings by three call forms for the sender; ten built-SQL statements; eight that must not be found.
- Red: the new controls against the old reading behind the new names gave `3 failed` — 27 sender calls missed, 74 writes of `os.events` missed, built SQL `[[],[],…]`. Then the new reader: 5 passed. The two added routines were also seen red without their reader lines.
- The keeper byte-equality case and T4.9 are untouched.

**F2** — `tells/cases/a-stand-in-sender.ts` (new), wired into `tells/what-the-system-tells-on-a-fresh-instance.test.ts`. Four cases:
- (a) a session at 3s / row security off / Pacific/Kiritimati; the stand-in saw `250ms`, `on`, `UTC`; the session reads `3s off Pacific/Kiritimati` after; the event is written with `look_failed` empty.
- (b) `40001` passed on, no event of the brand.
- (c) `P0004` passed on, no event.
- (d) `22012` answered as `look_failed`, event written.
- Each reads the catalogue inside the transaction (the stand-in's body) and after the rollback (the real body).
- Red: (a) with a made-up `1s` → `expected [{ lock_timeout: '250ms', …}] to deeply equal [{ lock_timeout: '1s', …}]`; (b) and (c) with an ordinary errcode → `'the writer called: accepted'`; (d) with `40P01` → thrown.

**F3** — `tells/cases/a-send-that-fails.ts`, `tells/fixtures/the-looks.ts`, `tells/cases/a-burst.ts`.
- (a) holds `[true, true]` — seen waiting, and still waiting half a second later — then the event written, `look_failed` empty.
- (b) holds each call seen waiting; the band stays as liveness, and the title and a comment say the stand-in case is the bound's proof.
- (c) `theDaysPartition(session)` asks inside the caller's transaction, in a savepoint that is rolled back.
- Red: holder without `for update` → `expected [ false, false ] to deeply equal [ true, true ]`; watching backend 0 → `{ locked: false, shorter: true }`; fixture in Kiritimati → detach control `accepted`, far-zone `…_2026_12_14…` vs `…_2026_12_15…`, burst red; fixture without its rollback → `42501 permission denied for table companies`; fixture leaving UTC → `expected 'UTC' to be 'Pacific/Kiritimati'`.

**F4** — `tells/cases/a-failed-send-committed.ts` (new).
- Table locked; brand, then the writer with the alert asked; COMMIT; a second session reads the brand, the event with `55P03`, its one alert, and no look. No DDL in the transaction.
- Red: without the lock → `look_failed: null` and a look row present.

**F5** — `tells/cases/an-events-rules.ts`.
- `payload ->> 'big'` is held as `"12345678901234567890"`.
- Red: with `…891` written, the old JSON comparison passed and the new line failed: `expected '12345678901234567891' to be '12345678901234567890'`.

**F6** — `fixed/fixtures/the-guards-road.ts`, `fixed/cases/a-removal.ts`.
- Red: a temporary same-value UPDATE matching no row, read back on the standing tool → `accepted, but touched 0 rows`; the other 22 cases passed.

**F7** — `auditor/fixtures/the-rows.ts`, `auditor/cases/it-reads.ts`.
- The event's id is read from the planted alert as it is removed and deleted by that id; both cases hold `{ alert: 1, event: 1, word: 1 }`. The switch-off / delete / `enable always` stay in one transaction.
- Red: expectation `event: 2` → 2 failed, 696 passed. With a second, unalerted event of the planted word, the take-out stops at `events_type_fkey` instead of sweeping it.

**F8** — `on delete restrict` on four keys:
- `shape/cases/what-stays-open-until-piece-19.ts` (onto `os.channel_uses`);
- `shape/cases/what-later-tables-will-point-at.ts` (onto `os.channel_uses` and `os.contact_authorities`);
- `workers/cases/what-a-job-will-point-at.ts` (`aJobsTable`, onto `os.books`; also used by `workers/cases/what-stays-open-once-written.ts` and `fixed/cases/the-constraint-speaks-first.ts`).
- Left as NO ACTION, because it is what the case judges: `fixed/cases/a-removal.ts:164`, the instrument that says `models_maker_id_fkey` again with no delete action.
- No red was asked for F8, and none was shown.

## §2 Every test file after the last change

| File | Result | Seconds |
|---|---|---|
| `tells/without-the-bench.test.ts` | 5 passed | 0.28 |
| `tells/what-is-kept-on-a-fresh-instance.test.ts` | 21 passed | 32.87 |
| `tells/what-the-system-tells-on-a-fresh-instance.test.ts` | 27 passed | 44.61 |
| `fixed/without-the-bench.test.ts` | 2 passed | 0.14 |
| `fixed/what-stands-fixed-on-a-fresh-instance.test.ts` | 23 passed | 32.57 |
| `auditor/without-the-bench.test.ts` | 26 passed | 0.27 |
| `auditor/on-a-fresh-instance.test.ts` | 698 passed | 47.51 |
| `shape/without-the-bench.test.ts` | 5 passed | 0.14 |
| `shape/the-contacts-and-the-accounts-on-a-fresh-instance.test.ts` | 37 passed | 32.80 |
| `shape/the-holding-and-whom-it-deals-with-on-a-fresh-instance.test.ts` | 21 passed | 32.92 |
| `shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts` | 16 passed | 34.69 |
| `workers/without-the-bench.test.ts` | 5 passed | 0.14 |
| `workers/the-rows-that-stand-without-the-bench.test.ts` | 4 passed | 0.29 |
| `workers/a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts` | 7 passed | 35.93 |
| `workers/a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts` | 14 passed | 36.76 |
| `workers/the-agents-principal-on-a-fresh-instance.test.ts` | 9 passed | 36.36 |
| `workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` | 11 passed | 36.94 |
| `workers/the-menu-and-the-register-on-a-fresh-instance.test.ts` | 16 passed | 32.32 |
| `workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts` | 23 passed | 32.90 |
| `workers/who-works-on-a-fresh-instance.test.ts` | 25 passed | 32.66 |

No failures in any file. Case counts moved in two files: `tells/without-the-bench` 4 → 5, `tells/what-the-system-tells` 22 → 27.

## §3 Still red, not done, or for you

Nothing is red.

- **Lock rules — UNVERIFIED.** I did not run `foundation:lock` or `foundation:verify`. By hand:
  - sizes: the largest hand-written file outside `fixtures/` is `tells/without-the-bench.test.ts` at 19,203 bytes, then `fixed/cases/a-removal.ts` 18,988 and `tells/cases/a-send-that-fails.ts` 18,744 — all near the 20,000 limit;
  - the three new file names hold none of the refused words;
  - no relative import leaves `foundation/tests/`.
- **Locks to make again.** Case titles changed in `tells/` (the two T4.10 cases, the payload case, four T4.6 cases) and in `auditor/cases/it-reads.ts` (two). Protected files changed in `fixed/`, `shape/` and `workers/`.
- **F1 residual.** A verb in one literal and its relation in the next are not put together. Other pg_catalog routines that may run a text — `query_to_xml_and_xmlschema`, `ts_rewrite`, `cursor_to_xml` — are not measured and not refused.
- **F3(b) can go falsely red on a starved machine.** The 250 ms wait is caught by polling every 10 ms; a watcher held up longer than the wait would miss it. Every untampered reading in five runs of the second instance saw it.
- **Not mine, same flaw as F6:** `shape/fixtures/the-owners-acts.ts:79`, the house road's `tried`, also drops the one-row requirement for an UPDATE with a read-back.
- **Not mine, F7's neighbours:** `plantedStillStanding` counts the planted event by its word, and the plant's alert finds its event by the word. Both are reads; left as they are.
- **Records that now lag the tests:** SPEC §5 T4.6 ("held by another session for a second", "back within the bound") and T4.10's wording.
- **Smells left in my lines, with reason:**
  - the reader repeats the lexing shape of the `passes` reader (item 6 of §0);
  - the take-out's own begin/commit/rollback repeats `snapshot/fixtures/changes.ts`, whose helper takes strings and answers nothing and is not mine to change.

## §4 Closing readings

`git -C "/home/dxb/DxB Global OS" status --porcelain -- db foundation`:
```
 M foundation/contracts/the-chain.md
 M foundation/tests/auditor/cases/it-reads.ts
 M foundation/tests/auditor/fixtures/the-rows.ts
 M foundation/tests/fixed/cases/a-removal.ts
 M foundation/tests/fixed/fixtures/the-guards-road.ts
 M foundation/tests/shape/cases/what-later-tables-will-point-at.ts
 M foundation/tests/shape/cases/what-stays-open-until-piece-19.ts
 M foundation/tests/tells/cases/a-burst.ts
 M foundation/tests/tells/cases/a-send-that-fails.ts
 M foundation/tests/tells/cases/an-events-rules.ts
 M foundation/tests/tells/fixtures/the-looks.ts
 M foundation/tests/tells/what-the-system-tells-on-a-fresh-instance.test.ts
 M foundation/tests/tells/without-the-bench.test.ts
 M foundation/tests/workers/cases/what-a-job-will-point-at.ts
?? foundation/tests/tells/cases/a-failed-send-committed.ts
?? foundation/tests/tells/cases/a-stand-in-sender.ts
?? foundation/tests/tells/fixtures/reading-a-function-file.ts
```
`foundation/contracts/the-chain.md` is not mine. The tree was clean under `db` and `foundation` when I began; that file's modification time is 21:26:41, and I only read it. Nothing under `db/` changed.

`pnpm -s -C "/home/dxb/DxB Global OS" foundation:instance status` → `INSTANCE_ABSENT`

`pnpm -s -C "/home/dxb/DxB Global OS" foundation:typecheck` → exit 0

## §5 What I read whole, and what I only searched

**Whole:**
- the brief and `library/engineering-craft/codebase-design.md`;
- SPEC §2 decisions 1–22, §5, §7, §10; `the-chain.md` §3 and §8;
- `0014`, `0015`, `0005-broadcast.sql`, and all eight files of `db/functions`;
- `tells/without-the-bench.test.ts`, both `tells` instance modules, all five `tells/fixtures`, and `tells/cases/` `a-send-that-fails`, `the-writer`, `an-events-rules`, `a-burst`, `what-the-owner-can-still-do`, `a-word-an-event-names`;
- `fixed/fixtures/the-guards-road.ts`, `fixed/cases/a-removal.ts`;
- `shape/fixtures/the-owners-acts.ts`, `auditor/fixtures/the-rows.ts`, `auditor/cases/it-reads.ts`;
- `chain/fixtures/looking.ts` and `throwaway-database.ts`, `separation/fixtures/attempts-forms.ts`, `snapshot/fixtures/changes.ts`, `broadcast/fixtures/the-door.ts`;
- `passes/function-files-hold-their-function.test.ts` and its reader.

**In part:**
- SOL-build.md §c and §d; ASTRA-build.md Part 2 through "Moved cases";
- `shape/fixtures/the-shape.ts` (first 80 lines);
- the four F8 case files, around their tables;
- `tells/cases/delivery.ts` (header).

**Searched only:**
- `foundation/tests` for `references`, for the take-out's callers and for a built-SQL case;
- `db/` for `execute`, `format` and `U&`;
- `evidence/battery-2.out` for durations.

**Not read:** `fn_actor.sql`, `fn_is_ceo.sql` and `liveness_beat.sql` beyond the listing above count as read whole; the remaining `tells/cases` files (`the-log-kept`, `the-triggers`, `the-catalogue`, `nobody-but-the-owner`) I did not open. Nothing of the git history was opened.
