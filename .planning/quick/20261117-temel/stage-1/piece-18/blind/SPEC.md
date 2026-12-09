# B85 — stage 1, piece 18: the shape — who works, what work is offered, and with what

The contract of the piece, by the lead (2026-12-09). From PLAN.md §2 A's conventions,
§2 B (the shared org), §2 C, §2 G (the register), §2 M (an office's job types, its book, its seat roles and tools),
§4 (the book's form) and N.11; `stage-1/BUILD.md` §6 (piece 18) and §11; `foundation/contracts/the-chain.md` whole;
and `stage-1/piece-17/SPEC.md`, whose conventions it keeps. Two reading hands brought every sentence of the plan,
the cut, his wishes and the two audits of the cut that binds these tables, at its line (their reports are in the
lead's conversation; what they found that the plan does not say is §7). Class F-h: the lead writes the chain files
in this contract; the tests are written by hands that did not write them. Audited blind — on the contract
before the tests (§9), and again on what is built: every later table of the work model names a row of these.

## 1. What the piece leaves standing

Ten tables in `os`, no vocabulary, no door, no grant, no seeded row; and one earlier table changed:

- **Who works** — `departments`: the holding's cupboards; `tools`: one row per tool; `seat_roles`: the kinds of
  seat, each with what it does and its wall; `seat_role_tools`: the tools a seat role is given; `agents`: the
  workers, each in one seat, with a home department and a status. `os.principals` gains the column that says which
  agent a principal of kind `agent` stands for, and its rule is rewritten to admit one.
- **What work is offered, and with what** — `job_types`: the menu, each row with the seat role that owns its jobs;
  `books`: a job type's book, one row per signed version; `book_tools`: the tools a version names as what it needs;
  `model_makers` and `models`: the register.

After it the real chain is thirteen schema files, four doors and three vocabularies. Nothing reads these tables
yet: the first readers are pieces 20 (a job's type, a part's seat role and named agent), 21 (an attempt's model),
24 (the needs check) and 30 (the first rows of the menu), and every door that changes them is stage 2's.

## 2. What is decided here [the lead], with the reason

1. **Two chain files under one test commit**: `0012-who-works.sql` and `0013-the-menu-and-the-register.sql` — as
   piece 17, for the same reason (one round of the hand-written texts and of the whole checks; a refused second
   file leaves the first standing whole). One chain change in flight.
2. **This session writes the contract and its blind pass; the tests, the files' commit and the build's pass are
   the next session's.** Piece 17 took one lead from 19 % to 60 % of its context; this lead opened the piece at
   about 30 %. The contract — the two files tried on a fresh instance, audited, corrected, committed — is a unit
   that ends verified; a build begun here would be handed over in its middle.
3. **The shared org is the holding's**: no row of the ten carries a company, and each slug is unique in the
   holding (PLAN.md §2 B: "The shared org is the holding's and its slugs are unique in the holding"). The menu, the
   books and the register are the holding's too: the money a job earns belongs to the company that sells, and that
   is said on the job.
4. **No row is seeded, and no vocabulary is made.** The story of stage 1 runs on the bench's own data, made by its
   tests; the first real rows — the site job type, its owning seat role, its book, a check tool — are piece 30's,
   from the office's own file (§2 M); the register's first rows are piece 37's, after the carrier it measures. The
   menu and the register are his policy (§2 A; §2 G: "his policy reference data"): seeded once by a schema file
   and from then on the database's — never a vocabulary file, whose pass would remove a row a door added. The
   closed lists of this piece are checks in the files (an agent's status, a seat role's wall, a model's status):
   a check costs no line of the three hand-written vocabulary texts and is widened by a schema file. So
   `reference=3` stays and the rows' texts gain no line.
5. **A department is a slug and a name.** "A cupboard of skills, checklists, examples and lessons — no head on a
   job's path", no budget (§2 B, §2 J). What lies in the cupboard is the library's (stage 3). Nothing of stage 1
   reads a department but an agent's home.
6. **An agent is a worker in one seat.** The plan says "agent", "employee", "worker" and "seat" of one thing
   ("The workers are agents in seats, without personas", §4); here a **seat role** is a kind of seat and an
   **agent** is one worker sitting in one, so two masters of one office are two rows of `agents` with one seat
   role. An agent carries a slug, a name (the screen names who is working), its seat role, its home department and
   its status. No character, no model, no effort: an assignment of a brain is a dated row with who decided and why
   (§2 G, "the model room"), and it arrives with the model door (piece 37; BUILD §11 gains the row).
7. **An agent's seat role is not meant to change**, as a company's kind is not (piece 17, decision 4): a part
   names its seat role and, where the call sheet names one, its agent, under one key — `agents (id,
   seat_role_id)` — so the database refuses an agent named for a seat that is not its own, and refuses the change
   for an agent a part names. For an agent nothing names, it is the rule of stage 2's lifecycle door (§7).
8. **The home department is a column; the additional assignment is not built.** §2 B: the home and an additional
   assignment "are two facts with different meaning and both stay, with start and the decision they came from".
   The home in force is the column; its start and the decision are the event of the door that sets it (piece 19's
   log, stage 2's lifecycle door) — as piece 17, decision 14, for every change of a row. The additional assignment
   is a dated table of its own, added with that door over rows that stand. Nothing of stage 1 reads either at an
   instant: a cost row that is tagged by department (wishes §9) pins the department on itself, as a sale pins its
   seller.
9. **An agent's status is one column with three values** — `active` (§2 C: "the agent is active"), `suspended`
   (PLAN.md §13, B64's row) and `archived` (wishes §7, the lifecycle's own words) — "one truth for an agent's
   status" (§2 B). Where the plan says "a suspended seat" it is this column: the seat is the agent's. The other
   states of HR's lifecycle (training, probation) are its contract's (stage 2), which widens the check. No default:
   whoever makes an agent says its status.
10. **A principal of kind `agent` stands for exactly one agent's row, and this file rewrites the rule `0008` left
    closed** ("until the file that brings those tables rewrites the rule"). `os.principals` gains `agent_id` —
    unique, a key onto `agents` — and `principals_stands_for_check` gains its third branch: an agent's principal
    names an agent and neither a login nor a sign-in; a human's and a service's name no agent; someone outside is
    still refused (piece 26, BUILD §11). The direction is the plan's ("the sign-in, database login or agent it
    stands for", §2 C): a principal that stands for nothing cannot be written, while an agent without a principal
    can — it is nobody and acts through no door. *Why here and not later:* piece 20's actor columns (a job's
    owner, its giver) already name an agent's principal. **It is the chain's first change to a table that holds
    rows** (`the-chain.md` §9, first row; BUILD §11, AS A2): the tests build the table's earlier form — the chain
    as it stood at file 11, the five seeded rows, the CEO's row bound by the install step — and carry the change
    over it (T3). `os.fn_actor()` does not change: an agent never opens a session.
11. **A tool is one row, and it says whether it reaches the machine.** "One truth each for a tool (one row that
    pins and library entries point at)" (§2 B): a seat role's grant, a book's need and, from piece 21, a tool
    call all name `tools (id)`. It is data and not a vocabulary — stage 3's register adds a tool by a door and
    keeps its state on the row. Its slug is the name its handler is registered under and a seat calls it by —
    an identifier of code, with underscores, as the doors' names are (`desk_read`, `surface_show`). `needs_wall`
    is true for a tool that reaches the machine itself — a shell, a file tool — and false for a tool that is a
    door's handler in the runner's process.
12. **A seat role's wall is one of two words, and the database holds §2 C's sentence.** "A seat role without the
    sandbox is given no shell and no file tool" (§2 C, **[0b · B41]**). `wall` is `walled` — its shell and file
    tools run inside the wall — or `no-shell` — it is given none. A grant row carries the role's wall and the
    tool's mark under two composite keys and a check, so a tool that reaches the machine cannot be given to a
    `no-shell` role, a role cannot be turned `no-shell` while it holds such a tool — nor its wall changed at all
    under a grant — and a tool's mark cannot be changed under a grant. *Why no more than two words:* M2 showed
    what a wall can be on this machine and that its two layers cannot both be the same box; M2b — what ends a
    session with its runner, which sockets a walled shell reaches, the runtime's file tools — is measured before
    piece 32's contract. "Walled or not" is true whatever M2b shows; what a wall's profile further says arrives
    with piece 32 as columns over rows that stand, and a third word widens the check.
13. **A grant is a row, undated.** What a seat role is given now is the rows that stand; who changed it and when
    is the event of the door that did (stage 2). A tool call keeps its own row (piece 21), so "was it given at
    that time" is never read back from here. "A grant is published whole or not at all" (§2 C) is the runner's
    (piece 39).
14. **A job type is a menu row with its name in both locales and its owning seat role.** "Menu rows (a card in
    both locales), the owning seat role" (§2 M): `name_en`, `name_tr` — his two locales, at parity — and
    `owner_seat_role_id`, never empty: "the master of the job's type owns the job" (§4, rule 2). **Several types
    may have one owner, and no row says "office"**: the lead's reading that an office's job types all have one
    owning master (PLAN.md §4) is held by one case — two types under one owner, accepted — and the row that
    carries an office is stage 2's, as the plan says. What a type further fixes — the checks its class fixes as
    parts, its first parts, its patterns — is pieces 20 and 30's and stage 2's. **"Unclear" is not a menu row**: a
    row of the menu has an owner, and what is unclear has none; how a job says that its type is unclear is piece
    20's (BUILD §11 gains the row).
15. **A book is the job type's, and a row is one signed version of it.** "Every job type's book" (§4); "a row with
    path, version and hash … A job pins the version it started on" (§2 M). `books` carries the job type, the
    version — a whole number from 1 — the path where that version's text lies and the SHA-256 of that text. **The
    book in force for a type is its highest version**: a version becomes a row when its master signs it (§4:
    "prepared ahead and checked, signed by the type's master"), and a candidate is not a row. A job type may have
    no book — the stage's own trial works one job "without a book for the job type, and with one". A job pins a
    book under `books (id, job_type_id)`, so the database refuses a job a book of another type. That the text at
    the path still equals the hash, and that a version "stays readable while a job pinned to it is open", is the
    reader's and the office's (pieces 30 and 38): a version's path is its own, never a path a later version
    overwrites. *Why not one table for books, skills and examples:* a book is a job type's and a skill is not;
    stage 3 brings skills and examples as tables of their own beside this one, and no key here changes for them.
16. **What a book needs is rows, and only tools have rows yet** (§4, (6): "connections, skills and data have no
    rows yet"). `book_tools` names a version and a tool; the needs check of piece 24 compares it with
    `seat_role_tools` of the owning seat role. The other kinds of need arrive each as a table of its own.
17. **The register is two tables: a maker, and a model under its maker.** "A maker is a row, and so is each of its
    models" (§2 G). A model is known by its maker and the maker's own name for it (`maker_ref` — the name the
    maker's runtime takes, with its dots and capitals as the maker writes them, no white space), as a channel is
    by its platform's own name for it. Its status is the plan's closed list — `testing`, `active`, `banned`,
    `retired`.
18. **"Tier floor" is read as the model's tier: the rank in which a floor is said.** §2 G gives a register row
    "its status … and its tier floor" and defines neither word; N.11 and wishes §10 need models to be comparable —
    "at or above the floor", "an equal backup brain … never a weaker model", "of two equally strong models the
    one he chose". So a model carries `tier`, a whole number from 1: a higher number is a stronger model and equal
    numbers are equal brains; a seat's floor and a part's value are then said in the same numbers by the rows that
    carry them (piece 37, stage 2). The numbers are his policy, set with each row. *The lead's reading, not the
    plan's sentence* — said in §7, and the blind pass weighs it.
19. **A connector, a price, a lane and a default brain are not here.** How a maker is connected (a subscription's
    runtime, or a key through the proxy) is configuration that arrives with the model door and the proxy (pieces
    37, stage 2); a price with the cost rows (stage 2: "a model with no price is cost unknown, never 0" is the
    attempt's column, piece 21); a lane is a part's (piece 20). Whether the bench's stub is a register row is
    piece 37's: every attempt names a register row (§2 G), so its tests make one.
20. **The code's types are not generated in this piece; their owner is named.** BUILD §6 ends piece 18 with "the
    code's types generated from the schema, with their owner named"; the audit it came from (AS B16) asked that
    type generation be tried "at the first schema consumer", and BUILD §11 gives it to "18 or 33". Measured
    2026-12-09: no product code reads a table of `0010` to `0013` (three files of `foundation/bench` spell a name
    of `os`, all of `os.principals`); STACK.md names no generator; the platform tool's own generator needs an
    image that is not on this machine, which is an install STACK.md's rule puts behind a measurement. **Owner:
    `foundation/chain`** — the package that already reads the catalogue into the snapshot, whose `column` lines
    carry every column with its type. Piece 33, the first consumer, measures the two roads — a generator of our
    own from those lines, or the platform tool's — names the choice in STACK.md, and locks a case that is red when
    the committed types differ from the catalogue (BUILD §11 gains the row).
21. **No `created_at`, no row policy, no index beyond the keys** — piece 17's decision 14, unchanged.

## 3. Measured, and not

**Measured 2026-12-09 on fresh bench instances, the files in chain roots outside the repository**
(`evidence/TRIAL.md`; every case with the server's own answer in `evidence/trial-cases.txt`, the whole difference
against the committed snapshot in `evidence/trial-snapshot-check.txt`):

- `CHAIN_GREEN applied=13 standing=13 functions=4 reference=3`, and a second run `applied=0 standing=13`. The two
  files' SHA-256: `df3fada4…186959f2` and `24a53586…24aabf84` (whole in `TRIAL.md`).
- 179 cases: 169 answered as this contract says, each refusal at its own constraint, none otherwise; ten are
  readings. A seat role's wall and a tool's mark are refused a change under a grant by the statement itself — also
  where the tool given is a door's.
- **The first change over rows that stand:** the chain to file 11 with the logins and the CEO's row bound, then the
  whole chain — `CHAIN_GREEN applied=2 standing=13 functions=4 reference=3`, `ROWS_KEPT rows=10 sequences=0`, and
  the snapshot and the separation text byte-equal to a clean build's. The server's log holds no warning during it.
- The snapshot loses one line — `principals_stands_for_check` in its earlier form — and gains 221: 41 `column`
  (one of them the principals' sixth), 55 `constraint` (22 checks, 10 foreign keys, 10 primary keys, 13 unique), 80
  `grant`, 23 `index`, 10 `relation`, 10 `comment`, 2 `ledger`; no `reference` line. The separation text is
  unchanged (`SEPARATION_EQUAL lines=238`).
- **The rows' text: each `row os.principals` line gains `"agent_id": null` as its last key**; no empty table
  prints a line. So the three rows' texts of `foundation/tests/principals/expected/` move in every principals'
  line, and nothing else of the rows' texts does.
- `os_owner` alone holds a privilege on each of the ten tables and on `os.principals`. In a real session of
  `os_engine`, `os.fn_actor()` answers its own row and a read of a new table is refused (`42501`).
- **A form the committed texts have no line for yet** (`the-chain.md` §8 item 3): a `smallint` column —
  `column os.models 5 tier type smallint not-null t identity - generated - collation - default -`. A `boolean`
  and an `integer` column, a composite key and a composite foreign key have lines already.
- The path's check, as the server holds it: an empty segment (`a//b`), a closing slash and a backslash are taken;
  a segment that is one dot or two is refused wherever it stands (§7).

**Read at the files and the plan, by two reading hands (2026-12-09):** the fixture chains and the tests make no
object named `tools`, `agents`, `departments`, `seat_roles`, `seat_role_tools`, `job_types`, `books`, `book_tools`,
`model_makers` or `models` in `os`; beside the names `the-chain.md` §8 lists, the fixture chains also own the
domain `os.code`, the collation `os.bytes` and the function `os.count_parts`. `standing=11` is spelled in fifteen
test files, `functions=4` in fourteen, `reference=3` in fifteen, `applied=4` in one; the auditor's "twenty-six
relations" in four. `the-chain.md` §3 says "`0008` the four principals" where the file seeds five rows (the four
logins' and the CEO's): corrected with this piece's records.

UNVERIFIED after the piece: how any door reads these tables — none exists; everything about the company's
instance.

## 4. The files [the lead]

Their bytes are in `evidence/`: `0012-who-works.contract.sql` → `db/schema/0012-who-works.sql`,
`0013-the-menu-and-the-register.contract.sql` → `db/schema/0013-the-menu-and-the-register.sql`. While the tests are
written they stand in the working tree, uncommitted; the tests' commit does not hold them, and the lead sees the
locks red at that commit on a clean copy.

## 5. The tests, written before the code is committed

Two test hands, one after the other on the one bench; neither wrote §4. The rules of piece 17's §5 hold whole:
every case carries an assertion; a committed text is written by hand from this contract and settled at the
catalogue; a refusal is accepted only with its SQLSTATE at its own constraint or index; no test sweeps rows or
asserts on a count of a table; no new test file's name holds `api` (also inside a word), `key`, `secret`, `token`,
`auth`, `access`, `credential`, `creds` or `password`; a hand-written code file stays under 20,000 bytes. An
accepted change is asserted with the rows it touched; a restore stands inside `finally`; `set constraints all
immediate` holds for the rest of its transaction.

### T1 — the new directory `foundation/tests/workers/` (lock `piece-18`)

On a fresh instance with the real chain and the logins, as the owner's set-up acts. `evidence/TRIAL.md` holds every
statement of these cases with the server's own answer; a case is written from this list and settled there.

1. **The departments:** a department accepted; one slug twice; the slug's forms; a name empty or padded with a
   space, a tab or a line end refused and one with a space inside accepted; two departments of one name accepted
   (a guard against a later unique on the name, said as that).
2. **The tools:** a door's tool and one that reaches the machine accepted; the slug's forms — a hyphen, a capital,
   an underscore first, last or doubled, a digit first, each refused; one slug twice; no mark.
3. **The seat roles:** both walls accepted; another word and none refused; what it does empty or padded refused,
   with a line end inside accepted; one slug twice.
4. **The grants:** a walled role given a tool that reaches the machine, and a door's tool; a `no-shell` role given
   a door's tool — each accepted. A `no-shell` role given a tool that reaches the machine refused three ways, each
   at its own constraint: written truly, with the tool's mark written false, with the role's wall written
   `walled`. One grant twice. Under a standing grant: the role's wall changed, refused — also where the tool given
   is a door's; the tool's mark changed, refused; the tool removed and the role removed, each refused. A role or a
   tool that does not exist; an empty column, each of the four.
5. **The agents:** each status accepted; another word, a capital and none refused; no seat role, no department,
   and one that does not exist; one slug twice; two agents of one name, one seat role and one department accepted.
6. **The key a part will use,** on an ordinary table the case makes inside a transaction it rolls back (piece 17,
   T1.5 — a temporary table may hold no key onto these), the case ending by showing the table does not stand: an
   agent with its own seat role taken; an agent with another seat role refused; a seat role with no agent taken —
   and the case says that the pair's key is skipped then, so the probe carries its own key onto `seat_roles`,
   which refuses a seat role that does not exist; the seat role of an agent the probe names changed, refused.
7. **The agent's principal:** the five seeded rows as they stand, each with no agent; an agent's principal
   accepted; one with no agent, with a login, with a sign-in, each refused; an agent that does not exist; a second
   principal for one agent; a service and a human given an agent, at their making and afterwards — the CEO's row
   among them; someone outside still refused, with and without an agent; an agent a principal stands for cannot be
   removed; an agent's principal cannot be the CEO. In a real session of `os_engine`, `os.fn_actor()` still
   answers its own row.
8. **The job types:** a type accepted with both names; **two types under one owning seat role accepted** (the
   guard against a later unique on the owner, said as that); no owner and one that does not exist; one slug twice
   and the slug's forms; each name empty, padded or absent; a seat role that owns a type cannot be removed.
9. **The books:** a first and a second version of one type; one version twice for a type refused and the same
   number for another type accepted; version zero and below; the hash's forms — short, long, a capital, a line end
   at its end; the path's forms — from the root, white space, a line end at its end, a segment that is one dot or
   two, each refused; a name that only holds dots accepted. **The key a job will use,** on an ordinary table as
   item 6: a type with its own book taken; a type with another type's book refused; a type with no book taken; the
   type of a pinned book changed, refused. A job type that has a book cannot be removed.
10. **What a book needs:** a tool named; twice; a book and a tool that do not exist; a tool a book names cannot be
    removed.
11. **The register:** a maker accepted, its slug's forms, one slug twice; a model accepted; a maker's name for it
    with a dot, a capital, a colon and a slash accepted; empty, with a space or a tab inside, with a line end at
    its end refused; one name twice under a maker refused and under another maker accepted; each of the four
    statuses accepted and another word refused; tier zero and below refused, one accepted, a number past the
    column's range refused; a maker that does not exist; a maker that has a model cannot be removed.
12. **Nobody but the owner:** piece 17's T1.9 in its corrected form (its §11) — from the catalogue, without naming
    a table, every ordinary table of `os` this chain made after `0011` is held by `os_owner` alone and they are
    exactly these ten; in a real session of each of the four logins a read of each of the ten is refused
    (`42501`); `os.principals` holds what it held. Red, apart, for a privilege planted on one of them and taken
    back.
13. **Nothing is seeded:** on a clean build each of the ten tables is empty — read as "no row", the one place a
    case may look at a whole table, since no test has yet written — and `os.principals` holds its five rows.
14. **What stays open, held as it is** (each case named OPEN, with the door that closes it): the seat role of an
    agent no part names is changed; an agent's status goes from `archived` to `active`; a book's path and hash are
    changed after the row is written, and a need is added to a version that stands; a model's tier and status are
    changed by the owner; a principal's agent is re-pointed to another agent.

### T2 — what moves in the locked directories

The worklist is the test hand's first act, by piece 17's method (`piece-17/evidence/TEXTS-AND-MOVES.md`, whose Q1
and Q2 — where each text's lines come from — still hold): the real snapshot gains the ten relations' lines and
moves the lines of `os.principals`; the fixture texts follow, since the fixture chains open with the real schema
files (`REAL_SCHEMA_FILES`); every `applied=`, `standing=` a case spells (`applied=13 standing=13` on a clean
build, `applied=6 standing=13` from the anchor); the principals' own proof (lock `piece-15`) — the count its
upgrade case spells, and its three rows' texts if a row's line prints the new column (§3 says whether); **the
cases of `foundation/tests/principals` that hold an agent's principal refused are turned** — it is refused now only
without an agent; the auditor's lists gain the ten relations, with a planted row in each, planted inside its
`try`. `reference=` does not move; the separation and the outside texts are expected unchanged (§3). The hand runs
every directory of `foundation/tests` with the files present and reports each with its counts.

### T3 — the first change over rows that stand (in `foundation/tests/workers/`)

`the-chain.md` §9's first row and AS A2 (BUILD §11), owed by this piece: a hand-listed root that is the chain as
it stood at file 11 — its schema files, its doors, its vocabularies — on a fresh instance; the logins and the
install step that binds the CEO's row; one more principal's row written by the case, a service's with a login of
the case's own; the rows' text taken; then the whole chain delivered over it (`applied=2 standing=13`), and: the
rows are kept (`ROWS_KEPT`); each earlier row of `os.principals` reads as it did, with no agent — the CEO's bound
sign-in among them; the rewritten rule holds for those rows (an agent given to one of them, refused); the snapshot
equals the committed text. Red, apart, on a copy of the root whose `0012` loses the rewritten check's `human`
branch condition — a row that must be refused is then taken — so the proof is seen to judge the rule and not only
the delivery. What it does not prove is said in the case: a table changed while a door writes it, and a change
that rewrites a value — neither is this file's.

## 6. The lock and the order of commits [the lead]

1. **The contract's blind pass, before a test is written** (§9); what is taken goes into the files and is tried
   again on a fresh instance.
2. The tests' commit: T1 and T3 with the lock `piece-18` made and its row in `foundation/locks/inventory.json`, T2
   with each moved lock made again — and nothing else. Every lock is made again after the last test change. The
   lead sees the commit red on a clean copy for the right reason (the two files absent).
3. `pnpm foundation:bench --only proof` on the tree with the files.
4. The code's commit: the two files, byte for byte the contract's.
5. The piece's verdict: `pnpm foundation:verify --all --rev HEAD`, `pnpm foundation:typecheck`, `pnpm
   foundation:test`, `pnpm tools:test` — as one background command that stops at the first red step
   (`piece-17/evidence/verdict-run-2.sh`). The bench and its command do not change, so the whole bench command is
   not owed. One case of `tools:test` is red before this piece and is not its files' (the motion studio's film
   test, B43's): the verdict names it and runs the rest.
6. The build's blind pass over the commits, the suite's output in hand; the fixes verified on the
   finding's own case; the records.

## 7. Known limits, said before the build

- **What the plan does not say, and this contract decides or leaves** (searched by a reading hand through PLAN.md,
  the cut and his wishes, whole): no row or table of an *office* — stage 2's (decision 14); which departments,
  seat roles and models stand on day one — seeded at stage 5 from what the bench proved, and none here; what a
  model's "tier" is — the lead's reading (decision 18); where a cost's department tag is read from — the cost
  row's own (decision 8); whether an agent's row and its principal are born together — the door's that makes an
  agent (stage 2): here an agent may stand without a principal and is then nobody.
- **"Status" is said of an agent and of a seat** in the plan; it is one column, the agent's (decision 9).
- **What the database still takes after a row is written:** the seat role of an agent nothing names; an agent's
  status moved in any direction; a book's path, hash and needs; a model's tier and status; a principal re-pointed
  to another agent. Each is the rule of the door that changes it (stage 2's lifecycle door and policy doors, stage
  3's library) and is held as a case named OPEN (T1.14). **Piece 19's mechanism is asked for the two that a
  record's meaning hangs on** — a book version's path and hash, since a job pins the version; a principal's
  agent, since every actor column names the principal — fixed once written (BUILD §11 gains them beside piece
  17's three).
- A seat role's wall cannot be changed while the role holds any grant: the grants are taken away, the wall
  changed, the grants given again — by stage 2's door, in one transaction.
- A tool's slug is lowercase; where the runtime's own name for a tool has capitals, the runner's allow-list maps
  it (piece 32).
- The highest version is the book in force: a version cannot be withdrawn by a row here — a newer version is
  signed; a retired or a candidate version as a row is stage 3's.
- A book's path is refused white space, a start at the root and a segment of dots; an empty segment, a closing
  slash and a backslash pass — the path is the office's own file's, written by the piece that seeds the row and
  read against its hash.
- `maker_ref` is the writer's to choose rightly: the file refuses white space and nothing else, so `GPT-6` and
  `gpt-6` are two rows.
- Two locales are two columns: a third locale is a schema file.
- A name is not unique anywhere here — two departments, two agents, two job types of one name stand; the slug is
  the handle.
- The `external` principal stays refused (piece 26).

## 8. Done when

The tests' commit and the code's commit stand; the verdict of §6 item 5 green but for the one named case; the
audit's A and B findings fixed and each verified on its own case; `the-chain.md` brought up to the thirteenth
file, the first change over rows that stand (§9's first row closed for its second half; the forced-row-security
half stays open), the fixture chains' three further names and "`0008` the five principals"; PLAN.md brought up to
what this contract decided as a named adaptation — an agent in one seat, the wall's two words held by the
database, the book as a job type's signed versions, the register's maker and tier, the types' owner; BUILD.md's
piece 18 with its Done note and what it cost, and §11's rows for pieces 19 (the two columns more), 20 ("unclear";
the part's key `agents (id, seat_role_id)`; the job's key `books (id, job_type_id)`), 24 (`book_tools` against
`seat_role_tools`), 32 (the wall's further columns; the runtime's own tool names), 33 (the types), 37 (the seat's
default and floor as a dated assignment naming `models (id)`; the stub's row; the register's first rows).

## 9. The contract's blind pass, and what was taken

*(Written after the pass.)*
