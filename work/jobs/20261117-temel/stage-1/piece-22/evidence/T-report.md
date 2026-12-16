# Bench hand T, piece 22: what PostgreSQL and the bench showed

Everything below the bench line was measured on PostgreSQL 17.6. I changed no file in the repository; the untracked files under `piece-22/` were not written by me. I reused `own.sh` and `eng.sh` after reading them; neither prints a credential. The scripts are in `/tmp/t-hand-p22/sql/` and `/tmp/t-hand-p22/js/`, raw outputs are in `/tmp/t-hand-p22/*.out`, and the running log is `/tmp/t-hand-p22/REPORT.md`.

**Bench:** status was `INSTANCE_ABSENT` before I started. Then `INSTANCE_UP sysid=7719783630474383399`, `CHAIN_GREEN applied=17 standing=17 functions=22 reference=4`, `LOGINS_SET logins=4`. At the end, `INSTANCE_DOWN`, and status said **`INSTANCE_ABSENT`**.

I built the three tables by hand from decisions 1 to 5, as the installer with `set local role os_owner` (`sql/tables.sql`). The server took all of it, including `runs_job_part_id_key` and both line keys over the generated columns. Runs were reached through `engine_start` and `run_claim` as `os_engine`. I added a scratch schema `tb` (a helper plus `pgrowlocks`) and rough doors (`sql/doors.sql`). The rough `desk_read` is a simplified slice, not decision 9's walk.

## T-a: the line
- **Is the key taken:** yes. `desk_entries_replaces_fkey … REFERENCES os.desk_entries(job_id, kind, number, stands_open) ON DELETE RESTRICT`. All six keys of `desk_entries` have `confdeltype = r`.
- **Successor of a closing entry:** 23503 from `desk_entries_replaces_fkey`, `(…, decision, 2, t) is not present`.
- **Another kind:** 23503 from `replaces_fkey`.
- **Another job:** 23503 from `replaces_fkey`. Because `job_id` is part of the key, a number can only name an entry on its own desk.
- **Itself, two replacing each other in one statement, a younger one:** each 23514 from `desk_entries_older_check`.
- **A second replacer, or closing an entry twice:** 23505 from `desk_entries_replaces_key`.
- **`desk_entries_replaces_part_fkey` with a part:** a note moved to another addressee, or one part's result replaced by another part's result: 23503 from `replaces_part_fkey`.
- **Without a part:** a decision replacing a decision is accepted (the key stays silent).
- **I dropped `older_check` in a rolled-back transaction:** "itself", a loop of two and a younger replacer were all accepted (00000). That one check alone holds "never loops, only older".
- **RESTRICT, with the keeper switched off (rolled back):** deleting a replaced entry gets 23503 "still referenced". Deleting #11 and writing it back under the same key in one statement also gets 23503. With the key made NO ACTION, the same statement returned 00000 and #11 came back with other words.
- **Finding (decision 6 table, row `note`; decision 3 "one note in force from one part to another"):** a note written by part P3's run, replacing a note written by P1's run (both addressed to P2), was **accepted**. `replaces_part_fkey` holds the addressee (`part_id`), not the author (`from_part_id`). No key holds "a run of the part that wrote it"; only the writing door does.

## T-b: the checks
**Checks that can answer unknown.** I evaluated the natural spellings over a grid of 2,592 rows covering the nullable columns.

| Check, natural spelling | Rows unknown | Spelling that cannot answer unknown |
|---|---|---|
| `replaces < number` | 1,152 | `replaces is null or …` |
| run check with `from_part_id = part_id` / `<> part_id` | 144 | `is not distinct from` / `is distinct from` |
| body `body ~ …` | 540 | `body is null or …` |
| inputs words `char_length(place) …` | where `place` is null | `place is null or …` |
| reads shape `budget >= 0` and the like | 3 | `coalesce(…)` |
| `part_check`, `closes_check` | 0 | already safe as written |

- In the run check, 96 of the unknown rows hide a refusal. All 96 are also refused by `desk_entries_part_check`, so the table never takes them, but only because that other check stands.
- None of the other unknown rows hides a refusal. They still break decision 5's sentence "every check is true or false and never unknown".

**The characters.** The bench database is ICU `en-US`. The company's database locale provider is **UNVERIFIED**.
- `[[:cntrl:]]`: catches tab, LF, CR and U+0085 in every collation I tried. It never catches U+00A0, U+200B, U+2028 or U+FEFF.
- `\s` / `[[:space:]]`: catch U+00A0 and U+0085 under ICU and `pg_c_utf8`, but **not** under libc `en_US.utf8`, `C.utf8` or `C`. U+2028 is caught everywhere except under `C`. U+200B is never caught.
- `btrim` with no second argument: cuts only U+0020.
- Turkish letters: never matched by any class. `repeat('ı',200)` is taken; 201 is refused.

