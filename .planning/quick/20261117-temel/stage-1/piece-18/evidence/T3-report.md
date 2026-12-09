# Report — T3 hand, piece 18 (the first change over rows that stand)

All the new cases pass, and the green road goes red when the delivered `0012` is wrong. Before starting I checked: both chain-file hashes matched the brief, and `INSTANCE_ABSENT`.

## 1. Files created and edited

All created files are under `/home/dxb/DxB Global OS/foundation/tests/workers/`:

| File | Bytes |
|---|---|
| `expected/the-chain-at-file-11.snapshot.txt` (taken with exactly `git -C … show HEAD:foundation/tests/snapshot/expected/real.snapshot.txt`; 1018 lines) | 105,022 |
| `fixtures/the-rows-that-stand.ts` | 16,979 |
| `cases/the-road-to-file-eleven.ts` | 5,374 |
| `the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` (the green road) | 9,148 |
| `a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts` (twin one) | 9,334 |
| `a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts` (twin two) | 5,236 |
| `the-rows-that-stand-without-the-bench.test.ts` | 7,714 |

Every code file is under 20,000 bytes, and no file name holds a refused word.

**Edits to files I did not create:**
- **`cases/nobody-but-the-owner.ts`** went from 19,076 to 19,256 bytes. This is the brief's one correction: `expect(later.unbounded, "read without it").toEqual(expect.arrayContaining([...THE_TEN, "t1_12_later"]))`, with a two-line comment in the form piece 17's case uses ("Lifted, the bound lets in every later file's tables… so that no later piece moves this case"). I left the title alone: its "exactly" words are about the bounded reading, which stays exact, and the unbounded part only says "reads it so". Run again: 18 passed.
- **`fixtures/the-root.ts`** was changed only temporarily, for the two red showings (section 4), and restored. Its SHA-256 before and after is the same: `986cc2bba0a102f4803130fb6c91f18326e1340506595bf9efec5e846e681f67`.
- I grew no shared fixture of another hand.

## 2. SPEC §5 T3, sentence by sentence

- **File-11 root, logins, CEO bound.** "A hand-listed root … the chain as it stood at file 11 … listed by name … the logins and the install step that binds the CEO's row":
  - Step `T3 the chain as it stood at file 11: chain up --root <…each listed by name, read from db/> → CHAIN_GREEN applied=11 standing=11 functions=4 reference=3, exit 0; … logins → LOGINS_SET logins=4; ceo → CEO_BOUND …`, in `cases/the-road-to-file-eleven.ts`, used by all three instance files.
  - Held on disk by `T3 the hand-listed root of the chain as it stood at file 11 holds exactly its eleven schema files, four function files and three vocabulary files…` (no-bench file).
- **Second human, rows' text taken.** Step `T3 the rows that stand before the change: a second human's row … written and committed … the six rows read each by its own key … rows → the rows' text at file 11 …`.
  - The before-text is pinned whole: eleven rows, his sign-in said `<bound>`.
  - The title says why the row is left standing: the instance is the file's own and is removed with it.
- **Delivery (`applied=2 standing=13`).** Step `T3 the delivery: chain up (the repository's db/, no --root) → CHAIN_GREEN applied=2 standing=13 functions=4 reference=3, exit 0 …`.
- **Rows kept.** `T3 the rows are kept: rows --kept <…> → ROWS_KEPT rows=11 sequences=0, exit 0, and nothing else`.
- **Each earlier row reads as it did, the CEO's bound sign-in among them.** Two cases:
  - `T3 each earlier row of os.principals reads as it did, with no agent: …` — each of the six read by its own id, compared with its before-row plus `agent_id: null`, and with the contract's literal rows. The CEO's sign-in is checked as a boolean against the bound one.
  - `T3 the rows' text after the delivery differs from the text before in nothing but "agent_id": null …` — the before-only lines are exactly the six principals' lines, and the after-only lines are exactly the same six ending `, "agent_id": null}`.
