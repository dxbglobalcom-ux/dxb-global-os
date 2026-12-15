# Audit of `foundation/tests/law/` against SPEC §5 — piece 20

**Verdict: no A finding.** All of L1–L12 are present with real assertions, and 36 of my 42 wrong laws go red at a named assertion. Seven B findings stand; the one that matters most is F1 (a second failure over a chain that is already blocked has no case). The code may be judged by these tests once F1–F3 are in.

Two limits of this pass:
- **No git here.** The working directory is not a repository, so I could not confirm the sixteen files equal `57ae9995`. UNVERIFIED — `git diff --quiet 57ae9995 -- foundation/tests/law`.
- **Nothing was run.** Everything below is read from the tests, their fixtures, schema `0001`–`0015`, the standing functions and PostgreSQL 17's semantics.

Part 1 (42 wrong implementations) was written above before the directory was opened; 2b restates each in a few words.

## PART 2

### a. Coverage, clause by clause

| | Clause of §5 | Held by | Status |
|---|---|---|---|
| L1 | four accepted rows; equal times accepted | `rows.ts:38-42` | holds |
| | client of another company / no row; book of another type; book with no type; four word lists; `waits_on` both ways; inside door; times; not finite | `rows.ts:44-54` | holds |
| | no company, giver, owner | `rows.ts:55-57` (`23502` by column, `23503` at the key) | holds |
| | `own` true exactly where client empty; cannot be written | `work.ts:106`, `rows.ts:58-59` | holds (INSERT only, no UPDATE) |
| L2 | accepted: own, called (1 and 500 chars), class, named agent | `rows.ts:66-71` | holds |
| | every refusal listed, `cancelled` among them | `rows.ts:75-90` | holds |
| L3 | accepted; itself; three cross-job; same pair twice | `rows.ts:101-110` | holds |
| | UPDATE, DELETE (also no row), TRUNCATE, two cascades | `rows.ts:111-115` | holds — see F5 |
| | trigger read whole, `enabled A` | `fixed.ts:18,107-109` | holds |
| L4 | every column of both lists, one case per table, spelled | `fixed.ts:70-73`, `83-101` | holds — `origin` and `company_id` only with the competing constraint dropped inside a rolled-back transaction (`:90-101`) |
| | left alone, read back; removed; cascade; alone `0A000` | `fixed.ts:52-63`, `74`, `102` | holds |
| | six triggers; every key RESTRICT, immediate, spelled | `fixed.ts:11-42,105-118` | holds |
| L5 | every refusal of the list, job and part, three arms | `guard.ts:85-170`, `192-211` | holds |
| | savepoint, nested block, the limit's case | `guard.ts:172-185` | holds |
| | untouched UPDATE; replication role | `guard.ts:97-112` | holds |
| | hung wrongly (four, plus AFTER DELETE) | `guard.ts:213-238` | holds |
| | text equality; granted to no one | `without-the-bench.test.ts:149-154`; `owner.ts:65-69` | holds |
| L6 | sixty-four pairs, spelled table, sources through the door | `pairs.ts:8-17,30-43` | holds |
| | row, event, number, no alert | `moves.ts:53-84` | holds |
| | conditions; choice; no part at all | `questions.ts:88-123` | holds |
| | order of refusals, one case per neighbouring pair | `questions.ts:28-49,59-72` | **held less — F2** |
| | no question; actor no principal | `questions.ts:15-26` | holds |
| | after every refusal, read from a second session | `evidence.ts:73-89` | holds on the autocommit road — F6 |
| L7 | thirty-six pairs | `pairs.ts:20-27,45-65` | holds |
| | may be ready, three roads × four statuses, late edge | `dependencies.ts:12-27` | holds |
| | return; broken; ended job | `dependencies.ts:29-76` | holds |
| | unasked: chain and side branch, two dependencies, return, cap | `dependencies.ts:78-114` | holds as §5 words it — **F1** |
| | the sentence after each; unasked actor | `moves.ts:42-49,83`; `dependencies.ts:95` | holds |
| L8 | all five | `at-once.ts:61-130`; `questions.ts:51-56` | holds |
| L9 | files stand; columns; words; schema; planted controls | `without-the-bench.test.ts:68-139,156-165` | **held less — F3** |
| L10 | scopes, topic, look; refused; direct writes; one signature | `writer.ts:8-69`; `owner.ts:53-61` | holds — F8, F9 |
| L11 | catalogue; four logins; HTTP | `owner.ts:51-123` | holds |
| L12 | the story and the cap's road | `story.ts:6-49` | holds |

