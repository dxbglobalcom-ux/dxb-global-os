# Blind audit: stage 1, piece 15 (principals)

**First question: yes.** The piece leaves standing what SPEC §1 says, as PLAN §2 A and §2 C mean it. I found no class-A finding. Three things stay open: `LOCKS_GREEN pieces=13` is not shown in any output I could read, the test commit's diff could not be read, and the contract has five text gaps (all B).

**Limits of this pass.** The sandbox has no `.git` and no database. I judged the tree at HEAD, the outputs in `blind/` and `evidence/`, and the lock files. `blind/verify.out` had not landed at my last look. None of the seven closed decisions breaks the plan or his words.

## (a) Conditions and risks such a piece carries

- **Identity at the root:** the door must rest on something no caller can set. "Nobody" is NULL, so every later door must refuse NULL on purpose, not by comparison.
- **First seeded rows:** seeded once means a lost row never comes back by a run. Only an exact, hand-written rows text can see a missing or extra row.
- **Texts that judge the code:** each must be written from the contract and able to go red. A new lock must be whole (lock file and inventory row) before the code commit.
- **The law's own text:** every later chain piece is written from `the-chain.md`, so it must move with the file.

## Findings

**1 · (b) No session becomes, or is answered as, a principal it is not; no login reads or writes the table; the door depends on nothing a caller sets.**
STANDS AFTER ATTEMPTED REFUTATION · no class
- **Tried against PostgreSQL's behaviour:**
  - `SET ROLE` and `SET SESSION AUTHORIZATION` by a login: the door reads `session_user`, which a definer function does not change and a non-superuser cannot set (`db/functions/fn_actor.sql:11`).
  - A temporary `principals`: the relation is schema-qualified and `pg_temp` is last.
  - A temporary operator or function for `=`: the temporary schema is never searched for those; `text = name` resolves in `pg_catalog`.
  - A type shadow: the return type is `pg_catalog.uuid` and the body has no cast.
  - Settings and claims: none is read.
  - Inlining: a definer SQL function with a `SET` clause is never inlined, so it runs as the owner.
  - The installer made a member of a login: `session_user` stays `postgres`, so NULL.
  - Privileged extensions put into `os`: `os` is not on the door's path.
- **Table access:** no grant; the owner has no login; PUBLIC is closed by `0002`.
- **Evidence:** T1.3–T1.6 green (`battery.out:277`, `568-569`); `real.snapshot.txt:452-455`, `474-481`, `663`.
- **Residual, by design:** identity is the role's name. A service row whose login names no role yet belongs to whoever later makes that role. The five seeded logins are real roles (`at-first.ts:26`).
- **Correction:** none.

**2 · (b) The two files obey the-chain.md §3 and SPEC §4 word for word.**
STANDS AFTER ATTEMPTED REFUTATION · no class
- Every schema-file rule and function-file rule was checked against `0008-principals.sql:10-34` and `fn_actor.sql:8-15`; none is broken.
- `0008` is pinned by its hash `b425cc8e…` at `real.snapshot.txt:642`, equal to SPEC §4, with lock 6 green on the committed tree.
- `fn_actor.sql` reads equal, line for line, to `evidence/fn_actor.contract.sql`. No hash of it is on record; its body, setting, grants and comment are pinned by `real.snapshot.txt:166`, `221`, `252-254`, `437`, `452-455`.
- **Correction:** none.

**3 · (b) The table refuses every row the contract refuses and takes every row it must.**
STANDS AFTER ATTEMPTED REFUTATION · no class
- All sixteen rows of `the-tables-rules.ts:31-49` were walked against the constraints. CHECKs run in name order and before the unique indexes, so each refusal names the constraint written there.
- **Correction:** none (see 9d for the zero-CEO case).

**4 · (c) T1's ten cases assert every sentence of SPEC §5; none passes with the files absent.**
STANDS AFTER ATTEMPTED REFUTATION · no class
- Each sentence of T1.1–T1.10 has an assertion with a hand-written expected value.
- With the two files absent, the set-up stands and each case is red by itself. T1.6 fails at its plant; the upgrade's third step fails at `standing=8`.
- T1.10 compares `xmin`, so a re-seed would be red (`the-chain-again.ts:35`).
- **Two notes, no correction owed now:**
  - In T1.4 the assertion that would catch a claim-believing door is the owner's session expecting NULL (`nothing-makes-it-someone-else.ts:106-107`). The service-login assertions alone would stay green for a door that tries the login first.
  - `the-comparison.ts:2-3` says it "takes nothing of the chain's code", but the database side is what the chain's `rows` prints (`:44`). The wording is too wide; correct it at the lock's next remake.