**The headline check as I built it** (`[[:cntrl:]]` plus `^[[:space:]]|[[:space:]]$`):
- Accepts U+2028 inside a headline, which breaks "one line".
- Accepts a headline that is only U+200B.
- With the column made libc in a rolled-back test, it accepts U+00A0 at the end. It also accepts a body that is only U+00A0, which ICU refuses.

**A spelling that holds the sentence the same way in every collation** (`sql/tb2.sql`):
- Control characters: `!~ '[\u0001-\u001f\u007f-\u009f\u2028\u2029]'`.
- White space at either end: `^[…]` and `[…]$` over the Unicode White_Space set `\u0009-\u000d\u0020\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000`.
- It still accepts U+200B and U+FEFF; they would have to be named too.

## T-c: the answers' names
- **Refused unquoted:** only `position`. `returns table (…, position …)` fails with **42601 syntax error at or near "position"**; `position` is a keyword that cannot be a function or type name. `after` is an unreserved keyword and is accepted as an argument. The other 27 names are not keywords.
- **The other four doors** (`desk_write`, `fn_desk_write`, `desk_open`, `desk_headlines` apart from `position`) were created with every name unquoted.
- **How they print:** `pg_get_function_result` gives `TABLE(section text, "position" integer, …)`. The argument lists print bare, `after` included. `foundation:chain snapshot` (exit 0) carries exactly these texts on lines 762 to 799.
- **House-form judgement, its query run by hand:** all five rough doors are "in the house form". It judges by `regprocedure`, so names play no part.
- **Collisions inside a plpgsql body:** created without complaint, then **42702 "column reference … is ambiguous"** at the first call. Seen with `select headline from os.desk_entries`, `where r.section = section` and `returning desk_at`. Qualified forms work (`e.headline`, `desk_headlines.section`). An INSERT column list is not ambiguous. Unquoted `position := 1` and `now := 2` are accepted inside plpgsql, and `now()` still calls the function.
- **Names that collide with table columns:**
  - `kind`, `headline`, `body`, `replaces`, `closes`, `written_at`: `desk_entries`.
  - `entry`: `desk_inputs` and `desk_reads`.
  - `place`, `why`: `desk_inputs`.
  - `section`, `desk_at`, `left_out`, `budget`: `desk_reads`.
  - `outcome`: `runs`, `run_attempts`, `tool_calls`.
  - No collision: `whole`, `now`, `ended`, `part`, `from_part`, `replaced_by`, `inputs`, `places`, `reasons`, `run`, `job`, `actor`, `request`.

## T-d: the desk's count
The rough `desk_write` reads the number as max+1 after holding the job's row. 200 writes per session, each its own transaction.

| Case | Taken | Numbers | Gaps / doubles | Time per write (ms) | Lock waits seen |
|---|---|---|---|---|---|
| One session alone | 200 | 1 to 200 | 0 / 0 | median 1.68, max 5.21 | none |
| Five at once | 1,000 (all 00000) | 1 to 1000 | 0 / 0 | median 8.44, p95 10.39, max 21.41 | 713 of 715 samples, at most 4 waiting at once |
| Five at once, every fifth rolled back | 800 committed | 1 to 800 | 0 / 0 | — | — |

A rolled-back write leaves nothing:
- Its number is handed out again: the rolled-back calls were given `[21,21,21,21,21,41,41,41]`.
- No desk row is left.
- No "look" is left: 812 messages for 800 entries, the same surplus of 12 as the round without rollbacks.

## T-e: what the reading doors' lock on the job costs
Five readers on job E, each doing one slice and five opens per loop for 8 seconds, while a sixth session claims every 30 ms. Another job, O, also has ready parts.

| Reading door | With the job's row (ms) | Without it (ms) |
|---|---|---|
| `desk_read` | median 11.19, p95 14.68, max 23.79 (715 calls) | median 3.43, max 14.63 (2,467 calls) |
| `desk_open` | median 8.64, max 22.46 | median 2.20, max 13.65 |

- With the lock the readers did 3.4 times fewer reads in the same 8 seconds, because they queue behind each other on the job's row.
- With the lock, **228 of 230 claims went to the other job** (median 4.80 ms). Without it, 231 of 231 went to E.
- **E's own ready parts were almost never claimed while it was being read** (2 of 230). This is measured; that it would happen in real use is my conclusion.

When E is the only job with ready parts:
- With five readers on it, the claim was `taken` 187 times (median 12.2, max 31.7 ms), never `again`.
- One reader holding the row for 3 s: the claim answers `again` after **1,004 ms**.
- One reader holding it for 400 ms: the claim is `taken` after **311 ms**.