- **The rewritten rule holds.** `T3 the rewritten rule holds for the rows that stood: … given to each of the six … (23514 principals_stands_for_check) … rolled back`.
- **Snapshot equals the committed text.** `T3 the snapshot equals the committed text: … SNAPSHOT_EQUAL lines=1242 …`.
- **His token.** `T3 his token is still answered at rpc/fn_is_ceo after the delivery: … 200 true — where the anon key, the instrument, is refused at the schema (401 42501 permission denied for schema os)`.
- **Twin one** (`a-rule-a-standing-row-breaks…`):
  - Step `T3 red twin one: a copy of the whole root … line 86 … → FAILED 0012-who-works.sql check constraint "principals_stands_for_check" of relation "principals" is violated by some row, then CHAIN_RED file-failed applied=0, exit 1`. The copy's one changed line is asserted before the run.
  - Five cases "after the refusal":
    - the ledger holds positions 0–11, no row for `0012`, none after 11;
    - none of the ten tables stands (`os.principals` is the instrument that does stand);
    - `os.principals` is as `0008` left it: five columns, `0008`'s seven constraints, and the rule validated in `0008`'s definition;
    - `ROWS_KEPT rows=11 sequences=0`;
    - `SNAPSHOT_EQUAL lines=1018` against the file-11 text.
  - Step `… then the true files go up over it … CHAIN_GREEN applied=2 standing=13 functions=4 reference=3`.
  - Two cases "after the true files": rows kept, and `SNAPSHOT_EQUAL lines=1242`.
- **Twin two** (`a-check-that-judges-no-standing-row…`):
  - Step `T3 red twin two: … line 90 … added not valid … → CHAIN_GREEN applied=2 standing=13 functions=4 reference=3, exit 0 — the chain alone does not see it`.
  - Case `T3 red twin two: snapshot --check … is red — SNAPSHOT_RED expected_only=2 database_only=2, exit 1 — by two pairs of lines, each line whole …`. All four lines are asserted literally: the rule's line `validated t` against `validated f … NOT VALID`, and ledger 12 with `56576b77…a064a9` against the copy's `798213a9…0e855f4d`.
  - One case beyond the brief: rows kept.
