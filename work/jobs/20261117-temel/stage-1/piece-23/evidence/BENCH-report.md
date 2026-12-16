# Bench report for piece 23 (memory's door), measured on PostgreSQL 17.6 on the bench

I covered items a to h and the new item i. Items a, b and g were redone on the corrected contract (HEAD `76ebefe9`). Everything was built by hand in `/tmp/b23/` and **I changed no file of the repository**: `git status` over `db/`, `foundation/` and `piece-23/` shows only other hands' files.

The bench went from INSTANCE_ABSENT → `up` → `chain up` (CHAIN_GREEN applied=18) → `logins` → `ceo` (CEO_BOUND). It is now **down, and `status` says `INSTANCE_ABSENT`**.

The database's collation is `en_US.UTF-8`, so the keys' indexes are not in byte order. The data API is PostgREST v14.14.

## Where a fact breaks a sentence of the contract

1. **Decision 4, the sentence "password: at least eight is refused".** Form 5 as written passes it: the value `at` is 2 characters and the form needs 6. A regex of form 5 answered `-` for it.
2. **Decision 4, "word start" and "white space" under `collate "C"`.** There, `[[:alpha:]]` and `[[:alnum:]]` know only ASCII, so `ş`, `ı` and `ç` are not letters. "çpassword=…" is therefore caught although `ç` is a letter. `[[:space:]]` does not count a no-break space either.
   - Writing the Turkish letters into the class fixes the `ç` case. Letters of other alphabets (Cyrillic `ж`) still count as a word start.
   - Counting every non-ASCII character as a letter would wrongly pass "“password=…".
3. **Decision 7 step 1, "a stranger learns nothing and waits for nothing".** This is true of the door, not of the data API in front of it. Before the door runs, the API answers:
   - a call with an argument missing: `404 PGRST202 … Perhaps you meant to call the function os.memory_decide(accept, proposal, reason)`, to a second account and to the anonymous key alike;
   - to the anonymous key, the same hint for `os.run_claim(lane, life)`, a door it cannot run;
   - a non-uuid proposal: `400 22P02 invalid input syntax for type uuid` to a second account.
   
   The standing doors share this.
4. **Decision 6 holds, with one fact for the T cases.** Since `scope_id` is in the place key, `memory_entries_client_fkey` refuses alone only one row: an entry whose `client_id` equals the company's own id, over a company's own proposal. Every other wrong client is refused at `memory_entries_place_fkey` first.

## a. Keys and generated columns

The server took every table as written, on both the first and the corrected contract (`/tmp/b23/02-memory.sql`, `/tmp/b23/30-v2.sql`). That includes:
- generated `own`, `about`, `scope_id = coalesce(client_id, company_id)`, `before = nullif(base, 0)` and `entry_id = case when accepted then proposal_id end` inside keys with ON DELETE RESTRICT;
- `memory_proposals_kind_fkey (kind, about)`;
- `memory_entries_before_fkey (scope_id, kind, key, before)` pointing at its own table;
- `memory_decisions_entry_fkey … ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED`.

Two facts for the writer:
- The two tables name each other, so one of the two keys must be added with `alter table … add constraint` after both tables exist.
- NOT NULL on the generated `scope_id` is accepted (tried, then rolled back). As I wrote it, the snapshot prints `not-null f`.

Refusals, each by the one key named (`/tmp/b23/34-v2-refusals.sql`, `35-clientkey.sql`):

| Row | Answer |
|---|---|
| Another client of the job's company | `23503 memory_proposals_job_client_fkey` |
| Another company | `23503 memory_proposals_job_fkey` |
| An own row on a client's job | `23503 memory_proposals_job_own_fkey` |
| A kind of the other sort | `23503 memory_proposals_kind_fkey` |
| Version 3 on base 2 with no version 2 | `23503 memory_entries_before_fkey` |
| Version 2 on base 0 | `23514 memory_entries_version_check` |
| A base other than the proposal's | `memory_entries_place_fkey` |
| A second version 1 under a name | `23505 memory_entries_version_key` |
| An entry with no client, another client, another company or another key | `memory_entries_place_fkey` |
| An entry over a refused decision | `memory_entries_decision_fkey` |
| `client_id` = the company's id, over an own proposal | `memory_entries_client_fkey` (the only row it alone refuses) |
| A generated column given by hand | `428C9` |
| A list of 51, an entry of 2 | `memory_reads_shape_check` |
| UPDATE of a kept table | `23001 os.fn_keep` |

