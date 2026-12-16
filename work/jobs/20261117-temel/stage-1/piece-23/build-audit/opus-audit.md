# Audit of piece 23: memory's door and the plain store

**I found no class A: nothing here should stop the piece.** By reading:
- no road leads from one client's memory to another's;
- nothing becomes memory without his answer;
- nothing withdrawn comes back;
- all seventeen decisions of §2 are met.

Six findings are class B, and two of them weigh most:
- Words he cannot see can be accepted (B1).
- The test that guards the boundary misses a form of comparison the code already uses (B2).

The largest gap is in the contract, not the code: the net lets several common spellings of a secret pass (Part 3).

**What this rests on**
- I only read; nothing was run. Without a shell there was no `git show`, so I judged the working tree and cannot confirm it equals `e2760e61` and `d9ef910e`.
- `work/jobs/20261117-temel/stage-1/piece-23/evidence/first-run.out` is not in the tree I was given. That the 92 cases passed is UNVERIFIED; the lock file does list 92.
- I opened no `*-report.md` and no `ASTRA-contract*.md`.

File names without a directory are in `db/functions/`. `0019` is `db/schema/0019-memory.sql`, and `SPEC.md` is piece 23's.

## Part 1. Forty ways to be wrong and stay green

I wrote these from the contract before opening the SQL.

**Scope**
1. `fn_memory_last` compares the client with `=`, so the company's own scope is silently empty; or with "client is null or", so absence means any client.
2. It compares `scope_id` alone and drops the company.
3. The comparison is right there, but a second look-up (words, `withdraws`, the count) joins by kind and key.
4. Evidence is looked up by number without the desk's job.
5. `memory_decide` locks a client taken from somewhere other than the proposal.
6. `no_such_kind` or `moved_on` gives away another scope's name by field, constraint name or detail.

**Versions**

7. "In force" drops withdrawals before taking the last version, and an old fact returns.
8. A repeat is compared with `base`, so an honest retry after a withdrawal is `request_reused`.
9. A repeat is compared with what is in force now, so a retry fails once later versions stand.
10. `replaces` is not compared on a repeat at all.
11. Withdrawing with `replaces` 0 where nothing stands passes step 10 and meets a raw check.
12. A repeated acceptance answers the name's last version, not its own entry's.

**Waits and snapshots**

13. The decision is read in the statement that waits for the proposal.
14. The last version is read in the statement that waits for the client.
15. A `stable` helper keeps its caller's snapshot from before the wait.
16. The job's state is judged on the row as it was before the wait.
17. `memory_recall` counts in one statement and hands out in another.
18. The twenty are counted before the job's row is held.

**NULL**

19. `if not fn_is_ceo()` lets an unknown through.
20. An empty `accept` falls into the refusal branch.
21. An empty body or reason is compared with `=` on a repeat.
22. A check over an empty `reason`, `body` or `proposal_id` is unknown and so passes.
23. A sum over no rows is NULL.
24. A composite key with an empty member is not checked.

**Names and plans**

25. `kind`, `key`, `body`, `origin` or `evidence` is read as the argument where the column is meant.
26. One query with "`wanted_key` is null or" reads the whole scope for one name.

**The list**

27. The order is by bytes but `after` is compared in the database's collation, so a page skips.
28. `kind || '/' || key` is compared as one text.
29. An `after` of another kind than `wanted_kind` silently gives an empty or a whole list.

**The net**

30. Upper and lower case of İ, ı and Ş follow the server's locale.
31. The card run begins at the second digit after a `+`, or inside a run of twenty.
32. Only the first run of digits is checked.
33. `\s` or `\d` means something else here, or a foreign digit breaks a cast whose error repeats the text.
34. A quantifier beside an optional class turns slow over 4,000 characters.
35. The net reads key, headline and body but forgets the reason.

**Refusals, surface, locks**

36. The door's shape is looser than the table's check, so a raw `23514` carries the failing row, secret included.
37. A cast or a unique violation repeats the caller's words.
38. `memory_decide` keeps EXECUTE for PUBLIC, or a second overload stands.
39. A failing send undoes the act, or a swallowed error hides a lost event.
40. The order "proposal, then client" meets a door that holds the client and wants the proposal.

