# Blind audit — stage 1, piece 16 (his sign-in, and the way to a door)

**How this was done:** read-only, no shell and no git in this pass. I ran nothing, hashed nothing and could not diff the two commits; every verdict rests on the files at HEAD and the lead's kept outputs.

## The first question

**By the ways the piece claims to have closed: no — nobody but the bound identity is answered as the CEO, reads a private `os:` topic, or makes an account.** I tried to refute each on the three chain files, the step and the cases, and none broke. The ways left open on purpose are held as cases named OPEN, plus the API's own login as a plain case.

**One road is neither closed, nor named, nor measured: a session of his own account through the e-mail one-time code or recovery (A1).** Until it is measured, "one human signs in — he" (PLAN §2 A) does not stand at the standard his words set.

## (a) Conditions and risks such a piece carries

- **Identity at the root:** every later door and his screen inherit whatever `fn_actor()` believes; a wrong belief here is wrong everywhere.
- **Trust by name:** two platform logins are believed by their names; their passwords and the signing secret become the wall.
- **Lifetime:** a believed token lives as long as the platform says, and no door looks at the session behind it.
- **First way in from outside:** `authenticated` now enters `os`, so every later grant to it is on HTTP at once.
- **Settings as structure:** the API's schema list is a role setting no schema file re-applies.
- **A credential on disk:** his password now lies in a file beside the logins' file.

## Findings

### A — blocks

**A1 · "Every other way … the platform's sign-in offers over HTTP closed; one human signs in" · UNVERIFIED**
- **Finding:** the e-mail provider must stay on for his password (`foundation/bench/supabase/config.toml:238`), and with it the one-time code and recovery for an existing address. The code is 6 digits (`:249`), lives an hour (`:251`), and verification is limited to 30 per 5 minutes per address of origin (`:226`).
- **Scenario:** a client with the public key or none (the gateway checks no key, MEASURED §A.1) asks `POST /auth/v1/otp`, `/magiclink` or `/recover` for `ceo@example.test`, then guesses at `POST /auth/v1/verify`. A hit is a real issued session whose `sub` is his: `true` at `rpc/fn_is_ceo`, and a join on his private topic.
- **Impact:** on the bench nothing new (the signing secret is public). On the company his address is real and the API is reachable.
- **Evidence:** every T1.1 case uses an address nobody holds (`foundation/tests/identity/cases/no-way-makes-an-account.ts:78-94, 147-158`). No case anywhere calls `/auth/v1/verify`. MEASURED §A4 and §A11 tried unknown addresses only; §B shows `/verify` gives a session on this stack. SPEC §7 does not name it.
- **Not checked by me:** whether the service stores a code when its mailer is the no-op one, and whether the rate limit applies behind the gateway.
- **Correction required:** measure for his address — the three requests' answers, whether a code is stored, a wrong code's answer, and how many tries are allowed. Then either close it (a mail hook that refuses, or the longest code and shortest life the service takes) or hold it as a case named OPEN with its PLAN §12 row and a line in SPEC §7.

### B — fixed in this pass

**B1 · "The lead sees it red at the tests' commit for the right reason (the chain files and the step absent)" · REFUTED in part**
- **Finding:** the red run judged `piece-16` and `piece-15` only (`evidence/verdict-run.sh:11`). The step's 24 cases live under lock `piece-1`, which was not judged at `00b19f74`; nor were locks 5–10 and 13, all remade.
- **Finding:** piece-16's set-up died at the API wait, before `ceo` (`evidence/verify-red-piece-16.err:22`, `404 PGRST202` where `401 42501` was expected). So the step's absence was seen red by nobody. T1's report leans on "the lead's check" for exactly these cases and says exit 2, while the usage line exits 1 (`foundation/bench/src/cli.ts:73`).
- **Standing part:** piece-15 was red for the right reason (`verify-red-piece-15.err:33, 40`: `applied=8` where `9` is spelled). The `candidate=` id is the tree's, not another commit (`foundation/lock/src/verify.ts:47`).
- **Correction required:** `foundation:verify piece-1 --rev 00b19f74`, then piece-9 and piece-6; keep the outputs. Correct the header comment at `foundation/tests/identity/the-way-in-on-a-fresh-instance.test.ts:22-23` ("red at `ceo`").