- **Rows with no client** (a proposal, a decision and version 1 of the company's own entries) were taken. Chained versions 1, 2, 3 (the 3rd withdrawing) committed.
- **An accepted decision alone** is taken at insert; at COMMIT it is refused `23503 memory_decisions_entry_fkey`. `set constraints all immediate` gives the same error. A refusal alone, with `entry_id` empty, commits.
- What a deferred failure looks like through the API was not measured.

## b. Snapshot

`foundation:chain snapshot` prints:
- each generated expression whole, for example `column os.memory_entries 10 before … generated s … default NULLIF(base, 0)`;
- `memory_entries_before_fkey`, the place key with `base`, and `memory_decisions_entry_fkey … deferrable t deferred t … DEFERRABLE INITIALLY DEFERRED`;
- the vocabulary's rows as `reference os.memory_kinds {…}` lines (its comment begins `vocabulary`).

Changing the deferred key to `INITIALLY IMMEDIATE` showed as one differing line. Put back, the diff was empty (`RESTORED_EQUAL`). On the first tables, `UNIQUE NULLS NOT DISTINCT` showed the same way; that key is gone now.

## c. Row lock on a kept table

A rough SECURITY DEFINER door owned by `os_owner` locked rows of `memory_proposals`, `memory_entries` and `desk_entries` `for no key update`. It was called as the owner and as `os_engine`, and answered `proposal=1 desk_entry=1 entry=1`; the keeper stayed silent. The owner's plain `for update` was taken too.
- A second session was refused `55P03` for `share`, `no key update` and `update`, but got `key share nowait` at once.
- `os_engine` without a door: `42501 permission denied for table memory_proposals`.
- Measured on the first tables. The keepers are identical in the corrected ones, so I conclude the result holds.

## d. `memory_decide` through the data API, his real sign-in

Named arguments `{proposal, accept, reason}` work. The transaction is READ COMMITTED for both POST and GET; GET is read-only. The session is `authenticated` under `authenticator`, with `lock_timeout=8s` and `statement_timeout=8s`.

| Call | HTTP answer |
|---|---|
| Accept | `200 1`; the same again `200 1` |
| Refuse after accepting | `400 OS001 os.memory_decide: memory.decided: …` |
| Accept on a moved base | `400 OS001 … memory.moved_on …` |
| No such proposal | `400 22023 …` |
| A refusal without a reason | `400 22023 …` |
| Second signed-in account | `403 42501 <the door's message>`, also for an empty call |
| Anonymous key | `401 42501 permission denied for schema os` |
| Service key | `403 42501 permission denied for schema os` |
| `reason` left out | `404 PGRST202` (null must be sent) |
| A positional array body | `400 PGRST102` |
| GET | `405 25006 cannot execute SELECT FOR NO KEY UPDATE in a read-only transaction` |

`details` and `hint` are null in the door's errors.

- **A new function is seen without any notice from us.** It answered `200` about 1.7 s after creation, through the platform's own `pgrst_ddl_watch` event trigger. Whether the company's stack has the same trigger is unverified.
- **My own slip, a fact for the writer:** `pg_catalog.coalesce` does not exist. It failed only when the line ran (`42883`), and the API turned that into a 404.

## e. Which standing tests a writing door granted to `authenticated` turns red

I did not run the suites; that would need files in `db/`. What I did instead:
- The separation text, checked live with the door standing: `separation --check` printed `+ definer function os.memory_decide(uuid,boolean,text) owner os_owner` and `+ grant function os.memory_decide(…) to authenticated EXECUTE …`.
- The house-form case's own query, run live: the door is judged "in the house form".

**The case's own sentence becomes untrue:**
- `identity/cases/nothing-else-of-os.ts:96`: the expected paths `["/", "/rpc/fn_is_ceo"]` are red. Live, a signed-in account's API description lists `/rpc/memory_decide`. The sentence at `:78` ("names his door and nothing else of os") and the comment at `:8-9` are untrue.
- `separation/cases/text-definer.ts:53` and `:55` are red; the sentence at `:39` ("os.fn_is_ceo() alone is named … the text's one definer line") is untrue.
- `separation/cases/text-real.ts:132` is red; the sentence at `:130` ("the real text holds one") is untrue.
- `separation/cases/attempts-other-direction.ts:39` and `:105` are red; the step sentence at `:101` ("the catalogue permits it os.fn_is_ceo() alone") is untrue. It runs on the real chain (`the-attempts-on-a-fresh-instance.test.ts:51`).

**The expected text simply moves:**
- `text-definer.ts:42` (85 → 86) and `:47` (33 → +5 with this piece's five functions);
- `text-real.ts:133` (238 → 240) and `:185` (14 → 15);
- `separation/expected/real.separation.txt` (+2 lines);
- `liveness/cases/every-door-in-the-house-form.ts:72-100` (+1 line). Its login clause does not fire, because `authenticator` takes `authenticated` with inherit false (`identity/expected/platform.baseline.txt:15`);
- `auditor/fixtures/the-routines.ts:5` and `:46`, which move with any new function; no auditor case names `authenticated`;
- `snapshot/expected/real.snapshot.txt`, a grant line like the one at `:2981`.

**Unaffected, I conclude:** `snapshot/cases/the-audit-reading.ts:89-95`, because the fixture chain does not carry the door, and the identity cases that only call `fn_is_ceo`. Those I searched, not read whole.

Outside the tests, the contract's own §4 sentence "no other door" for `authenticated` also becomes untrue.

## f. Two acceptances at once, and a minute of mixed load

Re-measured on the corrected tables (`17-race.mjs`, `18-where.mjs`, `38-mixed.mjs`). The sessions were the API's login `authenticator` with his claims set, as the API itself sets them.

- **Two acceptances under one name.** The second waits on the first's transaction, holding the tuple lock on `os.clients` (or `os.companies` for an own name).
  - If the first commits, the second answers about 2-4 ms later `OS001 memory.moved_on`.
  - If the first rolls back, the second answers `[{"v":1}]`.
  - The same proposal accepted twice at once: the second waits, then answers 1.
- **The mixed minute.** Two acceptors worked through 30,000 names in the same order, with a third proposal per name on base 1. Beside them ran a jobs writer, an events writer (`fn_event`), a proposer (job row `for no key update`) and a recaller (run row `for no key update`).
  - The only waits seen were between the two acceptors: 295 samples at 20 ms.
  - The deadlock counter stayed 0 → 0.
  - 35,103 acceptances: median 1.83 ms, p99 4.77 ms, max 18.27 ms.
  - 17,551 version 2s were written through the self-key, and no name holds more than its two versions.
  - The run on the first tables gave the same picture.
- **Concluded, not measured:** an API acceptance waiting longer than 8 s would fail on `lock_timeout` (55P03).

## g. What is in force among 100,000 entries

The scope's last versions come from the key `(scope_id, kind, key, version)`. Times are warm `explain (analyze)`, custom and generic plans alike (`39-scale-v2.sql`, `24-read.sql`).

| Reading | Client K3a (2,000 entries) | Company's own (5,000 entries) |
|---|---|---|
| Whole scope through `fn_memory_last` | 3.8-4.1 ms | 10.3-11.2 ms |
| One exact name **through the function** | 3.8-4.3 ms | 10.2-11.0 ms |
| One exact name **direct** (index scanned backward) | 0.014-0.037 ms | 0.016 ms |
| First page of fifty (function or direct) | 2.9-4.2 ms | 10.7-13.8 ms |
| Deep page, direct | about 0.7 ms | 4.1-5.2 ms |

- **A function that answers the whole scope costs too much for one exact name.** The house form (security definer, fixed search path) stops the planner inlining it, so an exact name pays for the whole scope: roughly 300 to 700 times the direct look-up.
- Inside the function, the time goes to 5,000 look-ups of the proposals by key and a sort in the database's en_US order.
- **An index that would help:** `(scope_id, kind collate "C", key collate "C", version desc)`. With it the deep pages took 0.1-1.5 ms and page one 1.3-3.6 ms.
- On the first tables, a client test spelled `is not distinct from` scanned all 120,674 entries (4.3 ms). With `scope_id` leading the key that is no longer so.

## h. Checks that can answer unknown

As I wrote them (`27-unknown.sql`, every choice of empty or sample value for each check's columns): **none of the 19 can answer unknown while the NOT NULL columns hold.** Each could do so only if a NOT NULL column were empty.

The natural spellings that can:
- `accepted or char_length(reason) between 1 and 300` answers NULL for a refusal without a reason, and a scratch table **took that row** (`rows=1`). Safe spelling: `(accepted or reason is not null) and (reason is null or …)`, which answers false.
- `char_length(body) <= 4000 and body ~ …` answers NULL over an empty body.
- The reads' shape is safe as `case what when 'entry' then entries = 1 when 'list' then entries between 0 and 50 else false end`.

## i. Decision 4's seven forms as regular expressions under `collate "C"`

38 probes were built from pieces in SQL (`41-net.sql`); only a label and a true/false were printed.
- **Caught as decision 4 says:** every form, including `ŞİFRE`, `ŞIFRE`, `şıfre`, `Şifre`, `şifreniz =`, `parolası:`, `db_password=`, `my-pwd:`, and cards with spaces or hyphens.
- **Passed as decision 4 says:** a card after `+`, a failed checksum, "Color token: yellow", "the secret: an old recipe", "şifre ekranı koyu olsun", the Turkish paragraph, a telephone number, a price, a web address.
- **The two that differ** are conflicts 1 and 2 above.
- **The Turkish letters must be spelled out:** `'ŞİFRE' ~* 'şifre'` is false under C, under en_US, under und-x-icu and under tr-x-icu. Writing them out (`[şŞ][iİIı]`) behaves as decision 4 says. ASCII case-insensitivity works (`PASSWORD ~* password` is true), and a lookahead `(?=…)` is accepted.

## Reading
- **Read whole:** the spec as it first stood, then its corrected decisions 1 to 11 (I did not re-read §3 and §5 after the correction); the-chain §2-5 and §8; `nothing-else-of-os.ts`; the fixtures `the-run.ts`, `work.ts`, `instance.ts`, `stage.ts`, `the-platform.ts`, `throwaway-database.ts`, `the-callers.ts`.
- **Read only in part, found by search:** `text-definer.ts:30-60`, `text-real.ts:115-200`, `attempts-other-direction.ts:30-60` and `:95-125`, `every-door-in-the-house-form.ts:14-24` and `:60-120`, `the-routines.ts:1-20` and `:40-98`, `the-audit-reading.ts:80-100`. The rest of the five directories was searched, not read.

Scripts and outputs are in `/tmp/b23/`.