- **The text of the chain at file 11.** `T3 the text of the chain's form at file 11 … says what it is: …` in the no-bench file. It checks:
  - first line `snapshot-format 1` and 1018 lines;
  - ledger lines 0–11 by name, each byte-equal to today's text, which alone has 12 and 13;
  - no line holding one of the ten names or `agent_id` (the same test finds each of them in today's text);
  - the rule's line as `0008` wrote it.

  The case `T3 each red twin's copy is the whole root …` holds the twins' copies.
- **What it does not prove.** This is in the green file's header comment, in the contract's words; the twins' comments point to it.

## 3. Green runs (last lines)

| Test file | Tests | Duration |
|---|---|---|
| `workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` | 11 passed (11) | 36.33s |
| `workers/a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts` | 13 passed (13) | 36.62s |
| `workers/a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts` | 7 passed (7) | 37.05s |
| `workers/the-rows-that-stand-without-the-bench.test.ts` | 3 passed (3) | 282ms |
| `workers/without-the-bench.test.ts` | 4 passed (4) | 129ms |
| `workers/who-works-on-a-fresh-instance.test.ts` | 25 passed (25) | 33.87s |
| `workers/the-menu-and-the-register-on-a-fresh-instance.test.ts` | 16 passed (16) | 33.57s |
| `workers/the-agents-principal-on-a-fresh-instance.test.ts` | 9 passed (9) | 35.98s |
| `workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts` | 18 passed (18) | 33.34s (32.93s right after the correction) |

My last edit masked the sign-in in the road step's CEO-bound check. It came after the five earlier files' runs, but it touches only `cases/the-road-to-file-eleven.ts`, which none of those five imports; the three files that use it were run again after it (the first three rows above).

## 4. Red showings (nothing committed)

I pointed the one line of `the-root.ts` at hand-made copies of `db/` in my scratchpad, then removed the copies.

**1. Twin two's copy** (`0012` SHA-256 `798213a9…`): 1 failed, 10 passed (36.93s). Only `T3 the snapshot equals the committed text` failed:
```
expected [ …(5) ] to deeply equal [ 'SNAPSHOT_EQUAL lines=1242' ]
+ constraint os.principals principals_stands_for_check … validated f def CHECK (…) NOT VALID
- constraint os.principals principals_stands_for_check … validated t def CHECK (…)
- ledger 12 0012-who-works.sql schema 56576b77…a064a9 runner 1
+ ledger 12 0012-who-works.sql schema 798213a9…0e855f4d runner 1
SNAPSHOT_RED expected_only=2 database_only=2
```

**2. A copy whose `0012` keeps `0008`'s check and adds no third branch** (lines 83–90 taken out; SHA-256 `9f5130de8323ba46bd2a131030585449fa471235ef1b047f3eafa8913c93bee2`): 2 failed, 9 passed (36.75s).
- `T3 the rewritten rule holds…` received:
  - the CEO's row given the case's agent: accepted;
  - os_engine's, os_executor's, os_intake's, os_reader's and the second human's: `23505 principals_agent_id_key` each;
  - expected for all six: `23514 principals_stands_for_check`.
- `T3 the snapshot equals the committed text` received:
  - the `-` line: today's rule;
  - the `+` line: `0008`'s rule, `…WHEN 'service'::text THEN ((login IS NOT NULL) AND (sign_in IS NULL))\n    WHEN 'human'::text THEN (login IS NULL)\n    ELSE false\nEND)`;
  - ledger 12 with `56576b77…` against `9f5130de…`;
  - `SNAPSHOT_RED expected_only=2 database_only=2`.

## 5. Disagreements and readings

- **`the-chain.md` §8.2** says the hand-listed roots "for the chain as it stood at file N" — the principals' anchor, the bench's first eight, the identity's first nine — "keep an empty `reference/`". T3's root is a fourth such root and carries the three vocabulary files by name, as SPEC §5 T3 and §9 F7 ask. That is right for file 11, but the sentence should name this root when the chain's text is brought up (SPEC §8).
- **SPEC §5 T3** says "an agent given to one of them, refused"; the brief says each of the six. The case does all six.
- **The CEO step proves its binding over the data API** (`foundation/bench/src/ceo.ts`, `theWayIsProven`). So every instance file waits for the API to serve `os` before `ceo` — the twins too, although they ask nothing over HTTP.
- **His sign-in can appear in two outputs:**
  - `rows --kept` prints lost rows on red (`the-chain.md` §2); every line passes through `withoutHim` before an expectation can show it.
  - The CEO step's own `CEO_BOUND sign_in=<uuid>` line carries the sign-in by piece 16's contract, and the house's form prints it through `toMatch` on a mismatch. My road step asks it as a boolean with the sign-in masked.

  A check over my run logs found no real sign-in.
- **Agreement with the trial:** TRIAL-2's twin copies are byte-equal to mine (twin one `dee94a87c54294297a49280d8994ac15eea720a8797d4b30347ae8d15395f03a`, twin two `798213a9…`). Every verdict line and all four difference lines answered as the trial wrote them, and 1018 − 1 + 225 = 1242 as SPEC §3 counts.
- **Sentences not made a case:** only T3's last sentence (what it does not prove). It is a statement, kept as a comment.

## 6. Fixtures of other directories imported

All under `foundation/tests/`:
- `bench/fixtures/ordered-steps.ts`, `bench/fixtures/real-bench.ts`, `bench/fixtures/the-ceo-step.ts`
- `chain/fixtures/chain-on-disk.ts`, `chain/fixtures/command.ts`, `chain/fixtures/looking.ts`, `chain/fixtures/throwaway-database.ts`
- `identity/fixtures/the-platform.ts`
- `principals/fixtures/the-comparison.ts`, `principals/fixtures/the-principals.ts` (`THE_FIVE`, `THE_FIVE_BEFORE_0012`)
- `roles/fixtures/bench-command.ts`, `roles/fixtures/the-run.ts`
- `shape/fixtures/the-owners-acts.ts`
- `snapshot/fixtures/the-chains.ts`, `snapshot/fixtures/the-check.ts`
- `upgrade/fixtures/the-rows.ts`

Product code is reached only through `@dxb-foundation/bench`.

## 7. Needed and could not get

Nothing. Two things I found and left alone because they are not mine:
- 26 `/tmp/dxb-foundation-chain-*` directories, made between 2026-12-07 22:17 and 2026-12-09 15:49, before my first run at 16:31. My files remove their own.
- Files in my scratchpad from an earlier hand: `closure.py`, `the-root.original.ts`, `t1-red/`, `t2/`, `red-a.out`…`red-h.out` and others.

## 8. Closing commands

```
$ git -C "/home/dxb/DxB Global OS" status --porcelain -- db foundation
 M foundation/locks/inventory.json
 M foundation/tests/auditor/cases/before-the-call.ts
 M foundation/tests/auditor/cases/who-it-is.ts
 M foundation/tests/auditor/fixtures/the-growth.ts
 M foundation/tests/auditor/fixtures/the-lists.ts
 M foundation/tests/auditor/fixtures/the-rows.ts
 M foundation/tests/auditor/without-the-bench.test.ts
 M foundation/tests/bench/the-ceo-step-proves-what-it-binds.test.ts
 M foundation/tests/clock/on-a-platform-closed-to-public.test.ts
 M foundation/tests/identity/the-ninth-file-on-a-fresh-instance.test.ts
 M foundation/tests/liveness/cases/the-chain-again.ts
 M foundation/tests/liveness/on-a-fresh-instance.test.ts
 M foundation/tests/outside/cases/pinned-limits.ts
 M foundation/tests/outside/cases/the-build.ts
 M foundation/tests/outside/cases/the-texts.ts
 M foundation/tests/outside/cases/the-third-file-on-shapes.ts
 M foundation/tests/principals/cases/no-service-row-shadows-him.ts
 M foundation/tests/principals/cases/the-chain-again.ts
 M foundation/tests/principals/cases/the-comparison-goes-red.ts
 M foundation/tests/principals/cases/the-tables-rules.ts
 M foundation/tests/principals/expected/real.clean.rows.txt
 M foundation/tests/principals/expected/real.upgrade.difference.txt
 M foundation/tests/principals/expected/real.upgraded.rows.txt
 M foundation/tests/principals/fixtures/the-claims.ts
 M foundation/tests/principals/fixtures/the-principals.ts
 M foundation/tests/principals/on-a-fresh-instance.test.ts
 M foundation/tests/principals/upgraded.test.ts
 M foundation/tests/separation/cases/text-clean.ts
 M foundation/tests/shape/cases/nobody-but-the-owner.ts
 M foundation/tests/shape/cases/the-vocabularies.ts
 M foundation/tests/shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts
 M foundation/tests/snapshot/a-file-left-out.test.ts
 M foundation/tests/snapshot/cases/clean.ts
 M foundation/tests/snapshot/cases/routines-policies-grants.ts
 M foundation/tests/snapshot/cases/the-fixture.ts
 M foundation/tests/snapshot/cases/the-vocabulary-extension-outside.ts
 M foundation/tests/snapshot/expected/fixture.snapshot.txt
 M foundation/tests/snapshot/expected/real.snapshot.txt
 M foundation/tests/snapshot/fixtures/the-chains.ts
 M foundation/tests/snapshot/without-the-bench.test.ts
 M foundation/tests/upgrade/cases/after-c5.ts
 M foundation/tests/upgrade/cases/the-texts.ts
 M foundation/tests/upgrade/clean.test.ts
 M foundation/tests/upgrade/expected/a.rows.txt
 M foundation/tests/upgrade/expected/b.rows.txt
 M foundation/tests/upgrade/expected/b.snapshot.txt
 M foundation/tests/upgrade/fixtures/the-roots.ts
 M foundation/tests/upgrade/upgraded.test.ts
?? db/schema/0012-who-works.sql
?? db/schema/0013-the-menu-and-the-register.sql
?? foundation/tests/workers/
$ pnpm -s -C "/home/dxb/DxB Global OS" foundation:instance status
INSTANCE_ABSENT
$ pnpm -s -C "/home/dxb/DxB Global OS" foundation:typecheck
(no output) exit=0
```

- The `M` lines are other hands' and the lead's (`inventory.json` untouched).
- My work lies entirely inside the untracked `foundation/tests/workers/`.
- The two chain files still hash `56576b77…a064a9` and `4ee0a9ad…0a02fe8e`.

result: Piece 18's T3 is written in `foundation/tests/workers/` (four new test files, one shared fixture, one road module and the file-11 snapshot text) together with the one requested correction; all nine workers test files pass, both red showings fail exactly the snapshot and rule cases, no instance stands, and typecheck exits 0.
