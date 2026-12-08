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

## 6. The audit, weighed **[lead, 2026-12-08]**

One brief, two blind passes at the same moment over `b45c2d5d`: GPT-6.2 Sol at xhigh (`SOL.md`: A 15 · B 0 · C 9; it
ran read-only probes and the typecheck) and Fable 5.2 at high in its walled box (`fable-audit.md`: A 0 · B 8 · C 6;
reading only). Sol calls blocking what Fable calls "fixed in this pass"; the class decides nothing here — each finding
is weighed by what it lets go wrong, against what stage 0 is for. The lead read the cited lines of every finding taken
(`verify.ts:123-141`, `functions-pass.ts`, `passes.ts:51-60`, `compare.ts:41-63`, `removal.ts:33-75`,
`command.ts:233-246`, `rows-given.ts`, `clock/src/index.ts:15-24`): each stands as the auditor says.

Where §6 changes a sentence of §3, §6 holds: **§3 item 1** — "the final revision" is the commit `BENCH_GREEN rev=`
names, after which no commit changes a *judged* path (`foundation/`, `db/`, `package.json`, `pnpm-lock.yaml`,
`pnpm-workspace.yaml`); other sessions commit elsewhere in this tree, so an allow-list of record paths was the wrong
form (Fable B6). The criteria — §3 and §6 of this file — are fixed at the commit that holds this section; after the
whole only §7, the verdict, is added (Sol A15). **§3 item 6** — as piece 13's fixes were made: one hand per area
writes each case first and keeps it red against today's code, then the code; the lead reads every line.

### 6.1 Taken — the lock tool (hand L; `foundation/lock/src/`, `foundation/tests/lock/`)

1. **The collection is whole (Sol A1, Fable B1).** `verify --all` is red when a `*.test.ts` under `foundation/tests/`
   of the candidate tree lies under no directory a lock of that tree names: one offence line per file, said as the
   tool says `lock-unlisted` today. The battery (step 26) and the locks (step 27) then judge the same files by
   construction.
2. **The inventory is judged (Sol A1).** A piece listed twice, and a row `"lock": false` whose lock file stands, are
   offences and the verdict is red: today such a row silently takes a standing lock out of `--all`.
