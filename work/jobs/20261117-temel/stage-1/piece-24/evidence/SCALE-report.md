# Piece 24 (e7dd70e6), measured on the bench at size: seven faults or surprises, with figures from this one run

I ran the real files on the bench, PostgreSQL 17.6, from a detached copy of e7dd70e6. The population was 220,010 births: 200,000 ended and 20,000 open, all on one master.

The 200,000 ended jobs were born through `job_open`. I then set them, and their parts, to `closed` and `done` with direct writes that satisfy `fn_moved`. No door made that move.

Every result is in `/tmp/p24scale/out/*.md` and the scripts are in `/tmp/p24scale/`. When I finished, the bench said `INSTANCE_ABSENT` and the worktree was gone.

## Faults and surprises

**1. The needs filter grows with every lacking need row, including old versions nobody uses.** In both `needs_sweep` and `run_claim`, the filter `j.book_id <> all(array(select n.book from os.fn_needs_unmet(null) n))` is checked against every open job, and that list is not hashed. I tested 2,000 book versions, half of them lacking a tool (999 lacking rows):
- The sweep with nothing to do went from 2.44 to 36.77 ms. The explain shows `Filter: … book_id <> ALL ((InitPlan 3).col1)` with 20,021 rows removed, 39.6 ms (explain2.md).
- A claim went from 48.96 to 84.17 ms.
- Rewriting the filter as `not in (subquery)`, which is hashed, took the same sweep query to 2.98 ms (bench trial only).

Cost to the holding: the sweep runs at every look, so every look gets slower as old versions pile up.

**2. Piece 24 made the claim of an empty lane 38 times slower in a long-lived engine session.** In one `os_engine` session, after 10 claims in `seat`, I claimed in `studio`:

| Door | studio claim, median |
|---|---|
| 8e8943d2 (before) | 0.56 ms |
| e7dd70e6 (now) | 19.13 ms (55.6 ms when half lack) |
| e7dd70e6, fresh session | 0.50 ms |

The cause is that PL/pgSQL switches the candidate query to its generic plan. Two trial texts, on the bench only:
- Adding `set plan_cache_mode = force_custom_plan` to the door: 0.50 ms.
- Using `not in (subquery)`: 0.86 to 0.95 ms. This also brings the seat claim to 35 ms whether or not tools lack; before 24 it was 33.8 ms.

At 20,000 routed jobs the needs question costs about 15 ms per claim even when only one need row lacks. Section 3 of the contract says "as without the question".

**3. The two reading doors of the desk stall after five calls in one session. This is older than piece 24, and only a filled table shows it.** On the full desk (200,000 entries, out of 1.05 million entries across all desks):

| Door, call by call in one session | Calls 1–5 | Calls 6–8 |
|---|---|---|
| `desk_read` | 226–287 ms | killed at the 15 s timeout |
| same, with `force_custom_plan` | 227–267 ms | 227–233 ms |
| `desk_headlines` (`open_item`) | about 91 ms | about 650 ms |

The door at 8e8943d2 behaves the same way. Run as a prepared statement with the generic plan, the walk estimates 12 rows and was cancelled after 60 s (walkplan.md). An earlier call that went generic ran for more than 120 s while holding the job's row.

Cost: a master working on a big desk stalls for minutes, and the job's row is held the whole time.

**4. The client card is 3.5 times slower than the contract says.** At 26,005 names in force, `fn_client_card` takes 70.55 ms; section 3 of the contract says 20. A whole birth for that client takes 74.44 ms. Of that, `fn_memory_in_force` is 40 ms and the sort is 19 ms (card.md).

During that time `job_open` holds the source's row (line 97) or, for his orders, the CEO principal's row (line 106). So every birth through the same mailbox, and every one of his orders, would queue behind it. That queueing is read from the code, not measured.

**5. A deal's end time can be stamped earlier than a birth it actually came after.** In the mixed minutes, 25 and then 13 births have `deal.ends_at ≤ born_at`, by up to 0.06 ms. In none of them was the birth born after the ender's statement had finished.

The cause: `update os.deals set ends_at = clock_timestamp()` reads the clock before it waits for the row the birth holds. The record then says a job was born on an ended deal, and the contract's own check would flag it. The door that later ends deals must take the row first and read the clock after.

**6. The "empty list is closed" rule can be broken by the owner.** A signed version that has no needs and no job pinning it can be deleted and inserted again with the same id. It then takes a need in a later transaction ("NEEDS TAKEN", signed.md). `os.books` has no guard against deletion; `jobs_book_fkey` protects only a version that a job pins.

Every other ordinary rewrite left the version's needs closed:
- update with no change, or `set signed_in = signed_in`;
- `insert … on conflict do update/do nothing`;
- `merge`;
- `set signed_in = pg_current_xact_id()` and `on conflict … set signed_in = excluded.signed_in`, both refused by `fn_fixed`;
- in the signing transaction, savepoints: needs taken, as intended.

