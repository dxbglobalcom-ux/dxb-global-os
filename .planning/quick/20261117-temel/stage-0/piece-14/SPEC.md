# B85 — stage 0, piece 14: the stage's verdict — the cut and the contract

Written by the lead (session 0cf13ea3, Fable 5.2, 2026-12-08) from PLAN.md §6 "14", §7 "Per stage", §12 (the rows
that land in piece 14), §2 L, and BUILD.md §6 "14". Piece 13 closed at `BENCH_GREEN rev=eff148fa`; this piece builds
nothing new. It judges the stage, closes what the judgement finds, and writes the records.

## 1. What is asked — the plan's own words

PLAN.md §6: *"14 — the stage's verdict. `BENCH_GREEN` at the final revision; pieces 9, 10 and 12 passed, or each open
finding named as an open condition; one blind audit pass by two auditors over the stage's commits — its GPT auditor's
pass is the one pieces 1 and 2 are owed, and it answers what piece 8 left open (whether the functions pass strips a
function's grants before its file runs); the fixes; the bench command again on the fixed revision. Then the records:
the chain's contract text (§2 L), §8, the board row, STATE."*

PLAN.md §7: *"Per stage: the bench command … and the stage's story end to end on the bench, stubbed, then live; one
blind audit pass by two auditors over the stage's commits."* Stage 0 has no story of a job — its story is the bench
command's own whole (BUILD.md, the head: "the stage's verdict is the whole evidence set of piece 14").

PLAN.md §12 sends to piece 14: the GPT auditor's pass on pieces 1 and 2; whether the functions pass strips a
function's grants before its file runs; `pg_maintain` on the liveness table; the four older findings the cut's status
names. Piece 13's SPEC §9.6 adds what its audit found older than itself.

## 2. Not in this piece

No new feature, no new guard that no finding asks for, nothing of stage 1. A finding that is a later stage's by the
plan gets its row in PLAN.md §12 and is not built here. The history's replacement (the cut's last stage) comes after
this piece, at a clean point, by its own plan.

## 3. What each phrase means in evidence **[lead]**

1. **"The final revision."** The commit `BENCH_GREEN rev=` names, after which no commit changes a path outside the
   records: the closing check lists every path changed between that revision and the closing commit, and each lies
   under `.planning/`, `HOLDING-OS-MASTER-PLAN/` or is `scripts/governance/ceo-approvals.json`. So everything that
   lives under `foundation/` — the chain's contract text among it (§2 L puts it in `foundation/contracts/`) — is
   committed **before** the last whole run, and the plan's order "then the records: the chain's contract text" is
   read as: the text first, the whole, then the records that are records.
2. **`BENCH_GREEN`, and the machine's wall.** Piece 13's green was measured with the four port numbers held
   (`port-keeper.py`), because this machine's kernel wall drops answers that return to them (PLAN.md §12's row). The
   stage's green is **the command's whole at the final revision with nothing held**, taken after the wall's one-line
   edit — which is the machine's security rule and waits on his word. If his word has not come when everything else
   of this piece is done, the whole is run with the holder, the verdict's first line says so, and "the machine's wall"
   stands in the verdict as the stage's one open condition of its own; the bench command is not changed to work
   around the machine. The audit is asked whether this is right (§5, open point 6).
3. **"Pieces 9, 10 and 12 passed."** Pieces 9 and 10: their locks green inside the final whole (step 27's own lines
   name each piece) and every finding of their audits closed or carrying a home (item 4). Piece 12 has no lock by its
   cut: the trial is run once more at the final revision, a bench instance standing, and ends
   `SEAT_TRIAL_DONE … revision=<the final revision> dirty=no`; its receipt is kept beside this file and its readings
   are compared with those of 2026-12-07 — the same, or the difference named (which commands the model declines in
   words changes from run to run, and that was the finding).
4. **"Or each open finding named as an open condition."** Every sentence of every Done note of stage 0 — not of
   pieces 9, 10 and 12 alone — that leaves something to a later piece or stage, or names something open, has one of:
   a row of PLAN.md §12, an item of §8, a sentence of the stage of §6 that carries it, a later piece's note that
   closed it, or a written reason why it was not taken. The table is `OPEN-CONDITIONS.md` beside this file (read at
   the sources by a helper, checked by the lead); what has no home gets its row in §12 in this piece's records.
   A standing rule a piece wrote for every later builder ("every door of `os` …") is carried into the chain's
   contract text, which is what later builders read.
