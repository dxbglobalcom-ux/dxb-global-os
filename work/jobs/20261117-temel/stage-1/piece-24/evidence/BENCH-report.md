# Piece 24: what the bench showed

## First part: the draft that had the party in the key

Piece 24 bench report (PostgreSQL 17.6). Every figure here is from the **second version of the contract**: `party_id`, the party lock and `jobs_open_idx`. The change arrived before I built anything, so nothing was measured on the first version.

The bench went `status` INSTANCE_ABSENT, `up`, `chain up` (CHAIN_GREEN applied=19 standing=19 functions=33 reference=5), `logins`, then `down` (INSTANCE_DOWN), and `status` now says **INSTANCE_ABSENT**. I changed no repository file. `git status` over `db foundation piece-24` shows only the lead's untracked `piece-24/` folder. My scripts are in `/tmp/b24/`.

Before the file I seeded rows like a running company: 3 companies, 5 clients, contacts, authorities, 3 mailboxes, 4 agents with principals, 3 types, 2 books with a `book_tools` row, and one job. Then I applied my rough `0020` (`/tmp/b24/0020.sql`) as one transaction under `set local role os_owner`.

## Where a fact breaks or underspecifies the contract (number 8)
1. **A source key of 998 characters is refused when the characters are four-byte** (`t03-bigkey.sql`). The unique index has a size limit:
   - 998 × U+1F600 repeated is TAKEN, because it compresses.
   - 998 random four-byte characters: `54000 index row size 4016 exceeds btree version 4 maximum 2704 for index "job_births_source_key"`.
   - 680 random four-byte characters (2,720 bytes) are refused; 660 (2,640 bytes) are taken.
   - The fix: a byte limit (`octet_length(source_key) <= 2600` or lower) or a unique over a digest. The constraint form `unique nulls not distinct (...)` has the same limit.
2. **`deals_fixed` with `end=ends_at` refuses an end in the future.** An insert with `ends_at = now() + 1 year` gave `os.fn_fixed: the end ends_at of os.deals is written when it takes effect, never ahead`. So a deal cannot carry its agreed end at signing; `ends_at` can only say "it has ended". The contract should say which it means.
3. **The desk checks that must be said again are not named.** Without them the server refuses the new kinds, by the standing lists in `0018`:
   - `desk_entries_kind_check` and `desk_entries_run_check`: add terms and card to the kinds with no run.
   - `desk_entries_body_check`: terms needs a body; card may be empty. With my rewrite an empty card was TAKEN.
   - `desk_reads_shape_check`: the sections list.
   - With my rewrite, a terms entry with a run was refused at `desk_entries_run_check` and a second terms at `desk_entries_one_terms_idx`.
4. **Names the contract does not give.** The server makes:
   - `job_type_part_needs_job_type_id_place_fkey` (42 characters), `job_type_part_needs_job_type_id_needs_place_fkey` (48), `job_type_part_needs_check`;
   - the `job_type_parts` checks: I invented `_place_`, `_rule_`, `_seat_`, `_spec_` and others;
   - `principals_contact_id_key` for the unique on `contact_id`.
   - `job_births_source_key` can be an index or a constraint, and the server takes both. The catalogue differs: the index form has no `pg_constraint` row. The contract must say which.
   - No name is over 63 characters.
5. **"Not blank" is locale-dependent.** `output ~ '[^[:space:]]'` under the database's en_US collation refused an output that is only a no-break space (U+00A0); under `collate "C"` it would pass (piece 23, b). Spell it with the desk's explicit character class.
6. **The terms text.**
   - It must be `json_build_object(...)::text`. `jsonb_build_object` reorders the names to `{"due": , "done": , "value": , "budget": , "output": , "measure": , "assumptions": }`.
   - The exact bytes are `{"output" : "A site", ..., "assumptions" : ["a","b"]}`: space-colon-space between name and value, and no space after commas inside an array. Tests must spell these bytes.
   - `budget` sent as `''` comes out as `""`, not null. The contract does not say which the door must refuse.
   - The due date's form:
     - fractional seconds are cut (`59.9999` gives `59`);
     - 44 BC prints as `0044-03-15T12:00:00Z`, the same as AD 44;
     - year 10000 prints `10000-01-01T00:00:00Z`.
   - The contract should bound `due_at`, for example to years 1–9999.