**7. `needs_sweep` can raise an error instead of answering.** It raised `OS001 … job_transition: job.need_unmet` 3 times in round 1 and 2 in round 2. This happens when a tool is taken back between the sweep's own reading and the move. The contract lists only `nothing`, `again`, `resumed` and `waits` as answers. (The claim raising `job.need_unmet`, 1 and 5 times, is what the contract says.)

## Tables

**Births at 220,010 births standing.** The client had 5 front entries and 50 names. Each call was in begin/rollback, median / worst of 20 after 3 warm, in ms.

| | auto | generic | custom |
|---|---|---|---|
| Client's message, 1 / 3 / 20 parts | 4.36 / 5.50 / 13.34 | 3.60 / 4.44 / 11.70 | 6.60 / 8.72 / 27.44 |
| His order on a deal, 1 / 3 / 20 | 4.30 / 5.37 / 13.21 | 3.50 / 4.36 / 11.63 | 6.39 / 8.51 / 27.05 |
| Company's own, 1 / 3 / 20 | 3.27 / 3.90 / 11.81 | 2.59 / 3.46 / 10.56 | 4.98 / 7.11 / 25.05 |
| Redelivery: message / order / own | 0.18 / 0.19 / 0.17 | 0.17 / 0.17 / 0.17 | 0.39 / 0.30 / 0.30 |

The lookup of a repeated birth uses its index under the generic plan: a BitmapOr over `job_births_source_key`, 0.12 ms, for both a client's message and his order. The choice of the master over 20,019 open jobs takes 1.47 ms (an index-only scan of `jobs_open_idx`).

**Claim and sweep** (median ms):

| Versions | Lacking rows | seat claim | studio claim (warm session) | sweep: nothing / resume / wait |
|---|---|---|---|---|
| 5 | 1 | 48.65 | 19.07 | 2.19 / 2.56 / 2.70 |
| 100 | 49 | 49.81 | 20.60 | 3.92 / 4.31 / 4.44 |
| 2,000 | 1 | 48.96 | 19.13 | 2.44 / 2.99 / 3.16 |
| 2,000 | 999 | 84.17 | 57.05 | 36.77 / 37.33 / 37.25 |

**Client card** (all bodies 7,982 characters or fewer, so within the 8,000 limit):

| Names in force | Card ms | Birth ms |
|---|---|---|
| 0 | 0.26 | 3.90 |
| 5 | 0.36 | 4.12 |
| 55 | 0.84 | 4.54 |
| 2,005 | 6.55 | 9.94 |
| 26,005 | 70.55 | 74.44 |

With control-character fronts, only the first front's body fits (fronts whole: T F F F F). At a job's start, the card's body was handed at 20,000 and at 24,000, also beside a 200,000-character brief.

**Desk, new doors beside the old ones** (median ms, the old figure in brackets):

| | 20,000 | 24,000 | check's slice |
|---|---|---|---|
| Ordinary desk, card 7,979 characters | 6.16 (6.01) | 6.17 (6.00) | 5.21 (5.18) |
| Full desk, custom plans | 232 (231) | 231 (225) | 5.40 (5.21) |

So the two new kinds cost about 0.1–1 ms more on the owner's slice in these runs, and `desk_headlines` costs +0.1–0.2 ms. On the ordinary desk the card's body is left out of the slice at 20,000 but handed at 24,000.

**Mixed minutes, 12 sessions:**

| | Round 1 | Round 2 |
|---|---|---|
| Births | 9,861 | 5,165 |
| Redeliveries answered `again` | 322 | 157 |
| Deals ended | 2,356 | 1,590 |
| Claims taken / runs ended | 1,515 / 1,513 | 2,202 / 2,199 |
| His acceptances | 5,723 | 4,113 |
| Sweep: resumed / waits | 2,567 / 5,007 | 1,652 / 2,861 |
| Tools given / taken back | 196 / 198 | 198 / 196 |
| New versions signed | 86 | 86 |

Errors other than those in points 5–7: one `job.no_such_move` from my own waiting worker. There were no deadlocks in either round.

Checks over the rows, all zero in both rounds:
- deals with two jobs;
- jobs without a birth;
- jobs without their brief, terms or first parts;
- client's jobs without a card;
- a part started while its job was waiting;
- a job moved out of a wait other than a need by the sweep;
- a need wait without its alert.

Runs started while a tool was taken back, judged by commit times: in round 2, 0 definite and 3 ambiguous (within 50 ms of a tool change); in round 1, 9 ambiguous, and the definite test was not yet written.

## What I could not measure

- The plan PL/pgSQL actually used inside `job_open` in auto mode. Loading `auto_explain` was refused (42501); I forced the generic plan instead.
- The CEO-row and mailbox queueing of point 4 under concurrent load.
- Rows from the `realtime` broadcasts.
- The other doors that read the desk under the generic-plan trap. Only `desk_read` and `desk_headlines` were probed.
- The fixes in points 1–2 and in point 3 (`force_custom_plan`) were tried only on the bench, not against the tests.
- Background commands were blocked by a hook, so long work ran in foreground pieces of under three minutes.