5. **"One blind audit pass by two auditors over the stage's commits."** One brief, two auditors at the same moment,
   each blind to the other and to the lead: the tree at the revision the audit starts from, the commits
   `46007fc6^..` that made it, every piece's contract and its own audit beside it. They are not asked to audit
   thirteen pieces again — each had its pass — but for what no piece's audit could see: whether the stage does what
   was asked, the seams between pieces, the second pass pieces 1 and 2 are owed, the questions §12 and SPEC §9.6
   send here, what the last lead changed alone after piece 13's audit, and whether the catalogue as it stands (read
   through the auditor's login) holds anything the four committed texts do not see. In hand: the whole run at
   `eff148fa` step by step (`evidence/the-whole-at-eff148fa/`), and **the auditor's reading**
   (`evidence/the-auditors-reading.out`) — the auditors' boxes have no network, so the lead ran the reading through
   the login piece 13 built for this audit and hands its output over whole. GPT-6.2 Sol at xhigh (a database, its
   roles, the judge every later stage rests on) and Fable 5.2 at high in its walled box.
6. **"The fixes."** Every finding is weighed in §6 of this file: taken with its rule, or not taken with its reason.
   A taken finding's case is written first and seen red, by a hand that does not write its code; tests, code and
   locks are committed apart; a changed locked directory is judged alone in a clean copy before any whole. No second
   audit round (the door).
7. **"The bench command again on the fixed revision"** is item 1's whole.
8. **"The chain's contract text (§2 L)."** `foundation/contracts/the-chain.md`: the chain and its discipline as it
   stands — folded from the SPECs of pieces 3, 4, 5, 6, 6b, 6c, 7, 7b, 9b and the chain's part of 8, 9, 10 and 13 —
   short and current only, with the standing rules of item 4. Where the text and the locked tests disagree the tests
   bind. The other subjects of §2 L have not reached their full contract and get no text yet.

## 4. The parts — each one a session can finish

- **14a — the cut and what the audit holds in its hand:** this file; the auditor's reading; the whole run's step
  outputs; the table of open conditions; the brief.
- **14b — the audit and its weighing:** both passes kept (`SOL.md`, `fable-audit.md`); §6 written.
- **14c — the fixes:** cases first and red, the code, the locks made again once, each changed piece judged alone.
- **14d — the chain's contract text.**
- **14e — the closing:** the wall's edit when he allows it, measured (the four ports dialled, the wall's own purpose
  the August way); the whole at the final revision; the seat's trial there; then PLAN.md §8 and §12, BUILD.md's Done
  note, the board row, STATE, the measure table.

## 5. What was measured before the audit

- **The auditor's reading** (`evidence/the-auditors-reading.sh`, `.mjs`, `.out`; HEAD `55cc9e13`, a fresh instance,
  `CHAIN_GREEN applied=7 standing=7 functions=2`, `AUDITOR_SET`): 37 roles, 30 memberships, 39 relations and 7
  functions in the three schemas, 3 row policies, 30 default-privilege rows; no statement refused; the one write
  tried through the login refused (42501). For §12's question: **`pg_maintain` has no member on the bench** — MAINTAIN
  on `os.liveness` is held by `os_owner`, `pg_maintain` itself and `supabase_admin` alone. The platform's local
  default token setting is not kept in the output.
- **The final whole of piece 13**, step by step, copied without its three large inventories from the run's own
  directory: `evidence/the-whole-at-eff148fa/`. Since `eff148fa` nothing under `foundation/`, `db/`, `package.json`
  or `pnpm-lock.yaml` has changed (`git diff --stat eff148fa..55cc9e13 -- …`: empty).
- **The wall's edit, checked as far as an unprivileged hand can:** the edited copy differs from the wall's file in
  the four lines alone. A dry check inside a private namespace could not judge it — the kernel's connection-state
  module for this rule language is not loaded there and cannot be loaded without root (it stands on the disk:
  `nft_ct.ko`); the script checks the edited file as root before it loads it and puts the old one back if refused.

## 6. The audit, weighed

*(written in 14b)*