Number 29 holds (finding B3). Number 34 needs a clock (U5). The other thirty-eight do not hold.

## Part 2. The audit

### Does every decision of §2 stand in the files?

Yes, by reading.

| Decision | Where |
|---|---|
| 1 kinds | `0019:5-16`, `db/reference/memory_kinds.json`, `memory_propose.sql:107-118` |
| 2 proposals | `0019:18-75`; the client is the job's: `memory_propose.sql:72-76` |
| 3 the twelve steps | `memory_propose.sql:27-160`, in the contract's order |
| 4 the net | `fn_looks_secret.sql:20-70` |
| 5 decisions | `0019:77-101`, `131-132` |
| 6 entries | `0019:105-128`, `134-136` |
| 7 deciding | `memory_decide.sql:18-91`, in order |
| 8 the boundary | `fn_memory_last.sql:26-28`, `39-40`; `fn_memory_in_force.sql:9-12` |
| 9 recall | `memory_recall.sql:24-104`; one wrong shape is let through (B3) |
| 10 no grant | no table and no argument for one |
| 11 reads | `0019:138-162`, `memory_recall.sql:102-104` |
| 12 kept whole | `0019:73-75`, `99-101`, `134-136`, `160-162`; every key is RESTRICT |
| 13 events | `memory_propose.sql:158`, `memory_decide.sql:77`, `85`; three words in `event_types.json` |
| 14 refusals | the eleven rules, each without a row's value |
| 15 locks | `memory_propose.sql:64-66`, `memory_decide.sql:40-65` |
| 16 ready before ours | `library/STACK.md:40` says so |
| 17 a heavy piece | procedure; nothing in the files |

### Findings

**B1. Words he cannot see can become memory**
- **Claim:** a proposal can carry text his eye does not meet, and his yes makes it memory.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. Class B.
- **Finding:** `memory_propose.sql:37-47`, `memory_decide.sql:27-32` and the checks at `0019:61-67` and `0019:90-94` refuse only listed characters. U+E0000 to U+E007F are not listed. They form a second alphabet that normally shows nothing on a screen and that a language model can read.
  1. A client's mail holds "Likes blue" with a hidden sentence behind it.
  2. The master proposes that text as the body of a `client-fact`, origin `outside`. Every step passes.
  3. He reads "Likes blue" and accepts.
  4. `memory_recall` hands the whole text to later workers of that client who open the entry, and no door can remove it.

  A headline and body made only of these characters also pass as "visible text". The harm stays within one client.
- **Evidence:** I compared the lists by code point, and no case tries this block. Piece 22 allows invisible marks inside a text because scripts and joined emoji need them (`piece-22/SPEC.md:53`), but no script needs this block. That models read it is general knowledge, not measured here. U4 settles the door's side.
- **Correction required:** refuse this block anywhere in headline, body and reason, in both doors and the three checks, with one case each. The cost is three flag emoji (England, Scotland, Wales).

**B2. The file-reading test does not see a comparison of rows**
- **Claim:** the L cases do not hold their own sentence, "the scope's comparison stands in `fn_memory_last` alone" (`SPEC.md:303`).
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. Class B.
- **Finding:** `foundation/tests/memory/fixtures/source.ts:249-270` reads one word on each side of `=`. For `(b.scope_id, …) = (h.scope_id, …)` those are `)` and `(`, so `secondScope()` (`:330-358`) stays silent.
  - `memory_propose.sql:93-94` holds exactly such a comparison today. It is safe, because it starts from the entry `fn_memory_last` gave.
  - The next one may not be. Piece 24's door becomes the next allowed reader of the words. If it joins by `(p.scope_id, p.kind, p.key) = (e.scope_id, e.kind, e.key)` instead of the proposal's id, it hands out proposals he refused or never answered, and this test stays green.
  - `using (scope_id)` and a `coalesce(…)` left of the `=` are missed too.