**5 · (c) T2: every count and name moved is forced by the eighth file; no case weakened or removed.**
STANDS on what HEAD shows; UNVERIFIED as to the diff · no class
- **Counts and names:** the added snapshot lines add up to 693 − 656 = 37, and nothing else moved in it. `REAL_SCHEMA_FILES`, the drop list, the three doors, the definer count 9 and the auditor's 14 relations / 8 functions all match the file.
- **Case counts:** before the test commit (`stage-0/piece-14/evidence/14c-verify-all.out:12-24`) and after (`verify-at-the-files-commit.out:313-385`): locks 6, 7, 8, 9, 10 are unchanged at 462, 175, 32, 77, 32. Lock 13 goes 915 → 934. The +19 is consistent with 13 writes on the new relation and 6 on the new function (`the-writes.ts:55-68`, `94-99`).
- **The three reported logic changes:**
  - *Byte-ordered ledger comparison:* forced. The fixture's own files now sit at positions 9 and 10, and `ledger 10` sorts before `ledger 2`. Not weakened: each line still carries position, name and hash, and sortedness is judged apart (`without-the-bench.test.ts:226-227`, `243-244`; `upgrade/cases/the-texts.ts:95-98`).
  - *The auditor's planted principal:* follows the case's own sentence (`it-reads.ts:29`); planted, taken out and counted symmetrically (`the-rows.ts:21`, `51`, `97`).
  - *The owner's answer:* forced by the eighth function (`the-writes.ts:79`). It says only "not refused"; the NULL itself is asserted at `the-door-answers-the-caller.ts:65`.
- **Not verified:** a case renamed with weaker logic cannot be excluded from HEAD alone.
- **Correction:** the lead reads `git show --stat 17e4fe0a` and the diff of the non-expected `.ts` files.

**6 · (d) ASTRA A2 and B2 are answered.**
STANDS AFTER ATTEMPTED REFUTATION · no class
- **A2:** a missing row, an extra row and a changed earlier value are each red, apart, with exact lines (`the-comparison-goes-red.ts:31`, `39`, `49`). The comparison is the test's own and uses the committed text and a live reading, not a record the bench command keeps. The upgrade's difference is exact (`upgraded.test.ts:72-79`).
- **A2's second half** (first change to a populated table) is left open on purpose and said so (SPEC §2 item 2, `BUILD.md:505`).
- **B2:** the refusal is attempted on both tables of `os` (T1.5 here, lock 8 for `os.liveness`) and read from the catalogue for every table (T1.6, which goes red on a planted column grant). The clock's positive cases are green (lock 10, 32 cases).
- **Correction:** none.

**7 · (e) The locks.**
- **Code commit holds the two files only:** STANDS. The commit is made by explicit pathspec (`evidence/verdict-run.sh:11-17`).
- **Test commit holds tests and locks only:** UNVERIFIED (no git). Consistent with it: the six remade locks all show `lock=17e4fe0a`.
- **Every lock green at the code commit:** UNVERIFIED · class B.
  - The only output present says `LOCKS_RED pieces=12 red=0 owed=0`. No output I could read shows lock `piece-15` judged by `verify`; its 20 cases are green in the battery only (`battery.out:277`, `299`).
  - At the files' commit itself `verify --all` stays red, because the inventory row came in a later commit.
  - `candidate=8d08b59a…` in that output is a tree id (`foundation/lock/src/verify.ts:47`), not the commit `287ef299`.
  - **Correction:** read the second run's output. The Done note names the revision at which `pieces=13` is green and says it is not the files' commit.

**8 · (c) The test hands' reports.**
UNVERIFIED · class B
- SPEC §5 T2 and §3 require things to be "said in the hand's report": each line of FACTS §1C answered, what was settled at the catalogue, and the sweep's reach.
- No report is in the piece's folder. `real.snapshot.txt:181` and `186` carry the server's own layout, which the contract allows only when said.
- **Correction:** the answers go into the piece's record (the Done note or a SPEC section).

**9 · (f) What the contract gets wrong or leaves out.** All class B, text only.
- **a. Inventory row missing from SPEC §6 step 1.** It does not name `foundation/locks/inventory.json`, which produced the `lock-unlisted` offence. Correct SPEC §6 and the-chain.md §8 item 5: a new lock's inventory row rides in the lock commit.
- **b. The law is stale at HEAD.** It is under no lock, and FACTS.md named some of these lines; SPEC §1 dropped them. Correct them now, because pieces 16–28 "obey the-chain.md whole" (`BUILD.md:136`).
  - `the-chain.md:105-106`: a login's row "today in `os.liveness`" — now also in `os.principals`. This binds the fifth login of `BUILD.md:478`.
  - `:162-163`: the three logins now also hold EXECUTE on `os.fn_actor()`.
  - `:262-263`: "the delivery applies nothing" is false.
  - `:320`: the seeding half has landed.
  - `:4`: the header's revision.
- **c. Who rewrites piece 15's texts later.** T1.8 (`applied=1 standing=8`, exactly five lines) and the three texts in `principals/expected/` are true only while `0008` is the last file. Every later schema file must rewrite them and remake lock `piece-15`. Neither SPEC nor the-chain.md §8 item 2 says so, nor whether the difference is per file or from the anchor. Say it in §8 item 2.
- **d. Zero CEOs.** PLAN §2 C says "one row flagged as the CEO"; the table holds at most one. The owner can delete it and the chain stays green (`the-chain-again.ts:46-47`). The snapshot does not see rows, and off the bench rows are never believed (`the-chain.md:265-267`). SPEC §7 does not list this. Add it; whether a guard is owed is piece 16's contract.
- **e. NULL at later doors.** PLAN `:148` says every door checks authority. The door rule has no sentence that a door needing an actor refuses a NULL `fn_actor()` by an explicit test; a comparison with NULL neither matches nor refuses. Add one sentence to the-chain.md §3.

**10 · Older than this work.**
Class C
- One red case of `tools:test` (`tools.out:289`, the hook order). The brief says it is fixed in `fix(hooks)`; no output of that fix is in `blind/`, so I did not re-verify it.