No clause is held by a title alone.

### b. The forty-two

| # | Wrong law | Goes red at |
|---|---|---|
| 1 | client key on one column | `rows.ts:45`; `fixed.ts:118` |
| 2 | `waits_on` check with a hole | `rows.ts:50` (`23514` expected, `evidence.ts:65`) |
| 3 | equal refused / infinity taken | `rows.ts:42`; `rows.ts:20` |
| 4 | `own` an ordinary column | `rows.ts:58` |
| 5 | book key on one column | `rows.ts:46`; `fixed.ts:118` |
| 6 | reason by `btrim` / NULL passes | `rows.ts:75-77` |
| 7 | check-is-mandatory forgotten | `rows.ts:85` |
| 8 | agent key on one column | `rows.ts:86`; `fixed.ts:118` |
| 9 | part status takes `cancelled` | `rows.ts:88` |
| 10 | dependency keys without the job | `rows.ts:104-106`; `fixed.ts:118` |
| 11 | keeper per row / no TRUNCATE / not always | `rows.ts:111-115`; `fixed.ts:109` |
| 12 | fixed list short or long | `fixed.ts:70-73,83-101` / `:74,102`; `:109` |
| 13 | a key NO ACTION or deferrable | `fixed.ts:118` |
| 14 | (f) from the time, or omitted | `guard.ts:167-169` |
| 15 | (f) as top-level xid | `guard.ts:180` |
| 16 | (b) without "no part" | `guard.ts:121,128` |
| 17 | `waits_on` unguarded; `on` absence unchecked | `guard.ts:195`; `:200-201` |
| 18 | early return on same status | `guard.ts:95` (part), `:198` (job) |
| 19 | (e) omitted | `guard.ts:144` |
| 20 | no INSERT rule / not always / hanging unchecked / row value in message | `guard.ts:87,90` / `:112` / `:227-229` / **uuids only — F7** |
| 21 | an arrow too many or too few | `pairs.ts:39-40` |
| 22 | mandatory or open counted wrongly; order swapped | `questions.ts:108-109`; `:71` |
| 23 | order of judging differs | `questions.ts:32,38`; **two variants NONE — F2** |
| 24 | other SQLSTATE, no door name, NULL answer | `evidence.ts:65-66`; `evidence.ts:60` |
| 25 | event wrong (on, extra name, actor, scope, number, alert) | `moves.ts:59,73-82` |
| 26 | `waits_on` not cleared / number not written | door's own write refused → `moves.ts:88` |
| 27 | block direct only / only `waiting` / every status | `dependencies.ts:93-95` / same / **NONE — F1** |
| 28 | readied without the predicate | `dependencies.ts:110`; `at-once.ts:112` |
| 29 | `ready` left on return | `dependencies.ts:113` |
| 30 | `after`, actor, order, smallest, number | `dependencies.ts:93-95` with `moves.ts:57-59,74,77` |
| 31 | predicate not read again | `dependencies.ts:24` |
| 32 | in-use counts `ready` / `failed`; broken checks `failed` only | `dependencies.ts:113` / `:39` / `:53`; "through others" cannot be built without a late edge |
| 33 | ended after pair; list without `delivered` | `questions.ts:77`; `dependencies.ts:74` |
| 34 | cap's event carries `after`; dependents not blocked | `pairs.ts:61`; `dependencies.ts:93` |
| 35 | `for update` | `at-once.ts:64` (`:35`) |
| 36 | judges before it holds the row; one snapshot | `at-once.ts:77,80`; `:93` |
| 37 | part's row first | `at-once.ts:126` |
| 38 | isolation missing / late / SERIALIZABLE passes | `questions.ts:54`; `:38`; `:53` |
| 39 | readied twice or never | `at-once.ts:114` |
| 40 | a third file moves a status or names a word | `without-the-bench.test.ts:159`; **built word NONE — F3** |
| 41 | writer takes matching company; wrong topic; old signature; sends before reading | `writer.ts:48`; `:29`; `owner.ts:58-61`; **unobservable — F9** |
| 42 | PUBLIC or `service_role` holds something | `owner.ts:69` |