7. **The master's tie-break, "then the smallest id"**: the agent's id or the principal's? Two builders would differ.
8. **"Later than the server's clock" and "signed later than now"**: `now()` (start of the transaction) or `clock_timestamp()`? I used `clock_timestamp()`.
9. **A contact moved to another party, while an authority stands**: `contact_authorities_contact_fkey` (23503) speaks, not `contacts_fixed`. The key's trigger name, `RI_…`, sorts first. For a contact with no authority, `contacts_fixed` speaks. Case G must say which.
10. **Facts for the writer.**
    - `pg_catalog.nullif` does not exist, like `coalesce` (42883 when the line runs).
    - After the change the column order of `book_tools` is `(book_id, tool_id, seat_role_id)`. My own insert without column names failed at `book_tools_tool_id_fkey`.

## 1. Tables, keys and refusals
- **The rows standing when the file runs.**
  - With a `book_tools` row standing, the file's own block refuses (`0020: a book names a tool…`).
  - Without that block, the server answers `column "seat_role_id" of relation "book_tools" contains null values`.
  - After emptying `book_tools`, the whole file applied over the rows. It includes the four tables, `principals_stands_for_check` and `principals_fixed` said again, `contacts_fixed`, `contact_authorities_contact_fkey` again with RESTRICT, `contact_authorities_person_key`, `channel_uses_channel_key`, `jobs_given_key`, `jobs_open_idx`, `book_tools` with its new key, `book_tools_kept`, `book_tools_used` and `job_births_kept`.