**B2 · "A claim is believed only when login AND role AND the claim's role" · STANDS in the code, one conjunct unheld by any case**
- **Finding:** `current_setting('role', true) = 'authenticated'` (`db/functions/fn_actor.sql:26`) can be removed and no case goes red. For `authenticator` the schema wall answers first (`foundation/tests/principals/cases/the-platforms-own-logins.ts:60-66`, green with the files absent and under T2's loose door).
- **Finding:** no SQL case names `supabase_admin`, the second believed login. Its positive is held only over the socket.
- **Correction required:** one case on the superuser's session — the claims said, role not switched → `false`; switched → `true`. Or a sentence in SPEC §2 item 3 that the conjunct has no case and why.

**B3 · SPEC §7's known limits · REFUTED (one left out)**
- **Finding:** his token lives a week (`config.toml:182`), and no door looks at the session (decision 3). A token of his is believed after sign-out, after a password change, and after his account is removed while the row stays bound — there the step answers `platform-refused` and the door still answers `true`.
- **Evidence:** `foundation/tests/identity/cases/the-door-over-http.ts:12-14` says the token cannot expire within a run.
- **Correction required:** a line in §7 and a PLAN §12 row. Or a short life on the bench, which makes T1.4's expired case a real token's.

**B4 · `the-chain.md` after this piece — what is now untrue**
- **Header and §7 item 3:** the eighth file as the last; the upgrade delivers `0008` and `0009` (`applied=2`).
- **§2:** the install order lacks `instance ceo`, and there is no row for its answers.
- **§3, function files:** "a door that needs an actor refuses nobody by an explicit test … never lets a NULL actor fall through a comparison" — `fn_is_ceo()` compares and answers false; it is the named exception. "A setting its work depends on is fixed by the door" — `fn_actor()` reads `role` and `request.jwt.claims`, which it does not fix.
- **§3, schema files:** nothing says a file may set a platform role's setting or send a NOTIFY.
- **§4:** "`os.fn_actor()` answers a session's principal by its login, and NULL for every other session"; the table lacks `authenticated` (USAGE on `os`, EXECUTE on `fn_is_ceo()`) and the installer's EXECUTE through its membership.
- **§6:** outside text 24 → 26 lines, separation 234 → 238; a fifth committed text exists (the baseline).
- **§8 item 2:** "the fixture chains drop it first" is untrue for a door a policy depends on.
- **§9:** the baseline row is only partly closed (the server-level `supautils.*` settings are in no text); the wall row goes; three new rows are owed.

**B5 · The piece against the cut and the plan · the records owe the difference**
- **Finding:** BUILD.md §6 (16) says "the foundation's read schema", "he reads the marked row", "a second account made by the install step" and "the read policy admits his principal". None is what was built — each by decision, none breaking PLAN §2 A.
- **Finding:** piece 35's "functions or views behind the policy of piece 16" (BUILD.md:348-349) cannot hold. T1.5 and the widened T1.6 make any grant on a relation of `os` to `authenticated` red, and no row policy exists.
- **Finding:** the OPEN cases cite PLAN §12 rows that are not in §12 at HEAD (lines 1344-1378).
- **Finding:** PLAN §12's row for what the bare seat reaches (line 1352) must now name `ceo.json`.
- **Correction required:** the Done note and the §12 rows; piece 35's sentence corrected to doors only.

**B6 · "A principal row that makes `fn_actor()` answer the wrong one" · STANDS today, unguarded**
- **Finding:** no constraint refuses a service row whose login is `authenticator` or `supabase_admin` (`db/schema/0008-principals.sql:18-25`). With such a row the first branch (`fn_actor.sql:21`) answers that service to every API request, and he is answered `false`.
- **Impact:** only the owner writes rows today. The first later door granted to `authenticated` that uses `fn_actor()`'s answer inherits it.
- **Correction required:** a line in SPEC §7, and a check in the next chain file that touches principals.

**B7 · "Nothing a case reads of a credential is printed" · STANDS, one narrow gap**
- **Finding:** the baseline masks only names holding `secret` (`foundation/tests/identity/fixtures/the-baseline.ts:31`). A red comparison prints the value of any other new setting, for example one named `…key`.
- **Correction required:** mask `secret|key|token|password`.

### C — older than this work

- **C1:** a `.writing` file with a password stays if the process is killed between open and rename (`foundation/bench/src/the-logins-file.ts:97-111`).
- **C2:** every login may `NOTIFY pgrst` (the-chain.md §5) — it can now force reloads of the API that serves `os`.
- **C3:** a foreign instance is answered `no-instance` (`foundation/bench/src/ceo.ts:180`, as `logins.ts:211`).
- **C4:** the comment above `config.toml:182` speaks of another deployment.

## (b) The three chain files — STANDS AFTER ATTEMPTED REFUTATION

- **Against the contract:** the three files read line for line as the contract's. The snapshot holds `0009`'s hash (`real.snapshot.txt:663`) and `bench.out` step 05 says `SNAPSHOT_EQUAL lines=714`.
- **Against §3:** name, `set local role`, first form with its function file, house form, schema-qualified relations and types, grants on its own function only — all kept, with the two sentences of B4 as the exceptions.
- **Not the two logins, answered as him:** no.
  - `SET ROLE` never changes `session_user`; `SET SESSION AUTHORIZATION` is a superuser's.
  - Another owner's definer changes neither the login nor the `role` setting.
  - A setting said for the session or a transaction is read only behind the login test.
  - The door is never inlined (definer with a `SET` clause), so its `search_path` holds.
- **The nested CASE:** stands, also while planning. The planner's estimate folds the login test to a constant before it reaches the arm, so nothing is parsed on another login's session. T2's no-JSON case holds this.
- **Odd claims:** an array, an object or a scalar yields NULL or a text that never equals a uuid's.
- **Two rows matched:** impossible; `login` and `sign_in` are each unique.
- **`fn_is_ceo()`:** `exists` is never NULL; nobody is `false`.
- **A failed pass:** the closed form stays — the API serves `os`, the door answers `false`, no private topic is read. Closed.
- **What `authenticated` can now reach:** the schema's names; the row types of `os.liveness`, `os.principals` and `os.realtime_messages` (no data); EXECUTE on `fn_is_ceo()`. Nothing else: no grant on either table or the view, no EXECUTE on the other three doors. The installer gains the same through its INHERIT membership (`real.separation.txt:158`).
- **The altered policy:** it is `to authenticated` alone. `anon` has no policy; `service_role`, the superuser and the installer pass row security (held as OPEN).
- **Role settings reset:** `os` stops being served and `public` is served again — closed for us. No schema file re-applies it, and nothing watches a living instance.
- **`authenticated`'s 8s:** it is the platform's own value on the bench, so the statement is never shown to change anything.
- **The two NOTIFYs:** sent at commit, never after a rollback. No text sees them, and `CHAIN_GREEN` does not say the API reloaded.

**UNVERIFIED:** whether a client already joined keeps receiving after his row is unbound. HTTP has that case (`the-door-over-http.ts:36-41`); the topic has none. Piece 35's subscription will meet it.

## (c) The step — STANDS AFTER ATTEMPTED REFUTATION

- **Secrets:** no secret reaches an error, a log line, a refusal or a child's environment. The platform tool's output is dropped whole (`the-sign-in-service.ts:58-61`); refusals carry method, path, status and error code only.
- **The file:** written whole at mode 600, read only through a no-follow descriptor.
- **Binding:** it binds only an empty row, never rebinds, and takes up an account only when the file names it and its password signs in as that id (`ceo.ts:133`).
- **Race:** two runs are serialised by the host lock; a session outside it loses atomically (`ceo.ts:71`).
- **Left behind, healed by the next run:** an unbound account when the run dies before the file is written; a session if the sign-out fails.
- **The admin key's road:** the keys and the API address come from the tool's reading of the config, not the running stack. The sign-up check, the admin key and the new password go to whoever answers on the loopback port before that listener is proven this instance's (`ceo.ts:142-143`). On the bench the key is public.
- **Reasons:** each is reachable. `bound-to-another` says three different faults — another sign-in, a lost or wrong-mode file, an account bound to another row.

## (d) The tests

- **T1.1:** each sentence has its case, except A1's road.
- **T1.3:** every named refusal has a case.
- **T1.5:** the other doors are a fixed list of three, but the API's own description as him is the catch-all (`nothing-else-of-os.ts:96`).
- **T1.9:** the three OPEN cases are the mechanism's limits, not defects this piece could cheaply close. Not tried: whether taking `service_role`'s SELECT on `realtime.messages` would close the admin key's join.
- **Hand-written texts:** T1 settled three baseline lines at the catalogue and says which.
- **Weakened cases:** I could not read the test commit's diff. At HEAD the turned cases spell the stricter refusal, at the object instead of the schema.

## (e) Locks and commits

- **Bench:** `bench.out` says `BENCH_GREEN rev=3bf24ac6 steps=27`, typecheck ok, `LOCKS_GREEN pieces=14`, tree clean.
- **Code commit:** made by explicit paths, the ten named files (`verdict-run.sh:16-17`).
- **Tests' commit:** "tests and locks only" is UNVERIFIED by me (no git).
- **Red checks:** see B1.

## (f) What later pieces will trip over

- **Doors only:** a view cannot serve his screen (B5).
- **Every door granted to `authenticated`** is also the installer's, and is listed by the API to any signed-in client.
- **`fn_actor()` names the bench's broadcast login;** the company's is unmeasured and would be a new function file.
- **The company's step:** the bench step deletes any unbound account under his address that its file does not name — that must not carry over.