- **Evidence:** I followed the tokens through `equalities()` by hand. The planted controls (`without-the-bench.test.ts:140-171`) try single fields only.
- **Correction required:** split rows into pairs, fail on the other two forms, and plant a control for each. The real file then turns red at line 93. I would remove that join by storing what the proposer said, in a column `replaces` that is 0 or equal to `base`. Admitting that one line by name also works.

**B3. A page that starts after another kind answers as if the list had ended**
- **Claim:** `memory_recall` accepts an `after` whose kind is not the `wanted_kind`.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. Class B, small.
- **Finding:** `memory_recall.sql:36-46` checks the form and that the kind is known, but not that it is the kind asked for.
  1. A worker pages `client-material` and ends at `client-material/logo`.
  2. It asks for `client-fact` with that same `after`.
  3. Lines 79-81 find nothing, because `client-fact` sorts earlier.
  4. It gets no row, which decision 9 defines as "nothing more to show", and `os.memory_reads` records 0 and 0.

  The other way round, the list silently starts again from the top.
- **Evidence:** decision 9 says `after` is "the last row's `kind/key`, in that form or `22023`". `cases/reading.ts:49-52` and `:74-79` only use an `after` of the asked kind, or no kind.
- **Correction required:** one more condition in lines 39-42, answered `22023`, with one case in each direction.

**B4. Four later changes that §7 does not name**
- **Claim:** B87 would have to change keys, columns or a signature here, beyond what §7 says.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. Class B: four sentences in §7, no code.
- **Finding:**

| What comes | What stands in its way |
|---|---|
| His own change of an entry (`PLAN.md:1060`, `1065-1072`, stage 3) | `job_id`, `part_id`, `run_id` and `evidence` are required and keyed (`0019:20-22`, `36`, `43`, `55`), and he may not decide what he proposed (`0019:89`) |
| Hamza as the one who accepts | `memory_decide` takes no run, and an agent acts only through one. That means a new signature or a second door, and a run column in `os.memory_decisions` |
| The one nightly dream (`ceo/00-CEO-WISHES.md:143`, `board/rows/B87.md:22`) | client, company and evidence are held to the proposing job (`0019:47-56`), so one job for the whole holding can propose nothing about a client. A dream job per scope would fit as it stands |
| An office's own facts (`board/rows/B87.md:29-31`) | `about`, `scope_id`, the keys on them and `fn_memory_last`'s signature know only client and company. If an office's memory is the book alone, nothing changes |

- **Evidence:** §7's B87 row names Hamza's grant, the run's authority and step 1, but none of the above.
- **Correction required:** name the four in §7, so that B87's design decides them before rows gather.

**B5. A comment that says what the door does not do**
- **Claim:** `memory_recall.sql:1-2` describes another door.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. Class B, small.
- **Finding:** it says "A run can ask only by name on its own job". The door also hands out lists without a name, and what it reaches is the memory of the job's client or company, not of the job.
- **Evidence:** lines 75-97.
- **Correction required:** say that a run asks by name or by page, and reaches only its own job's client or company.

**B6. Two facts no case judges**
- **Claim:** two wrong versions of the code would stay green.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. Class B, small.
- **Finding:**
  - `fixtures/effects.ts:42-47` never reads the event's `part_id`. A door that named the part instead of the job would give the same job, client and topic.
  - If `and p.own = (e.client_id is null)` is removed from `fn_memory_last.sql:31` and `:43`, nothing turns red, although §6 promises that such an entry is passed over.
- **Evidence:** I read every case for both.
- **Correction required:** expect `part_id` to be empty, and add one case with a client whose id equals its company's, rolled back.

### The questions a to h: what I tried to break

Every claim below is REFUTED unless marked.

**a. Another's memory**
- *Another scope is reached by name, list, `after` or evidence number.* The scope is always the run's job's. It is compared whole at `fn_memory_last.sql:26-28` and `39-40`, words are fetched by the proposal's id, and evidence carries the job.
- *One party that is a client of two companies shares memory.* It has two rows in `os.clients`, so two scopes, and the company is compared as well.
- *A refusal, wait or timing tells of another scope.* All missing names meet one `raise` (`memory_recall.sql:99-101`), and no door reads or locks another scope. Events carry only an id and a version, on the proposal's own job's topic.