- **`job_births`, one wrong row per key, written by the owner** (`t02-keys.sql`). Each row differs from an accepted control row (both controls TAKEN) in one value. The one constraint named speaks:
  - `job_fkey`, `job_own_fkey`, `job_client_fkey`, `given_fkey` (wrong giver, and wrong `came_through`), `deal_fkey` (deal of no row, and another client's deal), `use_fkey`, `channel_fkey`, `authority_fkey`, `contact_fkey` (another contact, and another party), `giver_fkey`: each 23503.
  - `deal_key` and `source_key` (also his order with the same key twice): 23505.
  - `commission_check`, `outside_check` (party empty; his order with a use), `source_check` (empty, a line feed, 999 characters), `times_check` (said after born; `-infinity`): 23514.
  - A value given for the generated `own`: 428C9. An UPDATE: `os.fn_keep` refuses it.
  - I did not prove "alone" by testing each other key separately. It holds by construction.
- **Other rules** (`t15-misc.sql`):
  - `principals_stands_for_check` refuses an external with a login, an external without a contact, and an agent naming a contact.
  - A second principal for one contact, and changing a principal's contact: `principals_contact_id_key`.
  - Deleting a contact that has a principal: `principals_contact_fkey`.
  - `deals_words_check`, `deals_times_check` and `deals_client_fkey` speak as named. Changing a deal: `fn_fixed`. Deleting one: `fn_keep`. Removing a book need: `fn_keep`.
  - No check here can answer unknown while its NOT NULL columns hold. The ones that could take empty columns are written as `case` or equality.

## 2. A whole birth in one transaction, then a fault after each step (`t01-birth.sql`, `t06-faults.sql`)
- **The order of events for a site deal** (3 parts): `job.opened`, `part.opened`, `part.ready` (taken while the job is still `received`), `part.opened` ×2, `job.routed`. Desk entries 1 to 6: brief, terms, card, then the three specs.
- **A logo deal whose master lacks the tool** goes routed then waiting, and only `job.waiting` carries an alert (1).
- **A fault planted after each of the ten steps** (logo deal), then after steps 8 and 9 (site deal): principals, jobs, births, events, alerts, desk, parts, dependencies and `realtime.messages` are all unchanged (`11|8|7|38|4|31|13|6|76` before and after). The same two calls then were born (`12|10|9|49|5|41|17|8|99`).
- **The events sequence went 65 → 103**, so rolled-back births leave gaps in the event numbers.

## 3. Two sessions at once (`t07-race.mjs`, `t08-race.mjs`)

| Case | The second, while the first is open | Its answer |
|---|---|---|
| Same contact, channel and key; first commits / rolls back | waits on the first (transactionid) | `born=false` 5.9 ms after / `born=true` |
| Three at once | B waits on C, C on A | A born, B and C `born=false` |
| **Clients c01 and c02, key 42, one channel** | **does not wait** (idle, nothing blocks it) | born; two jobs |
| Two messages on one deal: two contacts of one party, two channels | waits (at the party) | `birth.deal_has_a_job`; after a rollback, born |
| His order and a client's message on one deal | waits (at the deal: the first locks differ) | `birth.deal_has_a_job` |
| Two births that first need K7's principal, two channels, two deals | waits | born; K7 has **1** principal |
| One contact on two channels and two deals | waits | born |
| Deal end first, then a birth / end rolled back | waits | `birth.no_commission` / born |
| Birth first, then the deal's end | the end waits | end ok; the job stands |
| `book_tools` insert first, commits / rolls back | the birth waits | born `waiting/need` / born `routed` |
| Birth first, commits / rolls back | the insert waits | `23001 os.fn_book_used` / taken |

**The mixed minute, six sessions** (`t14-mixed.mjs`, 60.3 s): two birth sessions (c01 with some of his orders, and c02), deal ends running backwards through the same deals, claims, sweeps, and his acceptances through `authenticator` with his claims.
- **Deadlocks 0 → 0.** 4,000 births at median 5.21 ms, p99 57.67 ms. 25,741 acceptances at median 2.08 ms. 34,293 claims (2,221 taken). 14,461 sweeps. 3,999 deal ends.
- **No deal has two jobs, and no job was born after its deal ended.**
- All 1,945 refused births were on deals that had already ended. My regular expression lost the rule's name, so that these were `birth.no_commission` is UNVERIFIED.
- **The only waits seen:** births on each other, as `Lock:object` (12 samples, a commit lock, probably the `NOTIFY os_wake` the job's routing sends; inferred, not traced), and a deal end on a birth (2 samples).
- His sign-in was bound by hand on the bench (`principals.sign_in`), not by `foundation:instance ceo`.

## 4. Costs (`t09-claim.mjs`, `t10-sweep.mjs`, `t12-birthcost.mjs`)
Medians of 9 calls on lane `machine`, each rolled back.

| Routed jobs | Claim, no needs test | Needs test via `fn_job_lacks` | Needs test inline | All lack: via function / inline |
|---|---|---|---|---|
| 1 | 2.36 ms | 2.18 ms | 1.95 ms | 0.53 / 0.55 ms |
| 1,000 | 3.20 ms | 11.21 ms | 5.12 ms | 8.63 / 2.44 ms |
| 20,000 | 25.96 ms | 173.77 ms | 68.93 ms | 174.57 / 46.55 ms |

- **The claim without the needs test raises `job.need_unmet` on every call** once a lacking job comes first. One lacking job stops the whole lane, so the test is required, not an optimisation.
- **A whole birth** (site type, 3 parts, 6 entries): median 5.04 ms for a client's message (n 85), 4.79 ms for his order (n 60), 1.31 ms for a redelivery.

`needs_sweep` and the choice of the master:

| Jobs standing | Sweep, index stands | Sweep, index dropped | Master, index stands | Master, index dropped |
|---|---|---|---|---|
| 20,028 open | 145.66 ms | not measured | 1.70 ms | 2.76 ms |
| 20,028 open + 180,000 ended | 146.85 ms | 162.51 ms | 0.74 ms (index-only scan) | 29.89 ms |
| 28 open + 200,000 ended | **0.70 ms** | 19.33 ms | 0.23 ms | 34.06 ms |

- **The index removes the cost of ended jobs.** The sweep still costs about 7 ms per 1,000 routed jobs, because it calls `fn_job_lacks` once for each, on every look. The lacks test written inline would cut this, as it did for the claim.
- **`fn_book_used` scans the jobs** (no index on `book_id`): 12.9 ms per need row with 200,028 jobs.

## 5. The terms text (`t05-json.sql`)
Under four sessions with different `TimeZone`, `DateStyle`, `lc_time`, `lc_numeric`, `lc_monetary`, `extra_float_digits` and `IntervalStyle`, the terms text had **one md5**: `51b559671162f547fa5996ec1ba81f59`. The order of the names is kept.

A raw `timestamptz` placed inside `json_build_object` changes with the session's time zone (`+13:45`, `-03:30`). So the due date must go through `to_char(due_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')`.

`lc_messages` could not be set (`permission denied to set parameter`), so it was not measured.

## 6. The slice arithmetic (`/tmp/b24/walk.py`)
I walked piece 22's decision 11 with terms after the brief and the card after the plan, all sheltered, and 23 check notes sheltered. 6,000 desks (a third of them the fullest) at budgets 20,000, 24,000 and 400,000.
- **No sum over the budget.** At most 69 sheltered rows × 280 = 19,320, which is under the smallest A of 19,400. At most 7 sections lose rows, so the 600 stands.
- **The control holds too:** with 25 notes kept, 2,000 sums break, the worst 20,440, from 71 rows (19,880).

## 7. The giver's words (`t04-words.sql`, `t04b-words.mjs`)
200,000 characters (245,161 bytes) with leading blanks, CRLF and LF, a tab, and characters outside the Basic Multilingual Plane went through `fn_desk_write` (the brief) and came back byte for byte. The md5 matched both from SQL and through the node client. The source key: see number 8, item 1.

## What I could not measure
- `desk_read` and `desk_headlines` with the two new sections: not built; only the walk in 6.
- `fn_client_card` in piece 23's front order, and its cases: built roughly, ordered by kind.
- `fn_part_open`'s step-by-step refusals (case P).
- The data API.
- `lc_messages`.
- Every door is my rough build (`/tmp/b24/f0*.sql`), not the contract's code.

## Files
- **Read whole:** `piece-24/SPEC.md` (first version; then its changed decisions 2, 3, 4, 5, 6, 12); `the-chain.md`; piece 23's `BENCH-report.md`; `db/schema/0008` to `0019`; and in `db/functions/`: `fn_event`, `fn_look`, `job_transition`, `part_transition`, `run_claim`, `fn_desk_write`, `desk_read`, `fn_memory_in_force`, `fn_memory_last`, `broadcast`, `fn_actor`; piece 22 `evidence/slice/sheltered.py`.
- **Read in part or searched:** piece 22 `SPEC.md` lines 215–294 and a grep for decision 11; `engine_start.sql` (head); `foundation/bench/src` (a grep for connection); `/tmp/b23/25-run.sh`, `lib.mjs`, `38-mixed.mjs`; a grep of `db/functions` for row locks.

## Second part: the settled text

Piece 24 bench report: final pass, on the settled contract (PostgreSQL 17.6)

Figures marked **[settled]** are from this pass: `os.message_sources`, the lock on the source's row, `fn_book_signed`, the needs asked per book, the new slice order. Figures marked **[v2]** are from the earlier pass, when the party was in the key. I kept only v2 figures the settlement does not touch, and dropped what it overtook: the channel lock, `fn_book_used`, the 998 characters, the per-job claim test.

The bench went `status` INSTANCE_ABSENT, `up`, `chain up` (CHAIN_GREEN applied=19 standing=19 functions=33 reference=5), `logins`; at the end `down` (INSTANCE_DOWN), then `status` **INSTANCE_ABSENT**. `git status -- db foundation` is empty; I changed no repository file. Everything I built is in `/tmp/b24/`: the settled file is `0020v3.sql`, the doors are `f10` to `f14`, the tests `t20` to `t26`.

## Still open: the lead decides these
1. **`fn_book_signed` can be got round in a later transaction** (`t20-signed.sql`, case G7). That transaction rewrites the book's row with its own values (`update os.books set path = path`). `books_fixed` lets that pass, the row now carries this transaction's `xmin`, and the new need is **TAKEN**: `G7 after a no-op update of the book: needs|2`. Two ways to close it:
   - refuse every UPDATE of `os.books` (`books_kept` before update, delete and truncate; every column is already fixed);
   - or store the signing transaction's full id on the book and let the guard read that, not `xmin`.

   Taking the row `for update` alone is still refused (G7b, `23001`).
2. **The guard has no time bound, unlike `fn_moved`.**
   - The raw `xmin` survives `vacuum (freeze)` (1263 before, 1263 after).
   - A full id computed into the future makes `pg_xact_status` raise `22023 transaction ID … is in the future`.
   - So after about 2³² transactions, an old book's `xmin` could raise 22023 instead of 23001, or match a running transaction and be taken. `fn_moved` avoids this with its 24-hour bound on the event; `books` has no time column. The second fix in item 1 closes this too.
3. **"A second birth waiting for the first and reading anew" depends on how the principal is inserted** (`t24-race.mjs`, e1 and e2). Two births need one contact's principal, through two sources:
   - a plain insert after a read gives the second `23505 principals_contact_id_key`;
   - `insert … on conflict (contact_id) do nothing`, then a read, gives `born`, and the contact has one principal.

   The contract should name the second spelling.

## 1. The whole file on the server [settled]
- **The file applies whole over the running company's rows** (`v3-apply.sql`): principals of every kind, contacts, authorities, uses, a job. That includes `message_sources` with its keys, unique, fixed and kept; `channels_fixed`; `deals_scope_key` on four columns; `jobs_given_key` on four; `job_births` with `job_type_id`, `source_id`, `digest` and the `num_nonnulls` = 7 or 0 check; `book_tools` with `seat_role_wall`, `tool_reach`, `book_tools_wall_check`, `book_tools_signed` and `book_tools_kept`.
- **With a `book_tools` row standing**, the file refuses itself.
- **The new keys, one wrong row each** (`t22-keys.sql`; the control row is TAKEN):
  - a source of another channel, or of no row: `23503 job_births_message_source_fkey`;
  - a job of another type: `job_births_given_fkey`;
  - a deal of another type: `job_births_deal_fkey`;
  - a digest in upper case, or of 63 characters: `23514 job_births_digest_check`;
  - an empty digest: `job_births_outside_check`;
  - a key of 1,001 bytes: `job_births_source_check`.
- **A key of 1,000 bytes** (250 random four-byte characters) is **TAKEN**: the index's limit is no longer reached.
- **The other keys** are unchanged and each spoke alone at its name [v2].
- **The book's keys:** a need for an unwalled seat with a machine's tool gives `book_tools_wall_check`; a wrong wall, `book_tools_seat_role_fkey`; a wrong reach, `book_tools_tool_fkey`.

## 2. The guard: one transaction, a savepoint, a later transaction [settled] (`t20-signed.sql`)

| Case | Answer |
|---|---|
| Book and need in one transaction | taken |
| Need inside a savepoint after the book | taken |
| Book inside a released savepoint (`xmin` 1267, the top transaction 1266), need after it | taken |
| Book and need in nested savepoints | taken |
| Rolled back to the savepoint | 0 books, 0 needs |
| A later transaction; also onto a version signed with no needs | `23001 os.fn_book_signed` |
| A later transaction after a no-op UPDATE of the book | **taken** (item 1 above) |

## 3. Two sessions on the source lock [settled] (`t24-race.mjs`)

| Case | The second, while the first is open | Its answer |
|---|---|---|
| One source and key; first commits / rolls back | waits on the first | `again` 5.2 ms after / `born` |
| Three at once | B waits on A, C on B | A born; B and C `again` |
| **Two subscribers' sources on one entrance, both key 42** | **does not wait** | `born`, two jobs |
| The mailbox's one numbering, key 43, taken for c01 and for c02 | waits | `birth.source_reused` |
| Two messages on one deal from two sources | waits (at the deal) | `birth.deal_has_a_job` |
| His order beside a client's message on one deal | waits | `birth.deal_has_a_job` |
| Deal end first / end rolled back | waits | `birth.no_commission` / `born` |
| Birth first, then the deal's end | the end waits | end ok |
| A new version and its need being signed, beside a birth | **does not wait** | the birth pins v1 (`routed`); the next, after the commit, pins v2 (`waiting/need`) |

**The mixed minute, six sessions** [settled] (`t25-mixed.mjs`, 60.3 s):
- **Deadlocks 0 → 0.** 4,000 births: 2,228 born, 2,058 `birth.no_commission` on deals the ending session had already ended.
- 3,999 deal ends; 23,005 claims (2,244 taken); 12,253 sweeps; 26,121 acceptances.
- **No deal has two jobs, and no job was born after its deal ended.**
- The only waits: births on each other at commit (`Lock:object`, 11 samples), and deal ends on a birth (3 samples).
- His sign-in was bound by hand on the bench, not by `foundation:instance ceo`.

## 4. The claim's cost with the condition [settled] (`t23-claim.mjs`)
The condition now applies to every candidate, a working job too. Lane `machine`, medians of 9 calls, each rolled back.

| Routed jobs | No test | Asked per job | Asked once per call (`any(array(fn_needs_unmet(null)))`) | Inline anti-join | All lack: per job / once / inline |
|---|---|---|---|---|---|
| 1 | 2.53 ms | 2.00 | 1.99 | 2.19 | 0.36 / 0.34 / 0.28 |
| 1,000 | 3.55 ms | 10.74 | 3.28 | 3.21 | 8.26 / 0.43 / 0.79 |
| 20,000 | 23.93 ms | 147.93 | **24.29** | 20.67 | 153.57 / **1.80** / 6.56 |

- **Without the test, every claim raises `job.need_unmet`** once a lacking job comes first in the order.
- **The sweep asked per book:** 2.89 ms at 20,000 routed jobs (v2, asked per job: 146 ms).
- **`jobs_open_idx`** [v2, unchanged]: with 200,000 ended jobs the sweep takes 0.70 ms with the index and 19.33 without; the master's choice 0.23 and 34.06.
- **A whole birth** [settled]:
  - a redelivery answered `again` costs 1.39 ms;
  - a new birth for c01 costs **71.46 ms**, because the mixed minute had given c01 26,121 names in memory. `fn_memory_in_force` for that client takes 19.7 ms per call, and my rough card calls it four times. The contract's "asked once" therefore matters. For a client with few names a birth cost 5.04 ms [v2].

## 5 to 7, the rest
- **5. The terms text [settled]:** one md5 across four sessions with different settings (`9ddbcc31…`); the due date as `2027-03-01T06:30:15.987000Z`. Still true: 44 BC prints `0044-…`, the same as AD 44, and year 10000 prints `10000-…`, so the due date wants a bound.
- **6. The slice in the settled order** (spec, card, brief, terms, decision, plan, handover; `walk3.py`): 6,000 desks at 20,000, 24,000 and 400,000, no sum over the budget, 69 sheltered rows at most. With 25 notes kept, 2,000 sums would pass the budget. **At a job's start** (spec, card, brief, terms), 80,000 slices: the card's body was never withheld (worst case 17,120 of 19,400).
- **7. The words [v2]:** 200,000 characters with both line ends came back byte for byte. **A fault after each step [v2]** left nothing.

## Where the contract still leaves the builder to guess
- **Unnamed or unstated:**
  - the second key of `book_tools` (I dropped `book_tools_tool_id_fkey` and named the new one `book_tools_tool_fkey`);
  - the keys and the check of `job_type_part_needs`, and the checks of `job_type_parts`;
  - `job_births_source_key` as an index or as a constraint (the server takes both);
  - the letter case of the digest.
- **Still to be said:**
  - the desk checks to say again: `desk_entries_kind_check`, `desk_entries_run_check`, `desk_entries_body_check`, `desk_reads_shape_check` [v2];
  - `deals_fixed` refuses an end written ahead [v2];
  - "not blank" depends on the locale [v2];
  - the master's tie-break: the agent's id or the principal's;
  - which clock, `now()` or `clock_timestamp()`;
  - a contact moved to another party: the key speaks before `contacts_fixed` [v2].
- **Facts for the writer:** `pg_catalog.nullif` does not exist. The `job.waiting` payload with `seat_role`, `tool` and `lacking` passes `events_payload_check` (measured, with an alert of 1). A `simple` deal is refused `birth.tier_closed`.

**Not measured:** `desk_read` and `desk_headlines` in SQL with the two kinds; the card's 8,000 limit and fifty names; `fn_part_open`'s refusals step by step; the fault test on the settled door. All doors are my rough builds.

**Files.** Read whole: `piece-24/SPEC.md` §2 as settled (and twice before), `the-chain.md`, piece 23's `BENCH-report.md`, `db/schema/0008` to `0019`, and in `db/functions/`: `fn_event`, `fn_look`, `job_transition`, `part_transition`, `run_claim`, `fn_desk_write`, `desk_read`, `fn_memory_*`, `broadcast`, `fn_actor`. Searched or read in part: `SPEC.md` §3 and §4, piece 22 `SPEC.md` lines 215–294, `engine_start.sql`, `foundation/bench/src`.
