# Piece 25 (322b8d36) measured on the bench at size

I ran the real files on the bench (PostgreSQL 17.6) from a detached worktree of 322b8d36.

**Population**
- 200,629 ended jobs and 20,498 open ones, all on one master. Every one was born through `job_open` and has its brief row and its screening part.
- 3,060 refusals and 3,060 door questions in the history. He answered 1,500 of the door questions over the data API: 1,000 yes, each asked again and born on his yes, and 500 no.
- 5,600 screening runs went through `run_claim`, `rulings_read`, `screen_report` and `run_end`:
  - 3,000 were clear;
  - 2,600 were doubts, of which he allowed 300 (the sweep resumed them) and refused 300 (cancelled). 2,000 stay waiting on him, unanswered.
- His rulings went through his own door: 20 keys with 5 older versions each, then version 6 with 60 terms each. That gives 120 versions, 2,200 terms, and 1,200 terms in force. Every ruling and term is an invented word.

Results are in `/tmp/p25scale/out/*.md`.

## Faults and surprises

No correctness fault was found. In two mixed rounds of 120 s each with twelve sessions, there was no deadlock and no session error at all. Every check over all rows was zero in both rounds (see the table).

The costs that grow:

**1. The screen forms every phrase again at every call, so a birth now costs 2.8 times piece 24's.**
- A passing birth takes 12.05 ms (client road) and 12.07 ms (his road), against piece 24's 4.36 ms and 4.30 ms. The other answers:

| Case | ms |
|---|---|
| Refusal, new | 7.57 |
| Refusal, repeated | 7.18 |
| Question, new | 9.37 |
| Question, repeated | 8.91 |
| Born on his yes | 12.56 |
| Replay of a born message | 0.21 (piece 24: 0.18) |