### The findings on the tests

**F1 — B. The unasked block is never tried over a dependent that is not `waiting` or `ready`.**
- Claim: L7's unasked cases refuse a door that blocks every dependent whatever its status.
- Verdict: STANDS AFTER ATTEMPTED REFUTATION.
- Finding: `dependencies.ts:78-97` has only `waiting` and `ready` dependents; `:43-57` repairs the chain before any second failure. Reachable through the doors: A fails, B and C are blocked, A goes `failed → waiting → ready → working` and fails again. A door without the status filter writes `part.blocked` over a `blocked` row; `os.fn_moved` refuses it, so the second failure can never be recorded. Over a `failed` dependent it silently turns `failed` into `blocked`. Every case stays green.
- Evidence: I looked for any case where a part fails or blocks while a dependent stands `failed` or `blocked` — `pairs.ts:54-59`, `questions.ts:104`, `story.ts:30` — none.
- Correction: two cases in `dependencies.ts`: a second failure over a blocked chain, taken with one event; a `failed` direct dependent left as it is.

**F2 — B. The order of refusals is held less than "one case for each neighbouring pair".**
- Verdict: STANDS AFTER ATTEMPTED REFUTATION.
- Finding:
  - `waits_on` given for another status, and a word outside the list, are only asked from `routed` toward a legal target (`questions.ts:21-22`). Only "waiting with none" is tried under REPEATABLE READ (`:31`). A door that tests those two after the isolation or after the pair is green.
  - Pair before `job.type_unknown` has no case; it can be built (an unclear job, cancelled, asked `routed`).
  - "Row before a decision about its status" (`:41-49`) breaks one rule per call. The title says an order the case cannot show.
- Correction: add the two `waits_on` calls under REPEATABLE READ and from `received`; add the cancelled unclear job; retitle `:41`.

**F3 — B. L9 does not see a word built from its family and a non-constant.**
- Verdict: STANDS AFTER ATTEMPTED REFUTATION.
- Finding: `source.ts:147,163-169` match whole words in literals and in constants joined together. `os.fn_event('job.' || v, …)` in a third file, or `'job.' || v` in `part_transition.sql`, gives no offence — and that is the natural way a door spells its word. The controls (`without-the-bench.test.ts:106-110`) are all constant spellings.
- Also not covered: `U&'…' UESCAPE`, `concat()` and `chr()`, an update through a view, and `execute format(…)` in a schema file (`source.ts:183-187` refuses built SQL in function files only).
- Covered and controlled: quoted names, comments (nested too), line breaks, upper case, `only`, `only (…)`, `*`, an alias, a CTE that writes, `on conflict do update`, `merge`, a statement inside a literal, `E''`, `U&''`, dollar quotes, a database prefix, a bare name.
- Correction: refuse a literal that ends in `job.` or `part.` outside its own door, with its control; say the rest as limits.