**b. What becomes memory**
- *An entry stands without his answer, or with another's.* One door writes entries and no login holds a right on a table. His right and his principal are read in one statement before anything else (`memory_decide.sql:18-21`). What the rows cannot hold, §2.6 says itself.
- *The words change after he read them.* The proposals are kept, and his answer names one of them.
- *The data API opens a second way.* There is one signature, granted to `authenticated` alone. A batch and a GET are UNVERIFIED (U2).

**c. A second session beside each statement**

| Line | Beside it | Result |
|---|---|---|
| `memory_propose.sql:64`, `memory_recall.sql:64` | a cancellation commits first | line 66 reads afresh and refuses `run.job_ended` |
| `memory_propose.sql:82` | the same request twice | the second waited for the job and finds the row |
| `memory_propose.sql:127` | the evidence is replaced | impossible: the desk's writer needs the same job row |
| `memory_propose.sql:138` | an acceptance commits just after | the proposal is stale, and its acceptance is refused |
| `memory_propose.sql:144` | a decision frees a place | at worst one refusal too many |
| `memory_decide.sql:40`, then `48` | the other answer commits | it is read after the wait |
| `memory_decide.sql:61-65`, then `66` | another acceptance commits | it is read after the wait |
| `memory_recall.sql:75-97` | an acceptance between two rows | the words are fetched by id and never change |

- **What is held to the commit:** propose and recall hold the job and the run. Decide holds the proposal and, for an acceptance, the client or company.
- *A deadlock.* Pieces 20 to 22 lock engine, job, run, parts and their own rows; only `memory_decide` locks a proposal, client or company. Foreign keys take key-share locks, which do not conflict.
- *An honest repeat fails after a withdrawal or later versions.* `memory_propose.sql:88-96` finds the base's own version again, and `memory_decide.sql:48-53` returns that entry's own.
- *A failed send or a cancellation leaves half an act.* An ordinary failure is recorded on the event and the act stands. A cancellation undoes everything.

**d. Versions**
- *A gap, a branch or a returned fact, in any order.* A version is its base plus one, its predecessor must exist under the same scope and name, and each number exists once (`0019:116`, `123-126`). These keys hold against the owner too, apart from the pair of equal ids §6 names.

**e. The net**
- *A pattern differs from its written form.* All seven match decision 4, including word starts, the six letters, the leading `+` and the spellings of `i`.
- *A text can be made slow.* A yes/no test is one pass over the text. Only form 6 looks ahead, at most about 571 times in 4,000 characters. The time itself is UNVERIFIED (U5).

**f. What no test sees**
- *A check answers unknown, or a key with an empty member leaves a hole.* Neither, over `body`, `reason`, `client_id`, `proposal_id`, `entry_id` and `before`.
- *A file breaks the-chain.md §3.* None does.
- **Cost among 100,000 entries:** proposing, deciding and recalling by name do not depend on the number. A list reads its whole scope for every page, about 0.2 s if the contract's 11 ms for 5,000 names grows evenly (U6).

**g. What comes later.** See B4. For pieces 24, 28, 31, 35, 38 and 39 I found no key, column or signature that must change.

**h. The tests.** See B2, B3 and B6. Every other sentence of §5 from B to L has its case, and I found none that turns red for a right door. M is being bound elsewhere and was not judged.

### UNVERIFIED: what only a run settles

**U1.** The 92 cases at the code's commit: `pnpm foundation:verify piece-23 --rev e2760e61`

**U2.** A batch and a GET, with his bearer and three open proposals:
```
POST /rest/v1/rpc/memory_decide
[{"proposal":"<a>","accept":false,"reason":"No"},{"proposal":"<b>","accept":false,"reason":"No"}]

GET /rest/v1/rpc/memory_decide?proposal=<c>&accept=false&reason=No

select proposal_id from os.memory_decisions where proposal_id in ('<a>','<b>','<c>');
```
I expect a 200 with only `<a>` decided, and the GET refused as read-only. If so, piece 35's row needs the words "one decision a call".