- Where the time goes: `fn_screen` takes 7.57 ms of the 12. Of that, **4.48 ms is `fn_screen_form` over the 1,200 phrases in force**, recomputed at every call. The rest is the per-term loop.
- It grows with the list: 7.2 ms at 1,200 terms and 12.5 ms at 2,140, about 5.6 µs a term. At the contract's ceiling (20 rulings of 1,000 terms) that is about 110 ms a birth, during which the mailbox's row (or his principal's row, on his road) is held.
- The repeated refusal saves nothing because the step runs before the look-up (by contract).
- **Trial on the bench only:** I stored the form with the term (`ruling_terms.form text generated always as (os.fn_screen_form(phrase)) stored`) and had `fn_screen` read `entry.form`.
  - `fn_screen` went from 7.54 to 2.90 ms, and a client birth from 13.21 to 8.08 ms.
  - Adding the column over 2,200 terms took 15 ms.
  - Afterwards the column and the original function were put back.
  - **Proposal:** that column (or `ruling_write` writing the form beside the phrase), with `fn_screen` reading it.

**2. Every sweep pays for every job that waits on him.**
- `needs_sweep` with nothing to do: 2.40 ms with no ruling waits, 2.67 ms with 200, **6.33 ms with 2,000**. With one of the 2,000 allowed it takes 6.26 ms and answers `resumed`.
- The explain shows each waiting job probed at every call: `screenings_job_idx`, then `screening_answers_pkey`, 7 buffers each, 14,000 hits per call.
- It grows with open waits, not with history.
- A partial index `screenings (job_id) where answer = 'asked'` gave only 6.23 → 5.95 ms (tried on the bench, then dropped).
- **Proposal:** `screen_decide` already holds the job's row. It could resume the job itself, through `job_transition`, when every question is allowed and no need holds. The sweep would then keep only ruling waits held by a need, which needs no question probe in the common case.

**3. Older, and still growing with the list (not this piece):**
- The master's choice in `job_open` counts all his open jobs: 1.78 ms at 20,498 open, 9.6 ms at 48,374 (explain, partly cold: Index Only Scan of `jobs_open_idx`, 48,374 rows).
- The large desk: `desk_read` 5.53 ms on a desk of 407 entries, 268 ms on 200,008; `desk_headlines('open_item')` 2.08 → 115 ms.

Piece 24's generic-plan traps are gone. The figures for calls 6–30 equal those for calls 1–5 on every door I measured (desk, claim, sweep, births).

**4. By contract, but a cost to him.**
- A new version of a ruling with unchanged terms changes the version ids. A message asked again is then a new question, and a yes not yet used no longer counts.
- In the mixed rounds, 152 of 4,089 door questions were followed by a later question of the very same subject that differed only in version.
- **Proposal:** compare the ruling's key and the term that spoke, not the version id.
- Separately, about half of his answers in the rounds were `screen.overtaken`. That is my driver: it kept drawing the same two overtaken questions, which can never be answered. Only 3 door questions stand unanswered, 2 of them overtaken.

**5. File `0021` over a chain at file 20** (200,000 ended jobs, 803,200 desk entries, none open):
- It held `os.jobs` exclusively for **0.38 s**, `desk_entries` for 0.37 s and `desk_reads` for 0.04 s. The functions ran after the lock had gone (probe on `pg_locks` every 5 ms; the chain reported 0.4 s for the file).
- Most of it is the re-checked desk constraints and the new partial index over the whole desk, so it grows with the desk. No repair is needed at this size.

## Figures

Median / worst in ms. "Early" is calls 1–5 and "late" is calls 6–30 of one fresh session, each call in begin/rollback, except where it says commits.

| What | early | late | piece 24 |
|---|---|---|---|
| Birth passes, client, T1 / T3 / T20 | 14.67/36.17 · 15.04 · 23.57 | 12.05/14.58 · 13.23 · 21.33 | 4.36 · 5.50 · 13.34 |
| Birth passes, his order on a deal / his own | 16.29 · 13.98 | 12.07/14.37 · 11.84 | 4.30 · 3.27 |
| Refusal new / repeated (client) | 8.28 · 8.02 | 7.57/8.47 · 7.18/8.03 | – |
| Question new / repeated (client) | 10.05 · 9.65 | 9.37/10.25 · 8.91/9.79 | – |
| Born on his yes (client / his) | 15.39 · 15.17 | 12.56/15.14 · 12.40 | – |
| Replay of a born message (client / his / own) | 0.55 · 0.36 · 0.38 | 0.21 · 0.17 · 0.16 | 0.18 |
| needs_sweep nothing: 0 / 200 / 2,000 ruling waits | 2.71 · 2.73 · 6.54 | 2.40 · 2.67 · 6.33/6.72 | 2.19 |
| needs_sweep resumes one allowed (2,000 waiting) | 6.92 | 6.26/6.97 | – |
| run_claim seat, 20,498 open (0 / 2,000 waits) | 47.21 · 44.58 | 42.36/48.86 · 43.29 | 48.65 |
| run_claim studio, empty: fresh / after 10 seat claims | 0.68 · 0.58 | 0.63 · 0.55 | 0.56 / 19.13 |
| rulings_read | 1.25/2.53 | 0.80/1.13 | – |
| screen_report clear / doubt / doubt with a ruling | 1.40 · 2.46 · 2.49 | 0.85 · 1.37 · 1.41 | – |
| screen_decide over the data API (commits): door yes / door no / job yes / job no; fn_is_ceo 1.21 | 4.18 · 4.11 · 4.76 · 4.26 | 3.90 · 4.04 · 4.71 · 4.13 | – |
| ruling_write over the API, a new version: 60 / 1,000 terms; their retry 5.04 / 23.33 | 7.47 · 38.73 | 6.79 · 43.84/49.92 | – |
| fn_screen alone: 1,200 / 2,140 terms in force; its 1,200 phrase forms 4.48 | – | 7.57 · 12.49 | – |
| desk_read(20,000), plan part behind the screen: 407 / 200,008 entries | 6.48 · 270.25 | 5.53 · 267.95 | 6.16 · 232 |
| desk_headlines answer / open_item: 407 / 200,008 entries | 1.85·2.13 / 1.98·115.09 | 1.80·2.08 / 1.86·114.99 | – |

In the slice of the part behind the screening part, the answer stands second after `spec`, with its body whole.

**The look-up of a message's last row** uses `screenings_message_idx` under both plans. It takes 0.03–0.10 ms; under the generic plan it is a BitmapOr with `source_id IS NULL`.

**Mixed rounds** (120 s, 12 sessions: 2 mailboxes, his orders, his answers, the same messages asked again, new versions of rulings, 2 claimers, 2 seats that read and report, the sweep, cancels):

| | Round 1 | Round 2 |
|---|---|---|
| Births | 15,263 | 14,135 |
| Refusals | 2,153 | 1,996 |
| Door questions | 2,133 | 1,956 |
| Part reports | 2,106 | 1,367 |
| His answers taken | 4,401 | 2,214 |
| Rulings re-signed | 80 | 80 |
| Claims | 3,281 | 2,203 |
| Sweeps that resumed | 1,717 | 184 |

Errors other than named answers: none. `birth.source_reused` (499 and 543) came from my re-asker giving a born message a new deal.

Checks over all rows, zero in both rounds:
- jobs without exactly one brief row;
- runs of a non-screening part claimed before the job's screening part was reported and done;
- jobs without a screening part, and parts not needing it;
- `allowed` rows not resting on his yes to the same message and digest;
- jobs born on a message and digest he had refused;
- ruling waits with no open or allowed question;
- screen events that do not match their row: type, answer, number of rulings, allowed (27,111 events);
- rows or answers without exactly one event;
- questions without an alert.

## How it was done, what I could not measure, and the state left

- **Bulk writes:**
  - The 200,629 ended jobs (and the 200,000 at file 20) were born through `job_open`. They and their parts were then set to `closed` and `done` by direct inserts of events and updates that satisfy `fn_moved`, as at piece 24. Their screening parts therefore have no run and no `part` screening row.
  - The desks were filled by direct inserts into `os.desk_entries` (plans, decisions, open items). There are no check notes, results or dependency parts, unlike piece 24's desk.
  - Deals were written directly.
  - Everything else went through the doors. His rulings and answers went over the data API with his sign-in.
- **Not measured:**
  - The server-side time of his doors apart from the API. Only the API's own cost was taken, `fn_is_ceo` at 1.21 ms; the installer login is not superuser.
  - The plan PL/pgSQL actually chose inside `fn_screen` (auto_explain is closed). I decomposed the time instead.
  - The repairs of points 1 and 2 against the tests.
  - The stored-form trial at a second list size.
  - The queueing of his-road births, his ruling writes and his door answers on his principal's row under load, beyond what the mixed rounds show.
- **Bench failures:** one after-check failed with `53100` because a parallel plan exceeded the container's shared memory (a bench limit, not the code). It passed with parallel workers off.
- **State left:** I changed no file in the repository and committed nothing. The repository's working tree shows edits to `PLAN.md` and `BUILD.md` that appeared during my run; they are not mine. The bench says **INSTANCE_ABSENT**, and the worktree `/home/dxb/dxb-p25-scale` has been removed and pruned. Scripts are in `/tmp/p25scale/`.