## T-f: size
Desk A has 200,000 entries, a plan replaced 5,000 times, and 30,002 entries in force. Desk B has 20,000 entries, all in force. Only the keys' own indexes stand; times are warm, three runs.

| Question | Desk A | Desk B |
|---|---|---|
| Everything in force | 35 to 37 ms (seq scan, hash anti join; 42 ms under EXPLAIN) | 6 to 7.6 ms |
| The plan in force, asked as a set | 15 to 16 ms | — |
| The plan in force, asked `order by number desc limit 1` | **0.034 ms** | — |
| Last of a line from its first entry (5,000 steps) | 6 to 7.6 ms | — |
| Page of fifty of everything in force, deep | 15.7 to 16.6 ms (13.3 after VACUUM) | 0.17 ms |
| Same page with the bound repeated on the replacer (`s.replaces > 190000`) | **0.109 ms** | — |
| Page of fifty of one section by its position | 37 to 89 ms (EXPLAIN 41 ms) | 9 to 10.6 ms |
| One write | 2 to 3 ms | 1.5 to 2.4 ms |

- **"Everything in force"** is linear by nature; no index makes it shorter.
- **The plan as a set** uses a bitmap on `desk_entries_line_key` plus a scan of all replacers. Asked for the newest one only, it becomes an index scan backward plus one index probe.
- **The deep page on A** is slow because a merge anti join reads all 128,476 entries of `desk_entries_replaces_key`. Saying the bound on the replacer too makes it 0.109 ms.
- **The section page by position** is linear: the position is a count, and no key's index gives a count.
- **Where it was slow, the form of the query fixed it, not a new index.** Whether any index would help the section page is UNVERIFIED.
- **Not measured:** decision 9's real slice on these desks.

## T-g: locks
**Row locks each door holds just before commit** (seen with `pgrowlocks`):

| Door | Job's row | Run's row | Key Share taken by the keys |
|---|---|---|---|
| `desk_write` | No Key Update | No Key Update | `os.principals` (actor); `os.parts` (own part for a result, the **addressee's** part for a note); the replaced `os.desk_entries` row |
| `desk_open` | No Key Update | No Key Update | the opened `os.desk_entries` row |
| `desk_read` | No Key Update | No Key Update | nothing else |
| `run_renew` | — | the run's row only | — |

The keys' own Key Share on `os.jobs` and `os.runs` does not appear as a separate lock: the same transaction already holds those rows For No Key Update, which covers it.

**Lock order:** an owner session held the run's row for update. `desk_write`, `desk_read`, `desk_open` and `run_end` each waited on the run while **already holding the job's row**. With the job's row held, they waited holding nothing. So it is the job's row, then the run's, every time. The order inside `engine_sweep` and `run_claim` I read from their text (`engine_sweep.sql:32,63,68,109`, `run_claim.sql:67,77`); I did not probe it.

**Six sessions on one job for 60 seconds** (write, read, renew, run_end, sweep with 29 forced looks, claim):
- **0 deadlocks (40P01) and 0 refusals of any code.**
- 8,554 writes, 8,552 reads and opens, 10,192 renews, 791 `run_end`s.
- 4,658 sweeps, which ended 265 runs as lost.
- 2,446 claims.
- The desk reached 8,584 entries, numbered 1 to 8,584 without a gap or a double.

## T-h: truncate as the owner
Each statement ran in a transaction that was rolled back.

| Statement | Answer |
|---|---|
| The three tables, `desk_entries` listed first | **23001** `os.fn_keep: os.desk_entries keeps what is written: TRUNCATE is refused` |
| The same three, `desk_reads` listed first | 23001 naming `os.desk_reads` — the keeper of the first table listed speaks |
| `desk_entries` alone | **0A000** `cannot truncate a table referenced in a foreign key constraint`, `Table "desk_inputs" references "desk_entries"` — **the key speaks before the keeper**, even though `desk_inputs` was empty |
| `desk_entries` alone, `cascade` | cascades to both, then 23001 naming `desk_entries` |
| `desk_inputs` alone, `desk_reads` alone | 23001, each naming its own table |
| The installer without `set role` | 42501 permission denied |

## Measured, and only concluded
- **Concluded, not measured:**
  - In T-d, the waiting is about 6.8 ms (median five at once minus median alone).
  - In T-e, the busy job's parts going unclaimed would also happen in real use.
  - Decision 5's "no index beside the ones the keys bring" sits beside decision 3's three partial unique indexes; I read that from the text.
- **Not measured:**
  - The company's database locale provider.
  - The real `desk_read` slice (decision 9) under load and at size.
  - The lock order of the sweep and the claim, probed directly.