3. **`--rev` given twice is refused** (Sol A8; piece 13's SPEC §9.6).
4. **One candidate (Sol A8).** In index mode every judge of one `verify` — each extracted judge of `--all` among
   them — judges the tree the first look resolved; a staging between two handoffs changes no verdict.

### 6.2 Taken — the bench and the clock (hand B; `foundation/bench/src/`, `foundation/tests/bench/`, `foundation/clock/src/`, `foundation/tests/clock/`)

1. **A make adopts no volume (Fable B8, Sol A4).** After the stack starts, every volume a made container mounts
   carries the project's label and was created at or after the make's start (to the whole second, as labelled
   volumes are judged today); otherwise the make is refused, removes the containers it made, leaves that volume
   standing and names it. A "new" instance on an old volume would make every proof "from nothing" false.
2. **A volume is removed on its own evidence (Sol A4).** A volume that carries no label is never a removal target,
   whatever mounts it.
3. **The network is the bench's by evidence, not by name (Sol A4, A6; BUILD §4: "a name … is never the authority to
   remove").** The make labels the network it creates; a removal removes a network only when it carries the label
   and a record explains the instance; `down` with no record removes no network. A `down` that leaves the labelled
   network standing is not `INSTANCE_DOWN`, and `status` answers `INSTANCE_ABSENT` only when no labelled container,
   volume or network stands. *Measured first by the hand:* how the network is made today, and what of the old form
   stands on this machine.
4. **Every docker call that makes or removes holds the host lock's descriptor (Sol A5)**, as `supabase start` does
   since piece 1's audit: a parent killed in the middle does not free the lock while its removal is in flight. A
   case with a stand-in program shows it.
5. **Three refusals get their cases (Fable B5; the cut's fourth finding):** a network that binds another address;
   two servers that answer; a recorded database that answers another identity. Pure cases, planted answers.
6. **Every package is typechecked (Fable B7, Sol A1):** a case that every directory `foundation/*/src` of the tree
   is named by `foundation/tsconfig.json`'s `include`.
7. **The clock's address (Sol A12).** `clockOptions` judges the address's query words as the driver reads them —
   decoded: `?%61pplication_name=other` is refused as `?application_name=other` is. Sol's probe: the encoded word
   passed and the session named itself `other`.

### 6.3 Taken — the chain (hand N; `foundation/chain/src/`, `foundation/tests/{chain,passes,liveness,broadcast,snapshot,outside,separation,upgrade,roles}/`)

1. **The ledger's positions are whole (Sol A9).** A ledger whose positions are not 0…n without a gap is refused
   before anything is applied. Piece 3's SPEC §12a says a hand-made gap is refused; Sol's probe of `compare` — one
   matching file at position 8 — returned no offence, and the next row is written at count + 1, so no collision
   ever says it.
2. **The functions pass makes a function's grants equal to its file — PLAN §12's question, answered: yes (Fable B2;
   Sol's objection weighed).** Before a file's text, inside the pass's transaction, when `os.<name>` stands,
   EXECUTE on it is revoked from every grantee but its owner, PUBLIC and grant options included. If an item of
   anyone but the owner then remains — a grant the pass's role cannot revoke — the pass fails and names it. Then
   the file's text runs, and the function's grants are what the file says. *Why, against Sol's "do not strip
   blindly":* the pass re-applies every file on every run, and its sister, the reference pass, already makes its
   tables equal to their files; an additive pass is the one part of the chain whose result depends on a database's
   past. A grant written at one delivered revision and dropped at a later one would leave the bench's two instances
   equal and the company's database — which lived through both — wider, seen only at the company by its snapshot.
   EXECUTE per login is the whole authority model of stage 1. Sol's cautions become the rules above: one
   transaction (no moment without the grant), the refusal when a foreign grant remains, and schema USAGE stays the
   snapshot's. Piece 8's locked case (its SPEC §10.1) flips for the function's grant and stands for the schema's.
3. **Every function of `os` keeps the house form (Sol A2, Fable B4)** — a case over the catalogue of an instance
   with the real chain up, for every function of `os`, not by name: SECURITY DEFINER; `search_path=pg_catalog,
   pg_temp` fixed; no EXECUTE for PUBLIC; no grant option on it; and, where a role that can log in holds EXECUTE,
   no polymorphic, `reg*` or `refcursor` parameter. Shown red on a planted function. Who may call a door is
   already a committed line of the snapshot, written by hand; a per-door call-and-refusal case stays its piece's.
4. **A function file holds its function and nothing else (Fable B3)** — a case over the real files of
   `db/functions/`: after the function's own statement, each further statement is a `revoke`, a `grant` or a
   `comment` on that function alone. Today the pass watches `pg_proc` only: a tail `grant select on os.x …` would
   be applied on every run under no ledger row. A case, not a reader in the runner: every chain file reaches the
   company through the bench, and a statement splitter inside the runner is product code with a false-refusal risk
   of its own.

### 6.4 Taken — the command (hand C; `foundation/bench-command/src/`, `foundation/tests/bench-command/`)

1. **The command removes only what it made (Sol A3).** Today a run that started any step runs `down` at its end
   unless its `up` answered `INSTANCE_STANDS`: a second command, red at its typecheck or refused the host lock at
   its `up`, waits for the lock and removes the first one's instance. The removal runs only once this run has
   started an act that makes the instance, and not when that act's answer says it made nothing — `INSTANCE_STANDS`
   or `LOCK_REFUSED`.
2. **The rows are given to the instance this run made (Sol A3).** The giving's own session first proves the
   cluster's identity equal to the `sysid` this run's `upgrade-up` answered, in the same input as the rows, and
   gives nothing otherwise — the guard's rule of piece 1 ("on the connection that does the work"), which step 19's
   superuser session did not keep.
3. **The real-proof case judges by its own values (Sol, "test independence").** In
   `the-proof-on-a-real-instance.test.ts` the steps' names and order, the look's verdicts and the inventory's count
   are written out in the case, not asked of the product's `stepsOf`, `theLook` and counter.

### 6.5 Not taken — each with its reason

- **A lock of its own for the whole command (Sol A3's wider form).** The host lock serialises every instance
  operation; what remained was the command removing what it had not made, closed by 6.4 item 1. Two commands at
  once end red, never falsely green: by §2 K's five questions a guard for it prevents only a wasted run.
- **A labelled volume born in the make's own second (Sol A4's second probe).** The make refuses anything labelled
  that stands before it starts, under the host lock; a stranger's volume carrying the bench's own label and born
  inside that one second is a forgery, not an accident (Fable C6: rightly left).
- **A listener on a reserved port in `status` (Sol A6).** Not the bench's to remove; it makes the next make red at
  once and no run green. The network is taken (6.2 item 3).
- **Piece 7's lock binding piece 6's fixtures (Sol A7; the cut's second finding).** Each protected file is bound by
  one lock, and the stage's judge is every lock at one revision — which 6.1 items 1 and 2 now make whole (Fable:
  rightly left).
- **The writer's commit tied to the lock session's life (Sol A10).** A schema file's ledger row is written first in
  its transaction and the position is the ledger's key: two runners cannot both commit one file, and the loser is
  refused (`ledger-moved`). Losing the lock session costs a red, never a second application. That a session lock
  means nothing behind a transaction pooler is the company's connection: PLAN §12, stage 5 (Fable C3).
- **An expected text for the real rows (Sol A11).** No file seeds a row today beyond liveness's three and the
  clock's version; what an equality text must mask is unknown until the first seed. PLAN §12 gets the row: the
  first schema file that seeds or changes rows brings the real rows' expected text for the clean build and the
  expected difference for the upgrade, with data in the table it touches.
- **Certificate verification for a TLS target (Sol A13).** The bench connects to loopback without TLS and no
  command takes a target; the route is closed today. The company's connection is stage 5's: PLAN §12 gets the row
  — verification set explicitly, the caller's `NODE_TLS_REJECT_UNAUTHORIZED` no say.
- **The stop cases and the lock runner containing their process trees on a failure path (Sol A14; piece 13's SPEC
  §9.1 item 3, §9.6).** Only on a path already red; what is left makes the next run refuse at its opening
  (`instance-stands`) and never green (Fable: rightly left). Named as an open condition of the bench.
- **Step 27 reconciling its count with step 26's (Sol A1).** With 6.1 items 1 and 2 the two judge the same files by
  construction; a count beside it would prove the same thing twice.

### 6.6 The wall's edit, corrected (Sol C9, Fable C5 — the same finding from both)

`ct state new` on the four drops would let through what is neither new nor tracked (`invalid`, `untracked`), and a
`notrack` rule elsewhere would open the wall for its flows. The edit prepared by piece 13 is replaced
(`evidence/fix-the-wall.sh` beside this file): the four drops stay as they are, and one line stands before them —

    tcp dport { 54321, 54322, 54421, 54422 } ct state established ct direction reply return

— so only a tracked answer to a connection this machine itself opened passes. Not measured: it needs root, and the
connection-state module cannot be loaded in an unprivileged namespace (§5). Measured after the edit: the four ports
dialled (all `ok`); and the wall's purpose — **with a throwaway listener published on one of the four ports**,
because nothing listens there today and "still refused" would otherwise prove nothing (Fable) — a throwaway
container on another network dials the LAN address: refused, and the rule's counter moves.

### 6.7 For the records of this piece

- The holder: a whole run under it carries the holder's own line (`KEEPER_HOLDS …`) in its kept record (Fable B6,
  Sol C8); both auditors hold §3 item 2 sound as written.
- BUILD.md: "moved verbatim" of `command.ts`'s split is said only of the helpers that can be compared — the commit
  holds the fixes and the split together (Sol); §1's sentences of a schema beside an old one and of a move are
  deleted — the cut of 2026-11-30 ended them (Sol A15; LAW A).
- `pg_maintain` (PLAN §12's question, answered): no login is a member on the bench, the separation text holds every
  membership line so a new one is red, and a member would also need USAGE on `os`; left, with two rows — stage 1's
  beat gets a wait bound, stage 5 reads the membership on the twin (Sol C3, Fable C1).
- New rows of PLAN.md §12, from the audits' C class: the platform's absolute baseline that no committed text holds —
  per-role settings (`authenticated`'s 8 s statement timeout among them), the extension set and versions, an event
  trigger's filter — stage 1 identity and stage 5 (Sol C1, Fable C2); the first real upgrade — data in the table
  it touches, a file applied, the anchor not moved past it, the rows' expected difference (Sol C2, Fable C4, A11);
  readiness on a row never observed (Sol C4); the clock's one version row at install, and its two loops measured
  and not locked (Sol C5); the additions report's subject grammar against the chain's file names, with the first
  office (Sol C6); the chain never behind a transaction pooler (Fable C3); TLS verification (A13); the company's
  stack never carries the bench's project id on this daemon (Fable C6). With them, what `OPEN-CONDITIONS.md` shows
  without a home.

### 6.8 The order

Four Opus 5.5 hands at max at the same time, no file shared: L, B, N, C as headed above. Each: its cases first and
red (kept), then the code; one bench runner at a time under one flock; the four ports held by the lead's holder.
The lead reads every line; tests, code and locks are committed apart; every lock is made again once (the lock tool
is a protected path of each); each changed locked directory is judged alone in a clean copy; then 14d and 14e.

### 6.9 As built — what the four hands decided inside §6.1–§6.4, read and held by the lead **[lead, 2026-12-08]**

Four Opus 5.5 hands at max, at the same time, no file shared; each case seen red first (`evidence/14fix-<L|B|N|C>-red-
before.log`), the lead read every changed line and ran every changed directory itself before the commits. Where a
sentence here says more than §6.1–§6.4, this one holds.

**The lock tool (6.1).** The offences of the whole are `piece-listed-twice <piece>`, `lock-owed`, `lock-unlisted`,
`lock-disowned <piece>` (a row `"lock": false` whose lock file stands) and `test-unlocked <path>`, said in that order
before the first `JUDGE` line; the verdict line keeps its shape. *A lock that covers is a lock file of the base* — the
ones `verify` judges: in index mode a lock staged and not committed covers nothing (reading "a lock of that tree" as
the candidate's would let a lock nobody judges cover a test). Each piece is verified once, in the order of its first
locked row. Every argument that takes a value is refused when given twice. One candidate: every extracted judge is
handed `--rev <the base's full id> --candidate-tree <the tree's full id>` and reads neither HEAD nor the index; given
by hand without `--extracted-judge-in` it is refused. **Consequence:** a lock commit's tool older than this change does
not know the handoff — `verify` refuses (`LOCK_REFUSED`) until every lock is made again, and `verify --rev` of a
revision before the re-lock stays refused.

**The bench and the clock (6.2).** Measured first (`evidence/14fix-B-measured.out`): nothing of the bench stood on the
machine in any form; `--label` on a network is honoured and survives `supabase start --network-id`; the database
container alone mounts a volume. The network is made with the project's own label and removed by its id; the pending
record is written **before** the network is made (piece 1 §4's steps 3 and 4 change places), so a record explains
whatever a make leaves. `down` with no record removes nothing — piece 1 §5b.4's "on every path, the absent one
included" is withdrawn. A network of the bench's name that carries no label is never adopted and never removed: with
no record `status` says `INSTANCE_FOREIGN … which carries no label`, `up` `INSTANCE_STANDS`, `down` `REMOVAL_REFUSED …
a name never authorises a removal`; a labelled network of another name is foreign and refuses a removal. A removal
that leaves the labelled network (a stranger still on it) ends `Error: the removal left network … carrying the label;
the list is kept as it was`, exit 1. A make that finds a mounted volume without the label, or older than its start,
is `AdoptionRefused` (exit 1), removes what it made and leaves that volume. *Limit, named:* a labelled volume older
than the start that a make mounts is the forgery of §6.5 — the pending removal refuses everything and the containers
stand, said `FOREIGN`. Making calls are stopped with the command; removals are handed the lock and never cut short.
The two-servers refusal now says both identities whole. The clock's address: its query words are read as written and
as the driver's parser re-encodes it (`pg-connection-string` 2.14.0 under `pg` 8.22.0); a word equal to
`application_name` in any letter case, with a value, empty or without `=`, is refused — empty would hand the name to
the caller's `PGAPPNAME`; an address no parser reads is refused in its own words; a name after `#` is not a word the
driver reads and is no longer refused.

**The chain (6.3).** *Item 1:* a ledger whose schema rows do not stand at 1…n is `CHAIN_REFUSED ledger-unknown`, said
where the ledger is read, before the comparison. Piece 3's SPEC §12a ("a hand-made gap is answered `ledger-moved`") was
true only where the next row met a row in its way; it is corrected by this sentence. *Item 2, the strip — measured
first* (`evidence/14fix-N-measured.out`, `-2.out`): the owner's revoke takes a grant the owner or a superuser made (a
superuser grants as the owner); a re-granted option needs `cascade`; another role's revoke takes nothing — an error
when it holds nothing, a warning when it holds EXECUTE, silence when it holds the option. So: before each file, as
the pass's role, `revoke execute on routine <it> from <each grantee but the owner> cascade`, the text built by the
server; then what still stands beside the owner fails the pass at that file — `the pass cannot revoke these grants on
os.<name>: [<routine> to <grantee> by <grantor>, …]`; then the file. The item held as worded; the fallback was not
needed. An ACL never written is read as the built-in default it stands for: on a database whose owner's defaults give
new functions to PUBLIC, a file that says nothing of grants leaves PUBLIC's EXECUTE after its first run and the owner
alone after the next — not on the real chain, where `0002` makes them owner-only from birth. The four committed texts
and `CHAIN_GREEN applied=7 standing=7 functions=2 reference=0` did not move. Piece 8's §10.1 case is turned for the
function's grant and stands for the schema's; the snapshot's B.5 now ends at the strip's own sentence. *Item 3* reads
"exactly the setting" as: the `search_path` entry is exactly that — another setting beside it is the door's own;
superusers are not "a login that holds EXECUTE"; domains are read to their base and arrays to their element. It lives
with liveness, where the real chain stands. *Item 4:* the function's own statement and each grant, revoke and comment
after it name a `function` of the file's name; a body that is not dollar-quoted is red.

**The command (6.4).** A run that started a step and no make says `BENCH_INSTANCE none-made` (piece 13 §8.2's table
gains the line). `INSTANCE_STANDS` and `LOCK_REFUSED` are read as the make's whole last line whatever its exit — an
`up` told to stop while it answers says its word with the stop's exit. The rows' refusals are `said=another-cluster`
(psql stopped at the guard, read from its own error line) and `said=no-sysid` (no guard can be written: nothing is
started). The sysid is the last `INSTANCE_UP sysid=` of this run's latest make, digits alone. *Edges, named and not
built:* a make that loses the host lock in its middle also answers `LOCK_REFUSED` (the lock file tampered with): what
it made then stands unremoved and the next run refuses `instance-stands`; an `up` killed in the instant it is refused
the lock dies without its line and the removal is owed; a cluster made after 2038-01-19 has a signed identifier and
the guard fails closed (`no-sysid`).

**The re-lock (14c's end; session 10ea15d2, 2026-12-08).** Piece 1's lock could not be made over the host-lock
proof's fixture as the bench's hand left it: it reached the bench's four Docker calls by a path into
`foundation/bench/src/`, and the lock tool refuses a relative import that leaves `foundation/tests/` — no lock can
protect it (`evidence/14fix-B2-red-before.log`: `LOCK_REFUSED … which leaves foundation/tests/`). Decided by the lead
and written by it, the case's side first and seen red (six of six), then the code: the bench's package gains a second
entry, `@dxb-foundation/bench/changes-under-the-lock` — the four calls and `stopTheWork`, for that proof alone;
`index.ts` stays the whole of a caller's contract, and a removal made through the second entry is checked by nothing
(said at its head). Not taken: exporting the calls from the index — an unchecked removal would stand among what every
caller may use. Then every lock made once (`evidence/14c-lock-all.log`; lock commit `2c08d132`): no protected path,
directory or script removed; 227 cases added; 76 removed, of which 58 are said again under their describe's new title
or moved to `only-what-it-made.test.ts`, and 18 are the rewrites this section names. A plain `lock <piece>` was
enough: `--anew` heals an impure lock commit and nothing here was one. Judged: `verify --all --rev HEAD` at `2c08d132`,
each piece by its own extracted judge alone in a clean copy — twelve `LOCK_GREEN`, `LOCKS_GREEN pieces=12`
(`evidence/14c-verify-all.out`; 30 minutes, the four ports held, `INSTANCE_ABSENT` after it).

## 7. The verdict **[lead, session 10ea15d2, 2026-12-08]**

**Stage 0 stands: `BENCH_GREEN rev=3aeee3e706f212d4cb5d32c8f1b98f047ecadbc8 steps=27 seconds=3491`, with nothing held
— the machine's wall edited on his word and measured (the last paragraph). The run before it, at `1264d636` and under
the holder (`KEEPER_HOLDS 54321 54322 54421 54422`, pid 4074552, standing from 11:04 to after that run's end), said
`BENCH_GREEN rev=1264d636c8c4e102340fbf073f7700139b2ee8b3 steps=27 seconds=3541`; items 1 to 3 describe that run. The
judged paths of the two revisions are the same (`git diff --stat 1264d636..3aeee3e7 -- foundation db package.json
pnpm-lock.yaml pnpm-workspace.yaml`: empty): the final revision of §3 item 1 is `3aeee3e7`.**

1. **The final revision is `1264d636`** — the commit that put the chain's contract text in place. `BENCH_REV
   rev=1264d636… tree=clean`; every commit after it changes records alone (`git diff --stat 1264d636..HEAD --
   foundation db package.json pnpm-lock.yaml pnpm-workspace.yaml` is empty at the closing commit).
2. **The whole** (`evidence/14e-bench-whole-1.out`, `14e-whole-1.log`; 11:40–12:39): the typecheck; the proof clean
   and upgraded from `a32292c9` — `CHAIN_GREEN applied=7 standing=7 functions=2 reference=0`, `SNAPSHOT_EQUAL
   lines=656`, `OUTSIDE_EQUAL lines=24`, `SEPARATION_EQUAL lines=234`, `rows=given`, `ROWS_KEPT rows=4`; the battery
   107 files, 2,955 cases, all passed; `LOCKS_GREEN pieces=12` at lock commit `2c08d132`; the witness 5,020 answers,
   slowest 13 ms, no timeout; `BENCH_INSTANCE removed=INSTANCE_ABSENT status=INSTANCE_ABSENT`. One run; no second
   was needed. *Said plainly:* the run's own script (the lead's) lost its opening lines to a quoting fault — the
   outside sidecar was not started beside this run and the holder's line was added to the log after it, from the
   holder's own output. No strike happened, so the sidecar had nothing to split; the fault is corrected in the script.
3. **Pieces 9 and 10** are green inside that whole (step 27 names each piece; `evidence/14c-verify-all.out` names
   them alone in a clean copy) and every finding of their audits is closed or has its home (item 5). **Piece 12:**
   the trial run once more at the final revision, a bench instance standing — `SEAT_TRIAL_DONE findings=25
   revision=1264d636… dirty=no` (`evidence/14e-seat-trial-receipt.json`). Against the receipt of 2026-12-07: 19 of
   the 25 readings are the same to the letter; the others differ as that piece said they would — the two usage
   readings in their token counts alone; the model declined five commands in words where it had declined four, so
   "the bench's address in the repository" was not tried this time (`not-made`, where it had read `readable`) and
   the gate saw two calls, not three; the session's own directory name.
4. **The audit and its fixes:** §6 — two blind passes, every finding taken with its rule or left with its reason; the
   fixes by four hands, cases first and red; §6.9 as built, the re-lock in its last paragraph. No second audit
   round.
5. **Every open finding has a home:** `OPEN-CONDITIONS.md` beside this file — the helper's table and, above it, the
   lead's reading: each of the 44 rows that had none now lands in a row of PLAN.md §12, in the chain's contract
   text, or falls away with the system it spoke of. What the audits added is in PLAN.md §12 beside them.
6. **The chain's contract text** is `foundation/contracts/the-chain.md`, true of the tree at `2c08d132`; its source
   map is `the-chain.sources.md` beside this file.

**The machine's wall — edited, measured, closed (2026-12-08).** His yes came at about 12:00, while the first whole
ran. The edit of §6.6 was run once on it (`evidence/14e-wall-edit-1.out`): `nft` refused the new line — `ct state … No
such file or directory` — the script put the old file back and loaded nothing. **The cause, measured:** this
machine's kernel loads no module by itself (`kernel.modprobe` is empty) and the rule's connection-state module,
`nft_ct`, stood on the disk unloaded; had the check passed by chance, the wall would not have loaded at the next
restart. The script was corrected (`evidence/fix-the-wall.sh`): it loads `nft_ct` by name before the check and names
it in `/etc/modules-load.d/dxb-company-wall.conf`, so that it stands before the boot unit loads the wall. On his
password it ran (`evidence/14e-wall-edit-2.out`: `WALL_EDITED`, the chain listed with the new line before the four
drops). **Measured after it, the holder stopped** (`evidence/14e-wall-measured.out`): on a throwaway instance a
socket bound to each of 54320–54323 and 54420–54423 on the bridge's gateway dialled the database container — all
eight `ok` at the first try (on the morning of the fault the four were `TIMEOUT` three of three); a throwaway
listener published on the four ports and on two neighbours, dialled from a throwaway container on another network at
the LAN address — the four refused, the two neighbours connected (the control), and loopback reached all four.
*Not measured:* the drop rules' counters — listing the wall needs root; the control on the neighbouring ports stands
in their place. *Not tried:* a restart of the machine; that the wall loads at boot rests on the module's line in
`/etc/modules-load.d/` and the unit's order after `sysinit`, read and not run. **Then the whole with nothing held**
(`evidence/14e-bench-whole-2.out`, `14e-whole-2.log`; 12:52–13:50, no holder at its start or its end, the sidecar
beside it): `BENCH_REV rev=3aeee3e7… tree=clean`; 27 steps `ok`; the battery 107 files, 2,955 cases; `LOCKS_GREEN
pieces=12`; the witness 4,925 answers, slowest 13 ms, **no timeout**; the instance removed and proved. One run. The
memory note of the fault is deleted and PLAN.md §12's row is closed. Left, named: `foundation/contracts/the-chain.md`
§9 still holds the wall's row as it was written before the edit — a judged path, so it is deleted at that text's
next change, not here.