**U3.** The net's gaps, as the owner; I expect false four times:
```sql
select os.fn_looks_secret('{"password": "hunter22"}'), os.fn_looks_secret('Secret key: 9f8e7d6c5b'),
       os.fn_looks_secret('sb_secret_' || repeat('x9', 12)), os.fn_looks_secret('4111 1111 1111 1111 12/27');
```

**U4.** Hidden characters, as `os_engine`, on an open run of a client's job; I expect an id:
```sql
begin;
select os.memory_propose('<run>', gen_random_uuid(), 'client-fact', 'colour', 0, false, 'Likes blue',
  'Likes blue' || U&'\+0E0049\+0E0067\+0E006E\+0E006F\+0E0072\+0E0065', 'outside', 1);
rollback;
```

**U5.** The net's time, as the owner:
```sql
\timing on
select os.fn_looks_secret(repeat('secret:', 571));
select os.fn_looks_secret(repeat('-----BEGIN ', 363));
select os.fn_looks_secret(repeat('4 ', 2000));
```

**U6.** 100,000 names in one company, from a job with no client. It leaves nothing behind:
```sql
begin;
set local role os_owner;
insert into os.memory_proposals (id, job_id, part_id, run_id, request_id, proposed_by, company_id, client_id,
  kind, key, base, withdraws, headline, body, origin, evidence, proposed_at)
select gen_random_uuid(), '<job>', '<part>', '<run>', gen_random_uuid(), '<agent principal>', '<company>', null,
  'company-fact', 'k' || n, 0, false, 'Headline ' || n, repeat('x', 4000), 'inside', 1, now()
  from generate_series(1, 100000) n;
insert into os.memory_decisions (proposal_id, proposed_by, accepted, decided_by, reason, decided_at)
select id, proposed_by, true, '<his principal>', null, now() from os.memory_proposals where job_id = '<job>';
insert into os.memory_entries (proposal_id, accepted, company_id, client_id, kind, key, base, version)
select id, true, company_id, client_id, kind, key, 0, 1 from os.memory_proposals where job_id = '<job>';
analyze os.memory_proposals; analyze os.memory_entries;
explain (analyze, buffers) select * from os.fn_memory_last('<company>', null, null, null);
explain (analyze, buffers) select * from os.fn_memory_last('<company>', null, 'company-fact', 'k5');
rollback;
```

### Class C: older than this piece, named only
- The desk takes the same hidden characters (`db/schema/0018-the-desk.sql:56-62`).
- Whoever holds the platform's signing secret, or a live token of his, speaks as him (`the-chain.md` §9). Until now that could only ask a question; from this piece on it can accept memory.

## Part 3. What the brief needs that the piece does not meet

1. **A password can still be kept for good, unseen.** The code does what decision 4 says, but by the patterns these all pass:
   - a label in quotes, as in any JSON: `"password": "hunter22"`;
   - `Secret key: …`, `SECRET_KEY=…`, `AWS_SECRET_ACCESS_KEY=…`;
   - the holding's own platform's admin key in its `sb_secret_` form;
   - a label in another language: Passwort, contraseña, mot de passe, пароль. The holding serves every market;
   - a card followed by its expiry or code, because the digits join into one longer run that usually fails the checksum;
   - a card beginning with 2 or 9, such as Mastercard's newer range or Troy (general knowledge, not measured here).

   What passes stays in `os.memory_proposals` even when he refuses it.
2. **Words he did not see can be accepted** (B1).
3. **He has no direct way to correct memory.** A wrong yes is undone only by a new job for that same client, whose master proposes the withdrawal (B4).
4. **The first run's output is missing** from the tree the auditor was given.

**The three things I would change first**
1. **Widen the net now**, while these tables are still new, because they never let a row go:
   - allow a quote after the label;
   - accept `secret` followed by `key` or `access key`;
   - add `sb_secret_` and the labels of the main languages;
   - test a card run also up to each blank or hyphen inside it.
2. **Refuse the hidden characters** in both doors and the three checks (B1).
3. **Close the test's blind spot** before pieces 24 and 35 write the next readers of memory (B2).
