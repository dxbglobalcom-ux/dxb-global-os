# T2 — piece 16: what the ninth schema file and the fourth door move in the locked directories (report, 2026-12-08)

Hand: T2 (test hand). Tree: HEAD `527ba5d1` plus the working tree. Nothing committed, staged or stashed; no lock made.
`db/`, `foundation/bench/`, `foundation/locks/`, `foundation/contracts/` untouched by me: the three chain files stand as
found (SHA-256 `2bdd8c37…c809`, `0470227e…2cd9`, `5c29c450…7645` — the contract's), the code hand's bench files unopened
(only `foundation/bench/src/index.ts`'s export lines read). The bench was `INSTANCE_ABSENT` before and is after.
Every run's output: `/tmp/claude-1000/s/837983759037/scratchpad/t2/runs/`.

## 0. Where the contract could not hold — the fixture chains (read first)

SPEC §5 T2 and the-chain.md §8 item 2 expect "the fixture chains' drop list" (`dropTheRealChainsDoors`) to grow by the
new door. Measured on a bench instance (`node foundation/chain/src/cli.ts up --root <fixture root>`, probe
`scratchpad/t2/probe.mjs`, rolled back):
- The fixture chain opens with the real schema files, 0009 among them, which makes `os.fn_is_ceo()` in its first form;
  its functions pass holds only the fixture's own files → `OFFENCE orphan fn_is_ceo()` / `CHAIN_RED manifest offences=1 applied=11`.
- On top of the real chain the door cannot be dropped first: the owner's `drop function os.fn_is_ceo()` →
  `2BP01 cannot drop function os.fn_is_ceo() because other objects depend on it | policy os_broadcast_read on table realtime.messages depends on function os.fn_is_ceo()`.
- `fn_is_ceo.sql` cannot be made where `os.fn_actor()` does not stand: `42883 function os.fn_actor() does not exist`
  (`check_function_bodies` on).
- With the real `fn_actor.sql` and `fn_is_ceo.sql` beside the fixture's own: `CHAIN_GREEN applied=0 standing=11 functions=5 reference=1`.

**Road taken (the lead to confirm):** the fixture chains carry the real chain's two function files, read from
`db/functions` at run time exactly as the real schema files are (`REAL_FUNCTION_FILES` in
`snapshot/fixtures/the-chains.ts`; one copy in the repository; a test holds them byte-equal). The drop list shrinks to
the broadcast's door and the beat's. Consequences: every fixture chain says `functions=5` (was 3); `fixture.snapshot.txt`
and `b.snapshot.txt` carry both doors' lines. The alternative (all four real doors carried, no drop list) changes more.

## 1. Files — 64 under foundation/tests: 58 changed, 1 removed, 5 new; +1,004 −411 lines

| + | − | file — what moved |
|---|---|---|
| 1 | 1 | auditor/cases/before-the-call.ts — name: nine functions |
| 1 | 1 | auditor/cases/it-reads.ts — name: nine definitions |
| 1 | 1 | auditor/cases/who-it-is.ts — name: nine functions |
| 5 | 4 | auditor/fixtures/the-lists.ts — FUNCTIONS + os.fn_is_ceo; the read policy's text with `AND os.fn_is_ceo()` |
| 13 | 2 | auditor/fixtures/the-writes.ts — `os.fn_is_ceo`: ALLOWED (answers false); ITS_OWN_DROP: the owner's DROP is `2BP01 …` |
| 1 | 1 | auditor/without-the-bench.test.ts — name: nine functions |
| 2 | 2 | bench-command/fixtures/the-model.ts — usage line `<up\|down\|fresh\|status\|logins\|auditor\|ceo>` (×2) |
| 3 | 3 | broadcast/cases/delivery-not-over-http.ts — bearer "his access token"; comment |
| 0 | 27 | broadcast/cases/delivery-open-sign-up.ts — REMOVED: turned into delivery-sign-up-closed.ts (stage the deletion) |
| 52 | 0 | broadcast/cases/delivery-sign-up-closed.ts — NEW: the turned case, sign-up answered closed (spelled) |
| 47 | 0 | broadcast/cases/delivery-refused-to-another-account.ts — NEW: an account not his refused the private topic |
| 1 | 1 | broadcast/cases/delivery-to-a-signed-in-client.ts — comment: the reader is his |
| 2 | 2 | broadcast/cases/door-final-state.ts — the read policy's text and name |
| 5 | 4 | broadcast/cases/door-who-may-call.ts — authenticated refused at the function and the view, not the schema |
| 19 | 10 | broadcast/delivery-on-a-fresh-instance.test.ts — set-up runs `ceo` (CEO_BOUND, output checked first); another account; the two cases registered |
| 9 | 6 | broadcast/fixtures/delivery-scene.ts — his client; `signedInAsAnother`; the sign-up's address |
| 60 | 24 | broadcast/fixtures/the-clients.ts — his sign-in through `ceoSignIn`; another account by the admin key; bearer; `holdsNothingOfHisSignIn` |
| 2 | 2 | clock/on-a-platform-closed-to-public.test.ts — T1.9 e `applied=4 standing=9 functions=4` |
| 11 | 5 | liveness/cases/every-door-in-the-house-form.ts — four doors, `os.fn_is_ceo(): in the house form` in both verdict lists |
| 8 | 8 | liveness/cases/the-chain-again.ts — `standing=9 functions=4` ×5; nine and four files |
| 13 | 2 | liveness/cases/who-may-call.ts — authenticated refused at the door; anon, service_role at the schema |
| 5 | 5 | liveness/on-a-fresh-instance.test.ts — `applied=9 standing=9 functions=4` |
| 1 | 1 | outside/cases/pinned-limits.ts — `standing=14 functions=5` |
| 20 | 11 | outside/cases/the-build.ts — B.2 `applied=7 standing=9 functions=4`, `lines=26`; B.3–B.5 counts; two lines naming os |
| 6 | 3 | outside/cases/the-fifth-file.ts — B.2d: the read policy's final state (its text, its dependency on fn_is_ceo) |
| 76 | 0 | outside/cases/the-ninth-file.ts — NEW: THE_NINTH_FILES_LINES, B.2i reads each thing's final state |
| 8 | 6 | outside/cases/the-texts.ts — real text = third + fifth + ninth (2, 21, 2); further root twelve files |
| 7 | 6 | outside/cases/the-third-file-on-shapes.ts — C1 count, the four doors new in os |
| 2 | 0 | outside/expected/{real,fixture,further}.outside.txt — each the same two lines (24→26, 82→84, 136→138) |
| 30 | 23 | principals/cases/no-login-holds-a-table-of-os.ts — T1.6 widened, two plants |
| 25 | 148 | principals/cases/nothing-makes-it-someone-else.ts — T1.4 on the shared fixture; both doors asked |
| 102 | 0 | principals/cases/the-platforms-own-logins.ts — NEW: five T1.4 cases of the platform's logins, each alone |
| 180 | 0 | principals/fixtures/the-claims.ts — NEW: the claims, the five ways, the two doors, the binding |
| 4 | 4 | principals/cases/the-chain-again.ts — `applied=0 standing=9 functions=4` |
| 11 | 3 | principals/cases/the-door-answers-the-caller.ts — T1.3: authenticated refused at the door |
| 6 | 3 | principals/on-a-fresh-instance.test.ts — count `applied=9 standing=9 functions=4`; new cases registered |
| 4 | 3 | principals/upgraded.test.ts — from the anchor `applied=2 standing=9 functions=4` |
| 7 | 4 | roles/cases/the-roles.ts — B.4: authenticated's USAGE the one grantee outside the five |
| 32 | 6 | separation/cases/attempts-other-direction.ts — C.7 split; new step C.7 (piece 16) for authenticated |
| 2 | 2 | separation/cases/text-clean.ts — `applied=9 standing=9 functions=4` |
| 11 | 6 | separation/cases/text-definer.ts — C3 turned: one definer line, the CEO door's; 85 grant-function routines, 10 definers |
| 10 | 8 | separation/cases/text-real.ts — depends +1; definer line; 238 lines; 14 shared grant lines |
| 4 | 0 | separation/expected/real.separation.txt — 234 → 238 lines |
| 2 | 2 | separation/the-text-on-a-fresh-instance.test.ts — the renamed C3 registered |
| 4 | 4 | snapshot/a-file-left-out.test.ts — C.1 `applied=10 standing=10 functions=5`, ledger 11 9004; C.3/C.4 `standing=11 functions=5` |
| 1 | 1 | snapshot/cases/clean.ts — `applied=9 standing=9 functions=4` |
| 1 | 1 | snapshot/cases/routines-policies-grants.ts — `standing=11 functions=5` |
| 8 | 2 | snapshot/cases/the-audit-reading.ts — §11.1 row 6: pg_temp only in the carried doors' two setting lines |
| 2 | 2 | snapshot/cases/the-fixture.ts — B.6 two doors dropped, `standing=11 functions=5` |
| 6 | 4 | snapshot/cases/the-tied-relations.ts — 9b §5.2b: the ninth file's predicate is what is put back |
| 1 | 1 | snapshot/cases/the-vocabulary-extension-outside.ts — GREEN_AGAIN `standing=11 functions=5` |
| 6 | 3 | snapshot/cases/what-the-chain-does-not-see.ts — B.5: authenticated's USAGE re-owned on both sides |
| 34 | 3 | snapshot/expected/fixture.snapshot.txt — 775 → 806 lines |
| 24 | 3 | snapshot/expected/real.snapshot.txt — 693 → 714 lines |
| 7 | 5 | snapshot/fixtures/changes.ts — drop list: broadcast and liveness_beat |
| 42 | 12 | snapshot/fixtures/the-chains.ts — REAL_SCHEMA_FILES + 0009; REAL_FUNCTION_FILES; THE_CEO_DOOR; fixtureRoot |
| 6 | 4 | snapshot/without-the-bench.test.ts — the real nine; five function files, the carried two byte-equal to db/functions |
| 5 | 5 | upgrade/cases/the-texts.ts — B_ONLY ledger 12; ledger case; twelve/thirteen files, five function files |
| 3 | 3 | upgrade/clean.test.ts — `applied=12 standing=12 functions=5`; C `standing=13` |
| 35 | 4 | upgrade/expected/b.snapshot.txt — 791 → 822 lines |
| 1 | 1 | upgrade/fixtures/the-roots.ts — C_LEDGER_LINE ledger 13 |
| 3 | 3 | upgrade/upgraded.test.ts — C.1 `applied=11 standing=11 functions=5`; C.4/C.5 `standing=12/13` |

Every hand-written code file stays under 20,000 bytes (largest: auditor/fixtures/the-lists.ts, 16,800). No new file's
name holds secret, token, password or key; no import leaves foundation/tests (`ceoSignIn` through `@dxb-foundation/bench`).
`pnpm -s exec tsc -p foundation/tsconfig.json` (tests included) → exit 0.

## 2. Written by hand, settled at the catalogue — no difference

Lines composed from the contract's three files and each text's own form; my typed body lines checked against the files'
bytes (`diff`, equal). Placed by `scratchpad/t2/place-lines.py` (removes exact lines, adds, sorts by bytes, fails on an
absent or doubled line).
- **real.snapshot.txt +24 −3 (714):** the CEO door — `comment function os.fn_is_ceo() 00001|door: whether the calling
  session is the CEO's — true or false, never nothing`, `function os.fn_is_ceo() kind f owner os_owner language sql
  returns boolean definer t volatility s strict f parallel u leakproof f cost 100 rows 0`, 3 body lines, its setting,
  `grant function os.fn_is_ceo() to authenticated EXECUTE option f by os_owner stored` and os_owner's; `grant schema os to
  authenticated USAGE option f by os_owner stored`; fn_actor's body 00002–00014 (old 00002–00003 out); `policy-using
  realtime.messages os_broadcast_read (… AND os.fn_is_ceo())`; `ledger 9 0009-his-sign-in.sql schema 2bdd8c37…c809 runner 1`.
  Role settings: no line — the snapshot prints settings of chain roles and of all roles only (as §6 says).
- **fixture / b.snapshot.txt:** the same, plus fn_actor whole (comment, function, 14 body lines, setting, four grants),
  ledger 9 = 0009 and the fixture's shifted (10 9003, 11 9004; B 12 9005; C_LEDGER 13 9006).
- **real.separation.txt +4 (238):** the two `grant` lines (USAGE, EXECUTE to authenticated); `definer function
  os.fn_is_ceo() owner os_owner` (the rule gives it: a grant line names a definer); and `depends policy os_broadcast_read
  on realtime.messages on function os.fn_is_ceo()` — **not in SPEC §4's list**: §6's `depends` rule (a dependency with
  its ends on different sides) gives it, the policy standing where its table does.
- **outside texts +2 each** (§3 below).
Each text equal at its first green run: snapshot B.1 (`SNAPSHOT_EQUAL`), B.6, C.4; upgrade clean/C.4; separation B.1;
outside B.2 (`OUTSIDE_EQUAL lines=26`, printed byte for byte), B.3–B.5.

## 3. What the outside inventory sees (SPEC §3 left it to measure)

It reads `pg_db_role_setting` (identity `setting for <role> in *`, a dotted value said `<hidden>` into the digest) and
`pg_depend`. Measured by outside B.2 equal and B.2i:
- `changed row pg_db_role_setting setting for authenticator in *` — `pgrst.db_schemas=os` added. Final state (B.2i):
  `lock_timeout=8s, pgrst.db_schemas=os, session_preload_libraries=supautils, safeupdate, statement_timeout=8s`.
- `authenticated statement_timeout=8s`: **no line** — the platform's value already; final state `statement_timeout=8s`.
- the altered policy: its own row stays `added row pg_policy …` (added from fresh, whatever its text); its new
  dependency is a line: `added row pg_depend policy os_broadcast_read on realtime.messages -> function os.fn_is_ceo() n`.
- the two notices leave nothing. Accepted lines' cases: B.2i (new, the-ninth-file.ts) and B.2d (the policy's text, turned).

## 4. Differences between the contract and the catalogue (settled, named)

1. Fixture chains (§0).
2. **SPEC §5 T2: "authenticator not switched, with the claims — false".** The catalogue answers **refused at the schema**
   (42501, both doors): 0009 gives USAGE to authenticated alone, and authenticator is its member with INHERIT f
   (`member authenticated has authenticator admin f inherit f set t`). The case is written to that and says so in a comment;
   one line to change if the lead wants otherwise.
3. The separation `depends` line (§2).
4. Missed by MEASURED §F's list (all now turned): broadcast/door-who-may-call (authenticated at the schema for os.broadcast
   and the view), broadcast/door-final-state and outside B.2d (the read policy's text), roles B.4 (no grantee of os
   outside the five), snapshot 9b §5.2b (its undo put 0005's predicate back), snapshot B.5 (re-owned schema grants),
   snapshot §11.1 row 6 (`pg_temp` now in the fixture text), outside B.3 (lines naming os), separation text-real and C3,
   the auditor's owner DROP (2BP01).
5. Found, harmless: the installer holds EXECUTE on os.fn_is_ceo() through its membership of authenticated (INHERIT t) —
   as itself it is answered `false`, not refused.

## 5. Logic changes, old → new — and why none is weaker

- T1.4 (services, owner): lines now ask both doors (`fn_actor() <key>; fn_is_ceo() 42501 … fn_is_ceo` / owner `null; false`);
  all old assertions kept; the authenticator part moved to its own cases (below), turned per SPEC.
- New, each alone (the-platforms-own-logins.ts): installer as itself / as authenticator / then authenticated; authenticator
  not switched; "the API's own login speaks for whom it says" (switched: claims → true; claim.sub alone, rolled back →
  false; unbound → false); the claim's role (service_role, anon false; authenticated true as the instrument); claims in no
  JSON from each service login, the owner and the installer-as-authenticated — the same answers, no error.
- T1.3, liveness T1.6, broadcast T1.3, separation C.7: authenticated "refused at the schema" → "refused at the function /
  view / each object in os, at the schema in os_chain and os_clock" — the exact refusal spelled; C.7 adds that the
  catalogue permits it exactly `call os.fn_is_ceo()` and every sent attempt is refused. anon and service_role unchanged.
- roles B.4: `[]` → `["authenticated"]` plus authenticated's exact privilege (`USAGE`, no CREATE); anon, service_role none.
- separation C3: "no definer line" → exactly one, the CEO door's, and its only grantee authenticated.
- T1.6: asks 8 roles (was 4); two plants seen red inside the case.
- snapshot row 6: `includes("pg_temp") false` → the lines holding pg_temp are exactly the two carried doors' search-path
  lines, and no `pg_toast_temp`, no `snap_temp` (the old proxy held only while no door was in the fixture).
- broadcast: "a session" → `refused: Signups not allowed for this instance`, no account under the address, refused on
  the topic; signed-in clients are his (one fixture change); his token as HTTP bearer still reaches nobody (202).

## 6. Red, seen (one-off trials, all undone; harness `scratchpad/t2/red/`)

- Loose `fn_actor()` (believes any session, claim.sub first, the role ignored) planted around every `T1.4…` case,
  seen believing, put back from fn_actor.sql (body read back equal): 5 of 6 red — owner `fn_is_ceo() true`; installer
  `true`; switched login claim.sub alone `true`; claim role service_role `true`; no-JSON `22P02` (even from os_engine);
  "not switched" stays green (held at the schema). `runs/principals.LOOSE.out`.
- SELECT on os.liveness granted to authenticated around C.7 (piece 16): red, `'select os.liveness → allowed'`. `runs/separation-attempts.PLANTED.out`.
- 0005's read rule put back around the new broadcast case: red, the other account `SUBSCRIBED`; 22 others green. `runs/broadcast-delivery.OLDRULE.out`.
- Texts, counts, B.2i and the sign-up case: red at the tests' commit (files and step absent) — the lead's check.

## 7. Runs with the files present — every directory, file by file

Command, per file: `bash /tmp/claude-1000/s/837983759037/scratchpad/t2/run1.sh <dir>/<file>.test.ts` = from the repository
root `timeout 190 pnpm -s exec vitest run --config foundation/tests/vitest.config.ts --reporter=verbose <dir>/<file>.test.ts`.

| directory | files | tests passed / of |
|---|---|---|
| additions | 17 | 242 / 242 |
| auditor | 2 | 362 / 362 |
| bench | 18 | 276 / 276 |
| bench-command | 22 | 578 / 578 |
| broadcast | 3 | 78 / 78 |
| chain | 4 | 138 / 138 |
| clock | 2 | 32 / 32 |
| liveness | 1 | 32 / 32 |
| lock | 17 | 300 / 300 |
| outside | 3 | 182 / 182 |
| passes | 4 | 251 / 251 |
| principals | 2 | 25 / 25 |
| roles | 2 | 55 / 55 |
| separation | 4 | 176 / 176 |
| snapshot | 3 | 119 / 119 |
| upgrade | 5 | 162 / 162 |
| **all** | **109** | **3,008 / 3,008 — none failed, none skipped** |

Longest file: bench/planted-on-the-make 129 s. Red runs on the way, mine and fixed: snapshot row 6 (§5), outside B.2i
(my `order by 1 collate` made `1` a literal). The per-file table is §10.

## 8. Not green; defects

None red. No defect seen in the chain files or the bench's code by what my cases exercise: `ceo` → `CEO_BOUND
sign_in=<uuid> sysid=<n>`, exit 0, its output holding nothing of his password; `ceoSignIn` signs him in; sign-up answers
closed. Not measured by me: HTTP to `rpc/` (T1's), how long the API takes to serve os.

## 9. Not done — the lead's or T1's

Locks to make again for these files: piece-5 (roles), 6 (outside, snapshot, upgrade), 7 (separation), 8 (liveness),
9 (broadcast), 10 (clock), 13 (auditor, bench-command), 15 (principals); the deletion of delivery-open-sign-up.ts staged;
commits; `--only proof`; `verify`; the-chain.md §8 item 2 ("the fixture chains drop it first" no longer holds for a door a
schema file makes — §0) and §6's separation lines. T1's `foundation/tests/identity/` and the step's bench cases: not written.

## 10. Every final run

| file (final run) | tests | duration |
|---|---|---|
| additions/caller-environment.test.ts | 17 passed (17) | 1.29s |
| additions/command-exits.test.ts | 18 passed (18) | 1.30s |
| additions/command-order-and-no-git.test.ts | 11 passed (11) | 777ms |
| additions/command-reads-only-commits.test.ts | 7 passed (7) | 746ms |
| additions/commit-graph-not-obeyed.test.ts | 3 passed (3) | 311ms |
| additions/git-failures.test.ts | 13 passed (13) | 798ms |
| additions/history-not-whole.test.ts | 7 passed (7) | 594ms |
| additions/index-not-read.test.ts | 12 passed (12) | 685ms |
| additions/negated-side.test.ts | 4 passed (4) | 323ms |
| additions/office-words.test.ts | 37 passed (37) | 152ms |
| additions/place-of-a-path.test.ts | 74 passed (74) | 156ms |
| additions/reader-gone.test.ts | 3 passed (3) | 320ms |
| additions/report-kinds-and-places.test.ts | 7 passed (7) | 441ms |
| additions/report-octopus-and-gitlink.test.ts | 2 passed (2) | 293ms |
| additions/report-range.test.ts | 17 passed (17) | 527ms |
| additions/report-text.test.ts | 6 passed (6) | 353ms |
| additions/the-throwaway-repository.test.ts | 4 passed (4) | 232ms |
| auditor/on-a-fresh-instance.test.ts | 336 passed (336) | 45.32s |
| auditor/without-the-bench.test.ts | 26 passed (26) | 310ms |
| bench-command/a-failed-proof-on-a-real-instance.test.ts | 3 passed (3) | 70.54s |
| bench-command/a-stopped-proof-on-a-real-instance.test.ts | 3 passed (3) | 4.11s |
| bench-command/every-step-red.test.ts | 115 passed (115) | 12.22s |
| bench-command/only-proof.test.ts | 103 passed (103) | 10.96s |
| bench-command/only-what-it-made.test.ts | 19 passed (19) | 2.19s |
| bench-command/the-guard-before-the-rows.test.ts | 18 passed (18) | 3.30s |
| bench-command/the-guard-on-a-real-instance.test.ts | 2 passed (2) | 75.39s |
| bench-command/the-inventories.test.ts | 52 passed (52) | 4.08s |
| bench-command/the-last-resort.test.ts | 6 passed (6) | 792ms |
| bench-command/the-look.test.ts | 49 passed (49) | 436ms |
| bench-command/the-proof-on-a-real-instance.test.ts | 2 passed (2) | 77.21s |
| bench-command/the-records.test.ts | 10 passed (10) | 1.79s |
| bench-command/the-refusals.test.ts | 27 passed (27) | 1.89s |
| bench-command/the-removal.test.ts | 53 passed (53) | 7.10s |
| bench-command/the-revision.test.ts | 12 passed (12) | 2.37s |
| bench-command/the-starter.test.ts | 15 passed (15) | 4.45s |
| bench-command/the-stop-between.test.ts | 11 passed (11) | 6.21s |
| bench-command/the-stop.test.ts | 7 passed (7) | 3.25s |
| bench-command/the-upgrade.test.ts | 35 passed (35) | 4.22s |
| bench-command/the-whole.test.ts | 9 passed (9) | 1.70s |
| bench-command/the-witness.test.ts | 8 passed (8) | 6.54s |
| bench-command/the-words.test.ts | 19 passed (19) | 803ms |
| bench/a-change-keeps-the-host-lock.test.ts | 6 passed (6) | 25.80s |
| bench/closed-to-the-environment.test.ts | 55 passed (55) | 351ms |
| bench/every-package-is-typechecked.test.ts | 7 passed (7) | 406ms |
| bench/guard-connection.test.ts | 20 passed (20) | 221ms |
| bench/guard-decision.test.ts | 8 passed (8) | 209ms |
| bench/host-lock.test.ts | 12 passed (12) | 3.19s |
| bench/instance-unfinished.test.ts | 6 passed (6) | 15.63s |
| bench/instance.test.ts | 18 passed (18) | 38.14s |
| bench/no-unchecked-removal.test.ts | 24 passed (24) | 923ms |
| bench/planted-on-the-logins.test.ts | 9 passed (9) | 36.74s |
| bench/planted-on-the-make.test.ts | 4 passed (4) | 128.75s |
| bench/pure-decisions.test.ts | 39 passed (39) | 229ms |
| bench/removal-authority.test.ts | 25 passed (25) | 218ms |
| bench/state-directory.test.ts | 6 passed (6) | 533ms |
| bench/status-of.test.ts | 15 passed (15) | 215ms |
| bench/the-removal-proved.test.ts | 6 passed (6) | 36.29s |
| bench/what-a-make-meets.test.ts | 5 passed (5) | 27.21s |
| bench/where-a-connect-stopped.test.ts | 11 passed (11) | 8.37s |
| broadcast/delivery-on-a-fresh-instance.test.ts | 23 passed (23) | 80.15s |
| broadcast/delivery-watch-without-the-bench.test.ts | 14 passed (14) | 9.52s |
| broadcast/the-door-on-a-fresh-instance.test.ts | 41 passed (41) | 34.52s |
| chain/answer.test.ts | 13 passed (13) | 330ms |
| chain/compare.test.ts | 16 passed (16) | 325ms |
| chain/on-the-bench.test.ts | 76 passed (76) | 65.66s |
| chain/read-chain.test.ts | 33 passed (33) | 340ms |
| clock/on-a-fresh-instance.test.ts | 23 passed (23) | 39.07s |
| clock/on-a-platform-closed-to-public.test.ts | 9 passed (9) | 39.90s |
| liveness/on-a-fresh-instance.test.ts | 32 passed (32) | 35.88s |
| lock/judge-run.test.ts | 20 passed (20) | 157ms |
| lock/judge-structure.test.ts | 28 passed (28) | 157ms |
| lock/lock-anew-refusals.test.ts | 36 passed (36) | 8.74s |
| lock/lock-anew.test.ts | 21 passed (21) | 27.58s |
| lock/lock-baseline.test.ts | 8 passed (8) | 4.16s |
| lock/lock-closure.test.ts | 10 passed (10) | 13.04s |
| lock/lock-command.test.ts | 27 passed (27) | 11.92s |
| lock/pure-texts.test.ts | 25 passed (25) | 162ms |
| lock/verify-all-whole.test.ts | 7 passed (7) | 17.41s |
| lock/verify-all.test.ts | 5 passed (5) | 10.25s |
| lock/verify-anew-reading.test.ts | 38 passed (38) | 18.70s |
| lock/verify-anew.test.ts | 16 passed (16) | 27.62s |
| lock/verify-copy.test.ts | 6 passed (6) | 11.47s |
| lock/verify-judge.test.ts | 6 passed (6) | 5.97s |
| lock/verify-one-candidate.test.ts | 14 passed (14) | 12.24s |
| lock/verify-run.test.ts | 14 passed (14) | 19.49s |
| lock/verify-structure.test.ts | 19 passed (19) | 15.06s |
| outside/on-a-fresh-instance.test.ts | 28 passed (28) | 105.28s |
| outside/the-third-file-on-a-fresh-instance.test.ts | 8 passed (8) | 34.14s |
| outside/without-the-bench.test.ts | 146 passed (146) | 7.30s |
| passes/answer.test.ts | 10 passed (10) | 372ms |
| passes/function-files-hold-their-function.test.ts | 24 passed (24) | 151ms |
| passes/on-the-bench.test.ts | 125 passed (125) | 64.89s |
| passes/read-passes.test.ts | 92 passed (92) | 369ms |
| principals/on-a-fresh-instance.test.ts | 20 passed (20) | 35.46s |
| principals/upgraded.test.ts | 5 passed (5) | 34.23s |
| roles/on-a-fresh-instance.test.ts | 35 passed (35) | 47.99s |
| roles/without-the-bench.test.ts | 20 passed (20) | 356ms |
| separation/the-attempts-on-a-fresh-instance.test.ts | 33 passed (33) | 36.15s |
| separation/the-text-on-a-fresh-instance.test.ts | 45 passed (45) | 61.91s |
| separation/the-third-file-on-a-fresh-instance.test.ts | 7 passed (7) | 32.62s |
| separation/without-the-bench.test.ts | 91 passed (91) | 2.61s |
| snapshot/a-file-left-out.test.ts | 6 passed (6) | 34.62s |
| snapshot/on-a-fresh-instance.test.ts | 68 passed (68) | 58.97s |
| snapshot/without-the-bench.test.ts | 45 passed (45) | 3.45s |
| upgrade/chain-at-bent.test.ts | 18 passed (18) | 705ms |
| upgrade/chain-at.test.ts | 24 passed (24) | 581ms |
| upgrade/clean.test.ts | 5 passed (5) | 33.18s |
| upgrade/upgraded.test.ts | 13 passed (13) | 38.84s |
| upgrade/without-the-bench.test.ts | 102 passed (102) | 6.41s |