**F4 — B. Two assertions take the stricter reading of a sentence.**
- Verdict: STANDS (a right implementation by the sentence's reason would be red).
- Finding: `questions.ts:53` refuses READ UNCOMMITTED, which the server runs as READ COMMITTED. `guard.ts:199` (the `null` turn) refuses a `job.working` event whose payload is `"on": null`.
- Correction: the lead says which reading is the contract's; the lines stay or go with it.

**F5 — UNVERIFIED. A cascading truncate is expected to be answered in the truncated table's own keeper's sentence.**
- Finding: `rows.ts:122-125`, used at `rows.ts:115` and `fixed.ts:59`. The contract says only "by `os.fn_keep`". By my reading of the server it fires the named table's trigger first, so the expectation should hold. TRIAL §7 lists what is refused, not whose sentence.
- Settle with: `begin; truncate os.parts cascade; rollback; begin; truncate os.jobs cascade; rollback;`

**F6 — B, low. Two read-backs cannot fail.**
- Finding: `evidence.ts:79-86` with `inside = true` reads after `rollback to refusal`; `moves.ts:31-34` reads after `rollback`. The refusal's code and name are still judged there. "Read from a second session" is really held by the autocommit road (`evidence.ts:74,86`).
- Correction: say it in the helper, or drop the two reads.

**F7 — B, low. "No value of a row in a message" is held for uuids only** (`evidence.ts:68`). A door that writes the status the row holds into its message is green. Correction: where the case knows the row's status or `waits_on`, assert the message does not hold that word.

**F8 — B, low. Two refusals take their name from the error's context.** `writer.ts:48-49` and `guard.ts:228-229` match `message + where`. A `22023` raised by `os.fn_look` beneath the writer (a NULL topic for a job no row holds) passes as the writer's own. Correction: `prefix: "os.fn_event:"`, if the lead takes the standing wording (`fn_event.sql:19-28`) as contract.

**F9 — note. "The writer reads the row before it sends" cannot be shown by any case**: a send made before a raise is undone with it. It is the code audit's to read.

### c. Cases that cannot go red — what else I looked for

- **Tables of moves:** spelled (`pairs.ts:8-27`), counts asserted (`:32,47`). The roads to a source are a separate spelled list (`moves.ts:98-115`).
- **Expected values:** `family + "." + to` and `client_id === null` are the contract's own rules, one line each. Two constraint names are read from the catalogue (`rows.ts:27-33,108-110`), because the contract gives none; their definitions are spelled at `fixed.ts:22-42`.
- **Branches:** every `if` that guards an assertion has its other side asserted elsewhere (`guard.ts:93` ↔ `:198`).
- **Catches:** `evidence.ts:53-61` rethrows what is no server refusal and throws on an acceptance. `at-once.ts:24` only silences an unhandled rejection that `:40` awaits.
- **Empty loops, self-comparison, early return:** none. `looks()` compares each row with a row built from its own id (`evidence.ts:47`); it still fixes topic, event, payload and privacy.
- **The helper itself has planted controls:** `without-the-bench.test.ts:27-66` turns `checkMove` red eleven ways.

### d. More than the contract says

Beyond F4 and F5:
- `moves.ts:76` asserts `look_failed: null` on every event. A send that waits over 250 ms would turn a right door red; the standing `tells/` cases carry the same risk.
- `moves.ts:18` asks the colon after the rule's name. The contract's example has it.
- `fixed.ts:12,15` fix the order of the fixed columns as decision 3 lists them.

No timing is asserted; the 8 s in `at-once.ts:28` only bounds the failure path.

### e. The fixtures

- **Rows the schema accepts:** checked every NOT NULL, key and check of `work.ts:26-54` against `0008`, `0010`, `0012`, `0013`, `0014` — company (legal, with currency and jurisdiction), party, the client pair with its deferred key, human principals, department, seat roles, agents, job types, books. No fault found.
- **Statuses:** every later status goes through `jobMove`/`partMove`. `blocked` is reached only by a dependency's failure (`moves.ts:127-133`). The direct writes in `guard.ts` are the cases themselves.
- **`block()` leaves a failed optional part and an edge on the job.** Each caller accounts for it (`pairs.ts:54-59`, `questions.ts:104`).
- **Sessions:** the reader is a second connection by construction (`work.ts:59`); `at-once.ts:21` asserts the third is not the first. Refusals are read with code and name (`evidence.ts:63-69`).
- **REFUTED — "the installer cannot read `os`":** it holds SET without INHERIT on `os_owner`, but `the-chain.md:219-220` says it reads every schema through `pg_read_all_data`. This holds on the bench.

### f. The cases at once

- Every wait is read from `pg_blocking_pids` (`at-once.ts:30`); no sleep releases a race.
- A case cannot pass without overlap: `:35` demands the block, `:36` demands the second finished while the first is open.
- On failure the holder is rolled back and the waiter awaited (`:41-46`), bounded by a 12 s statement timeout; `withWork` rolls back again (`work.ts:71`).
- `:126` proves the lock order without needing a deadlock: the holder takes the part's row `nowait` while the part door waits.

### g. The reading cases

- None is green with the files absent or empty: `without-the-bench.test.ts:152` (one first form), `:159` (missing list), `:164` (thirteen words; the file is `[]` today).
- Each rule has a planted control (`:75-139`). The uncovered spellings are in F3.

### h. Form

- Every case asserts. No sweep, no count of a table.
- Restores sit in `finally` (`evidence.ts:37`, `guard.ts:108,162`, `fixed.ts:98`); the instance is removed in `afterAll`.
- No credential can be printed: HTTP goes through the house's `say` and `ceo()`.
- File names are clean.
- **UNVERIFIED — sizes:** the largest (`guard.ts`, 240 lines) reads near 15 kB. `wc -c foundation/tests/law/*.ts foundation/tests/law/*/*.ts`.

### i. What a first run will meet

I found no wrong import path, no helper called with wrong arguments, no SQL refused for a reason other than the one under test, and no case that depends on another's rows. Only a run settles:

1. The whole file — `pnpm foundation:test law/on-a-fresh-instance.test.ts`.
2. F5.
3. L11's catalogue case is red for a right implementation if a platform role reads through `pg_read_all_data`. Today: `select r, has_table_privilege(r, 'os.principals', 'SELECT') from unnest(array['authenticated','anon','service_role']) r;`
4. The pair cases fit `4 × LOOK_MS` (`pairs.ts:30,45`) and the frozen parts fit theirs (`dependencies.ts:59`).

### The contract — one line each, apart from the tests

- Decision 13 does not say whether READ UNCOMMITTED is refused (F4).
- Decisions 6 and 9(d) do not say whether `"on": null` is "an `on`" (F4).
- Decision 12's order cannot be broken at "the row" together with anything after it; §5's "each neighbouring pair" cannot be met there.
- L3 and L4 say a cascade is refused "by `os.fn_keep`", not in which table's sentence (F5).
- Decision 8 fixes no opening for the writer's `22023` (F8).
- L9's "names one of the thirteen words" cannot be held by reading against a word built at run time (F3).
- §6 step 2's list of "which cases a wrong law would leave green" is not under `piece-20/` in this tree; I did not have it.

### L1 to L12

| | |
|---|---|
| L1 | holds §5 |
| L2 | holds §5 |
| L3 | holds §5 (the cascade's sentence unverified, F5) |
| L4 | holds §5 |
| L5 | holds §5 (one stricter reading, F4) |
| L6 | holds it less — the order of refusals (F2), a row's value in a message (F7) |
| L7 | holds it less — the order as L6; and beyond §5's words, the unasked block over `failed` and `blocked` dependents (F1) |
| L8 | holds §5 (one stricter reading, F4) |
| L9 | holds it less — a word built from a non-constant (F3) |
| L10 | holds §5 ("reads before it sends" cannot be a case, F9) |
| L11 | holds §5 |
| L12 | holds §5 |
