# B85 — stage 1, piece 18: the shape — who works, what work is offered, and with what

The contract of the piece, by the lead (Fable 5.2, session eb5db012, 2026-12-09). From PLAN.md §2 A's conventions,
§2 B (the shared org), §2 C, §2 G (the register), §2 M (an office's job types, its book, its seat roles and tools),
§4 (the book's form) and N.11; `stage-1/BUILD.md` §6 (piece 18) and §11; `foundation/contracts/the-chain.md` whole;
and `stage-1/piece-17/SPEC.md`, whose conventions it keeps. Two reading hands brought every sentence of the plan,
the cut, his wishes and the two audits of the cut that binds these tables, at its line (their reports are in the
lead's conversation; what they found that the plan does not say is §7). Class F-h: the lead writes the chain files
in this contract; the tests are written by hands that did not write them. Audited blind — Fable 5.2 on the contract
before the tests (§9), the GPT auditors on what is built: every later table of the work model names a row of these.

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
   **agent** is one worker sitting in one, so two checkers of one office are two rows of `agents` with one seat
   role. An agent carries a slug, a name (the screen names who is working), its seat role, its home department and
   its status. No character, no model, no effort: an assignment of a brain is a dated row with who decided and why
   (§2 G, "the model room"), and it arrives with the model door (piece 37; BUILD §11 gains the row).
7. **An agent's seat role is not meant to change**, as a company's kind is not (piece 17, decision 4): a part
   names its seat role and, where the call sheet names one, its agent, under one key — `agents (id,
   seat_role_id)` — so the database refuses an agent named for a seat that is not its own, and refuses the change
   for an agent a part names. For an agent nothing names, it is the rule of stage 2's lifecycle door (§7). **The
   consequence, said so that stage 2 does not discover it:** a promotion, or any move to another kind of seat, is
   a new row of `agents` — a new slug, a new principal — and the link from the old row to its successor is the
   lifecycle door's to write; the acts of the old seat stay the old row's, and his own choice of a brain for an
   employee (N.11) is the door's to carry over. A transfer between departments, a suspension, an archiving and a
   reactivation change the row and no key.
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
    stands for", §2 C): an agent's principal that names no agent cannot be written and a service's names its
    login — a human's row alone may stand before its sign-in is bound, as the CEO's does until the install step —
    while an agent without a principal can: it is nobody and acts through no door. *Why here and not later:* piece 20's actor columns (a job's
    owner, its giver) already name an agent's principal. **It is the chain's first change to a table that holds
    rows** (`the-chain.md` §9, first row; BUILD §11, AS A2): the tests build the table's earlier form — the chain
    as it stood at file 11, the five seeded rows, the CEO's row bound by the install step — and carry the change
    over it (T3). `os.fn_actor()` does not change: an agent never opens a session.
11. **A tool is one row, and it says whether it reaches the machine.** "One truth each for a tool (one row that
    pins and library entries point at)" (§2 B): a seat role's grant, a book's need and, from piece 21, a tool
    call all name `tools (id)`. It is data and not a vocabulary — stage 3's register adds a tool by a door and
    keeps its state on the row. **Two populations stand in it:** a door's tool, whose slug is the name its
    handler is registered under and a seat calls it by — an identifier of code, with underscores, as the doors'
    names are (`desk_read`, `surface_show`); and a tool of the session runtime's own, under a slug the runner maps
    to the runtime's name (piece 32). **Its `reach` is said by effect, in the plan's words:** `machine` is a shell
    or a file tool, whoever serves it — a tool by which the seat itself runs, reads or writes on the machine at
    its own word; `door` is every other tool. A handler of ours that itself starts a program — the site's browser
    check of piece 30 — is `door`: the seat chooses none of what it runs, and what such a handler may reach is its
    own contract's (pieces 30 and 40). A word and not a yes or no, because M2 showed that the runtime's shell and
    its file tools are held by different layers and piece 32 may have to tell them apart: a third word widens a
    check, where a retyped column in a key would not. "Tool tags" (§2 A) are a vocabulary the code owns and are
    not this: `reach` is the one fact of a tool the database holds a rule on.
12. **A seat role's wall is one of two words, and the database holds §2 C's sentence.** "A seat role without the
    sandbox is given no shell and no file tool" (§2 C, **[0b · B41]**). `wall` is `walled` or `unwalled`: the
    words say what a seat role may be given, not what a wall achieves. A grant row carries the role's wall and the
    tool's reach under two composite keys and a check, so **at the end of every statement no grant row pairs an
    unwalled seat role with a tool whose reach is the machine**, and what a grant row says of the two is what
    their own rows say. That is all the database holds: a statement that changes a role's wall or a tool's reach
    alone is refused under a grant, and one that moves the grant rows with it passes wherever the pairs stay
    allowed — so the reach is a declaration, and a tool declared `door` that is a shell passes every rule here.
    The runner therefore gives a seat only what these rows name, and refuses to start where a handler's own reach
    differs from its row (pieces 32 and 39; BUILD §11 gains the row). *Why no more than two words:* M2 showed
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
    carries an office is stage 2's, as the plan says. Who owns a job is a principal on the job, chosen at its
    birth: no key ties it to this column, or the menu he may change would be frozen by its jobs. What a type further fixes — the checks its class fixes as
    parts, its first parts, its patterns — is pieces 20 and 30's and stage 2's. **"Unclear" is not a menu row**: a
    row of the menu has an owner, and what is unclear has none. The plan's words — "job type (the menu, with
    "unclear")" — can be read either way and the table refuses neither, so the reading is registered in PLAN.md
    with this piece's records; piece 20 says how a job says it — and, if by an empty type, that a job with no type
    pins no book, since the pin's key is skipped when the type is empty (BUILD §11 gains the row).
15. **A book is the job type's, and a row is one signed version of it.** "Every job type's book" (§4); "a row with
    path, version and hash … A job pins the version it started on" (§2 M). `books` carries the job type, the
    version — a whole number from 1 — the path where that version's text lies and the SHA-256 of that text. **The
    book in force for a type is its highest version**: a version becomes a row when its master signs it (§4:
    "prepared ahead and checked, signed by the type's master"), and a candidate is not a row. A job type may have
    no book — the stage's own trial works one job "without a book for the job type, and with one". A job pins a
    book under `books (id, job_type_id)`, so the database refuses a job a book of another type. That the text at
    the path still equals the hash, and that a version "stays readable while a job pinned to it is open", is the
    reader's and the office's (pieces 30 and 38). **A version's path is its own**: relative to the repository's
    root, naming one file, and no other row's — unique in the table, so a later version cannot be written over
    an earlier one's place. *Why not one table for books, skills and examples:* a book is a job type's and a skill is not;
    stage 3 brings skills and examples as tables of their own beside this one, and no key here changes for them.
16. **What a book needs is rows, and only tools have rows yet** (§4, (6): "connections, skills and data have no
    rows yet"). `book_tools` names a version and a tool. **Against whose tools the needs check compares it — the owning seat
    role's, or the seat role's of the part that will use the tool, the checker's among them — is piece 24's to
    decide**, with an example of two seats — a master that lacks the check tool and a checker that holds it —
    before piece 30 seeds the first row: a need that must name its seat role is then a column in this table's key
    or a table beside it, added while the table is empty (§7, §11). The other kinds of need arrive each as a table of its own.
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
    carry them (piece 37, stage 2). **It is empty until the model has been measured, and an active model has
    one**: a model "enters as `testing`" from "only a name" (§2 G; wishes §10), and its strength is "measured on
    the holding's own test set" — a number asked at the insert would be a guess. The numbers are his policy, given
    with gaps (10, 20, 30) so that a model that lands between two ranks renumbers nothing. *The lead's reading, not the
    plan's sentence* — said in §7, and the blind pass weighs it.
19. **A connector, a price, a lane and a default brain are not here.** How a maker is connected (a subscription's
    runtime, or a key through the proxy) is configuration that arrives with the model door and the proxy (pieces
    37, stage 2); a price with the cost rows (stage 2: "a model with no price is cost unknown, never 0" is the
    attempt's column, piece 21); a lane is a part's (piece 20). Whether the bench's stub is a register row of
    its own, or the real model's row with `stub` written on the attempt — the form that serves N.11's two routes —
    is piece 37's to choose (BUILD §11 gains the row); every attempt names a register row (§2 G) either way.
20. **The code's types are not generated in this piece; their owner is named.** BUILD §6 ends piece 18 with "the
    code's types generated from the schema, with their owner named"; the audit it came from (AS B16) asked that
    type generation be tried "at the first schema consumer", and BUILD §11 gives it to "18 or 33". Measured
    2026-12-09: no product code reads a table of `0010` to `0013` (three files of `foundation/bench` spell a name
    of `os`, all of `os.principals`); STACK.md names no generator; the platform tool's own generator needs an
    image that is not on this machine, which is an install STACK.md's rule puts behind a measurement. **Owner:
    `foundation/chain`** — the package that already reads the catalogue into the snapshot, whose `column` lines
    carry every column with its type. Piece 33, the first consumer, measures the two roads — a generator of our
    own from those lines, or the platform tool's — names the choice in STACK.md, and locks a case that is red when
    the committed types differ from the catalogue (BUILD §11 gains the row). The story's package (piece 31) calls
    doors before piece 33 exists and writes the few types it needs by hand, said in its contract.
21. **No `created_at`, no row policy, no index beyond the keys** — piece 17's decision 14, unchanged.
22. **A name of the holding's own org is given once; the menu's card is in both locales.** A department's, a seat
    role's and an agent's name are proper names, as a company's is (`companies.name`): he, or a door on his word,
    gives one, and every screen shows it as given in either locale. A job type's name is not a proper name — it
    is the menu's card, which the plan asks "in both locales" — and has two columns. The fixed words a screen puts
    around a name are the surface's catalogue.

## 3. Measured, and not

**Measured 2026-12-09 on fresh bench instances, the files in chain roots outside the repository** — once before
the blind pass (`evidence/TRIAL.md`, the files' first form, 179 cases) and once after it, on the files as they
stand (`evidence/TRIAL-2.md`; every case with the server's own answer in `evidence/trial-2-cases.txt`, the whole
difference against the committed snapshot in `evidence/trial-2-snapshot-check.txt`; 216 cases):

- The two files' SHA-256: `56576b77…6ff064a9` and `4ee0a9ad…0a02fe8e` (whole in `TRIAL-2.md`). A clean build of
  the first form: `CHAIN_GREEN applied=13 standing=13 functions=4 reference=3`, and a second run `applied=0
  standing=13`.
- 213 of 216 cases answered as this contract says, each refusal at its own constraint or index, none otherwise;
  three are readings. The file gives each case's statements — eight cases' first statements stand in its shared
  set-up block — and, for a few, the expectation by its SQLSTATE alone; it is the hand's record, not a transcript
  of the server's log.
- **The first change over rows that stand:** the chain to file 11 with the logins, the CEO's row bound and a
  second human's row with a sign-in; then the whole chain — `CHAIN_GREEN applied=2 standing=13 functions=4
  reference=3`, `ROWS_KEPT rows=11 sequences=0`, the rows' text differing only by the new key; his own session
  answered `true` at `rpc/fn_is_ceo` after it. **Its two red twins:** a `0012` whose rule a standing row breaks
  fails at that file (`CHAIN_RED file-failed applied=0`), leaves no ledger row, no table and no column, keeps the
  rows, leaves the snapshot equal to the committed text (`SNAPSHOT_EQUAL lines=1018`), and the true files go up
  over it; a `0012` whose check is added `not valid` goes up green and is red at the snapshot (`validated f`).
- **What the database holds of the wall, tried:** a change of a seat role's wall or of a tool's reach alone is
  refused under a grant by the statement itself; one statement that moves the grant rows with it is accepted
  where every pair stays allowed and refused at the check where one would not; a tool turned `door` so is then
  given to an unwalled seat role — accepted, the limit decision 12 names.
- The snapshot loses one line — `principals_stands_for_check` in its earlier form — and gains 225: 41 `column`
  (one of them the principals' sixth), 58 `constraint` (24 checks, 10 foreign keys, 10 primary keys, 14 unique), 80
  `grant`, 24 `index`, 10 `relation`, 10 `comment`, 2 `ledger`; no `reference` line. The separation text is
  unchanged (`SEPARATION_EQUAL lines=238`). **No form is new to the committed texts.**
- **The rows' text: each `row os.principals` line gains `"agent_id": null` as its last key**; no empty table
  prints a line. So the three rows' texts of `foundation/tests/principals/expected/` move in every principals'
  line, and nothing else of the rows' texts does.
- `os_owner` alone holds a privilege on each of the ten tables and on `os.principals`, read from the catalogue —
  `information_schema.role_table_grants`, read as the installer, shows no row at all and is no evidence.
- **No session is answered an agent's row:** with an agent's principal standing, three logins are answered their
  own seeded row, `os_reader` is refused at the schema, and the installer itself is refused the function (`42501`:
  it holds no EXECUTE on `os.fn_actor()`), answered nobody only under `set local role os_owner`.
- The runner shows no notice of the server: the first trial read the server's own log during the change and found
  no warning.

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

On a fresh instance with the real chain and the logins, as the owner's set-up acts. `evidence/trial-2-cases.txt` holds every
statement of these cases with the server's own answer; a case is written from this list and settled there.

1. **The departments:** a department accepted; one slug twice; the slug's forms; a name empty or padded with a
   space, a tab or a line end refused and one with a space inside accepted; two departments of one name accepted
   (a guard against a later unique on the name, said as that).
2. **The tools:** a door's tool and one whose reach is the machine accepted; the slug's forms — a hyphen, a
   capital, an underscore first, last or doubled, a digit first, each refused; one slug twice; another word for
   the reach, a capital and none refused.
3. **The seat roles:** both walls accepted; another word, a capital and none refused; what it does empty or padded
   refused, with a line end inside accepted; the slug's forms and the name's forms; one slug twice.
4. **The grants:** a walled role given a tool whose reach is the machine, and a door's tool; an unwalled role
   given a door's tool — each accepted. An unwalled role given a tool whose reach is the machine refused three
   ways, each at its own constraint: written truly, with the tool's reach written `door`, with the role's wall
   written `walled`. One grant twice. Under a standing grant, by a statement that changes one side alone: the
   role's wall, refused — also where the tool given is a door's; the tool's reach, refused; the tool removed and
   the role removed, each refused. **By one statement that moves the grant rows with it:** a walled role that
   holds only door tools turned `unwalled`, accepted; the same where it holds a tool whose reach is the machine,
   refused at the check. A role or a tool that does not exist; an empty column, each of the four.
5. **The agents:** each status accepted; another word, a capital and none refused; no seat role, no department,
   and one that does not exist; the slug's forms and the name's forms; one slug twice; two agents of one name, one
   seat role and one department accepted.
6. **The key a part will use,** on an ordinary table the case makes inside a transaction it rolls back (piece 17,
   T1.5 — a temporary table may hold no key onto these), the case ending by showing the table does not stand: an
   agent with its own seat role taken; an agent with another seat role refused; a seat role with no agent taken —
   and the case says that the pair's key is skipped then, so the probe carries its own key onto `seat_roles`,
   which refuses a seat role that does not exist; the seat role of an agent the probe names changed, refused.
7. **The agent's principal:** the five seeded rows as they stand, each with no agent; an agent's principal
   accepted; one with no agent, with a login, with a sign-in, each refused; an agent that does not exist; a second
   principal for one agent; a service and a human given an agent, at their making and afterwards — the CEO's row
   among them; someone outside still refused, with and without an agent; an agent a principal stands for cannot be
   removed; an agent's principal cannot be the CEO. **No session is answered an agent's row**: with an agent's
   principal standing, `os.fn_actor()` answers each of the four logins its own seeded row or refuses it as before,
   the installer refused the function as before; over HTTP, as piece 16's cases do, his token is answered `true`
   at `rpc/fn_is_ceo` and a second account `false` — the one door a signed-in client may call (§10).
8. **The job types:** a type accepted with both names; **two types under one owning seat role accepted** (the
   guard against a later unique on the owner, said as that); no owner and one that does not exist; one slug twice
   and the slug's forms; each name empty, padded or absent; a seat role that owns a type cannot be removed.
9. **The books:** a first and a second version of one type; one version twice for a type refused and the same
   number for another type accepted; version zero and below; the hash's forms — short, long, a capital, a line end
   at its end; the path's forms — from the root, white space, a line end at its end, a segment that is one dot or
   two, an empty segment, a closing slash, each refused; a name that only holds dots accepted; **one path twice,
   under one type and under two, refused**. **The key a job will use,** on an ordinary table as
   item 6: a type with its own book taken; a type with another type's book refused; a type with no book taken; the
   type of a pinned book changed, refused. A job type that has a book cannot be removed.
10. **What a book needs:** a tool named; twice; a book and a tool that do not exist; a tool a book names cannot be
    removed.
11. **The register:** a maker accepted, its slug's forms, one slug twice; a model accepted; a maker's name for it
    with a dot, a capital, a colon and a slash accepted; empty, with a space or a tab inside, with a line end at
    its end refused; one name twice under a maker refused and under another maker accepted; each of the four
    statuses accepted and another word refused; a model with no tier accepted in each status but `active`, and
    refused there — at its making, when its tier is emptied and when a model with none is turned `active`; tier
    zero and below refused, one accepted, a number past the column's range refused; a maker that does not exist; a
    maker that has a model cannot be removed.
12. **Nobody but the owner:** piece 17's T1.9 in its corrected form (its §11) — from the catalogue, without naming
    a table, every ordinary table of `os` this chain made after `0011` is held by `os_owner` alone and they are
    exactly these ten; in a real session of each of the four logins a read of each of the ten is refused
    (`42501`); `os.principals` holds what it held. Red, apart, for a privilege planted on one of them and taken
    back.
13. **Nothing is seeded** is not a case of this directory: the principals' own proof (lock `piece-15`) compares
    the rows' text of a clean build exactly, and a seeded row of any table is red there. T2 moves that text for
    the principals' new key and for nothing else.
14. **What stays open, held as it is** (each case named OPEN, with the door that closes it): the seat role of an
    agent no part names is changed; an agent's status goes from `archived` to `active`; a book's path and hash are
    changed after the row is written, and a need is added to a version that stands; an unpinned version is
    removed; a model's tier and status are changed by the owner; a principal's agent is re-pointed to another
    agent, and an agent's principal is turned into a human's; a tool whose reach is the machine is turned `door`
    with its grants in one statement and is then given to an unwalled seat role.

Every refusal in these cases names its constraint or index — also where this list says only "refused".

### T2 — what moves in the locked directories

The worklist is the test hand's first act, by piece 17's method (`piece-17/evidence/TEXTS-AND-MOVES.md`, whose Q1
and Q2 — where each text's lines come from — still hold): the real snapshot gains the ten relations' lines and
moves the lines of `os.principals`; the fixture texts follow, since the fixture chains open with the real schema
files (`REAL_SCHEMA_FILES`); every `applied=`, `standing=` a case spells (`applied=13 standing=13` on a clean
build, `applied=6 standing=13` from the anchor); the principals' own proof (lock `piece-15`) — the count its
upgrade case spells, and its three rows' texts, where every principals' line gains the new key (§3); the cases
of `foundation/tests/principals` that hold an agent's principal refused **stay** — a row with no agent is still
refused — and what moves there is the exact shape of a row they spell
(`principals/cases/the-tables-rules.ts`), which gains `agent_id`; **piece 17's own case that reads "the tables a
schema file after `0009` made" and holds them "the twelve exactly"**
(`foundation/tests/shape/cases/nobody-but-the-owner.ts`, lock `piece-17`) finds twenty-two and is given its upper
file, so each piece's case holds its own; the auditor's lists gain the ten relations, with a planted row in each, planted inside its
`try`. `reference=` does not move; the separation and the outside texts are expected unchanged (§3). The hand runs
every directory of `foundation/tests` with the files present and reports each with its counts.

### T3 — the first change over rows that stand (in `foundation/tests/workers/`)

`the-chain.md` §9's first row and AS A2 (BUILD §11), owed by this piece: a hand-listed root that is the chain as
it stood at file 11 — its schema files, its doors, and its three vocabulary files **listed by name**, so that a
later piece's vocabulary does not reach it — on a fresh instance; the logins and the install step that binds the
CEO's row; one more principal's row written by the case — a second human's, with a sign-in, since the `human`
branch is rewritten too; the rows' text taken; then the whole chain delivered over it (`applied=2 standing=13`),
and: the rows are kept (`ROWS_KEPT`); each earlier row of `os.principals` reads as it did, with no agent — the
CEO's bound sign-in among them; the rewritten rule holds for those rows (an agent given to one of them, refused);
the snapshot equals the committed text; and his token is still answered `true` at `rpc/fn_is_ceo`. **Red, apart,
twice — the delivery must be seen to judge the rows that stand:** on a copy of the root whose `0012` asks an
agent of a service's row, the delivery fails at that file (`CHAIN_RED file-failed applied=0`), no ledger row is
written for it, the rows are kept, none of the ten tables stands, the snapshot equals the chain's form at file 11,
and the true files then go up over it; on a copy whose rewritten check is added `not valid`, the chain is green
and the snapshot is red at that constraint's line. What it does not prove is said in the case: a table changed
while a door writes it — the five statements hold the table closed to every reader until the file's transaction
ends, and with an engine running each call of `os.fn_actor()` waits for it —, a change that rewrites a value, and
the company's instance.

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
6. The build's blind pass by Sol and Astra over the commits, the suite's output in hand; the fixes verified on the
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
  to another agent, or its kind turned. Each is the rule of the door that changes it (stage 2's lifecycle door
  and policy doors, stage 3's library) and is held as a case named OPEN (T1.14). **Piece 19's mechanism is asked
  for the two that a record's meaning hangs on** — a book version's path and hash, since a job pins the version;
  a principal's kind and agent, since every actor column names the principal — fixed once written (BUILD §11
  gains them beside piece 17's three).
- **What the database holds of the wall is the consistency of declarations** (decision 12): a tool's reach is
  what its row says. A seat's real way to the machine is closed by the runner — a seat is given only the tools
  its rows name, the runtime's own included, and a handler whose reach differs from its row stops the start
  (pieces 32, 39) — and by nothing here. A second row for one handler under another slug is the door's to refuse.
- A seat role's wall is changed, under grants, by one statement that moves its grant rows with it (stage 2's
  door); a third word for a wall or a reach rewrites the two checks that name the words.
- An unwalled seat has no file tool: it hands in what it makes through a door's tool that takes content (pieces
  26, 39).
- `book_tools` cannot say whose need a tool is (decision 16); a status of the register cannot say "not connected
  on this instance" — the connector's, piece 37.
- The check tool of piece 40's gate ("where its seat has a check tool") has no mark here: it is a column added
  over rows that stand, by the piece that seeds the first one (30; BUILD §11 gains the row).
- The shared org has no company, so a test's rows are never set apart by one: every slug a test writes is its own.
- A screening seat's agent needs a home department like any other: the piece that seeds it names one.
- A tool's slug is lowercase; where the runtime's own name for a tool has capitals, the runner's allow-list maps
  it (piece 32).
- The highest version is the book in force: a version cannot be withdrawn by a row here — a newer version is
  signed; a retired or a candidate version as a row is stage 3's.
- A book's path is refused white space, a start at the root, an empty segment, a closing slash and a segment that
  is one dot or two; three dots and a backslash pass. That a file lies there is the reader's to find, against the hash.
- `maker_ref` is the writer's to choose rightly: the file refuses white space and nothing else, so `GPT-6` and
  `gpt-6` are two rows.
- Two locales are two columns: a third locale is a schema file.
- A name is not unique anywhere here — two departments, two agents, two job types of one name stand; the slug is
  the handle.
- A slug is unique within its table: a department and a seat role may carry the same slug, and the plan's "unique
  in the holding" is read so, kind by kind.
- Nothing refuses a row of the menu whose slug is `unclear`: that "unclear" is no row of the menu is the reading
  this contract registers and the menu's door keeps.
- "Nobody but the owner" is held over every role that can log in and every privilege the server counts as
  effective, by membership with INHERIT too. A role that may *become* the owner without inheriting from it — the
  installer, by `set role` — is not seen by that sweep: who may become whom is a line of the separation text, under
  its own lock. No power line of that text names MAINTAIN through `pg_maintain`; no login is a member today, and
  one that became a member turns the sweep red.
- The `external` principal stays refused (piece 26). **Named for the cut, older than this piece:** a job born of
  a client's mail has a contact as its giver, so piece 24 meets the `external` principal two pieces before BUILD
  §11 gives its rule to piece 26 — the lead settles it at piece 24's contract.

## 8. Done when

The tests' commit and the code's commit stand; the verdict of §6 item 5 green but for the one named case; the
audit's A and B findings fixed and each verified on its own case; `the-chain.md` brought up to the thirteenth
file, the first change over rows that stand (§9's first row closed for its second half; the forced-row-security
half stays open), the fixture chains' three further names and "`0008` the five principals"; PLAN.md brought up to
what this contract decided as a named adaptation — an agent in one seat and a promotion as a new row, the home
department as a column whose start and decision are its door's event, the wall's two words and a tool's reach
(a column of data, beside "tool tags" as a vocabulary), "unclear" as no row of the menu, the book as a job
type's signed versions, the register's maker and tier, one name for the org's own and two for the menu's card,
the types' owner; BUILD.md's
piece 18 with its Done note and what it cost, and §11's rows for pieces 19 (a book's path and hash, a principal's
kind and agent), 20 ("unclear" and the pin of a job with no type; the part's key `agents (id, seat_role_id)` and
its own key onto `seat_roles`; the job's key `books (id, job_type_id)`), 24 (whose tools the needs check reads;
the `external` giver), 26 (its populated-table proof is the chain's second, after this piece's), 30 (the check
tool's mark; the browser check as `door`), 31 (its types by hand), 32 and 39 (the wall's further columns; the
runtime's own tool names; a seat given only what its rows name; a handler's reach against its row), 33 (the
types), 37 (the seat's default and floor as a dated assignment naming `models (id)`; the stub; the register's
first rows; "connected" as the connector's).

## 9. The contract's blind pass, and what was taken

*Before the tests, as piece 17's was, for the same reason:* a key corrected after the tests moves every
hand-written text a second time. One brief (`blind/AUDIT-BRIEF.txt`), two auditors side by side: Fable 5.2 at high
(`fable-audit.md`) and GPT-6.2 Astra at xhigh. **Astra did not finish** — the GPT side's quota ended in its first
minutes ("try again at 3:56 PM"), as it had on piece 17's contract; its pass over this piece is the build's, with
Sol, so each GPT auditor still passes once.

Fable's verdict: each owed sentence has its column, key or constraint and the trial shows them answering as
written; the keys a job, a part, an attempt and a pin will use are right; "agent = one worker in one seat", the
direction of the principal's key, the two-table register and the reading of "tier floor" as a rank stand. It was
not to go to the test hands as it stood: one finding blocked (A), fifteen were to be fixed first (B), two are
older than the piece (C). Taken, all of it in the files before the second trial:

- **F1, A — the tool's mark was a yes or no inside a key, defined two ways.** It is `reach`, a checked word,
  said by effect in the plan's own words; the wall's second word is `unwalled`; the two populations of `tools`
  and the browser check's mark are said (decisions 11, 12).
- **F2 — "cannot be changed under a grant" was false for one statement.** Decision 12 now says what the database
  holds — the pair on every grant row at the end of every statement, and the consistency of declarations — and
  what the runner must hold; the combined statements are cases (T1.4, T1.14) and were tried (§3): each answered as the auditor expected.
- **F3 — a tier was demanded of a model nobody had measured.** `tier integer`, empty until `active`, given with
  gaps (decision 18); with it the one form the committed texts had no line for is gone.
- **F4 — a promotion is a new agent row**, said (decision 7); the example of two masters taken out.
- **F5 — a principal's kind can be turned**: held OPEN and asked of piece 19 with the agent's key (§7); BUILD
  §11's row for piece 26 corrected with the records (§8).
- **F6 — T3's red twin judged the rule, not the delivery.** Two twins now: a rule a standing row breaks, and a
  check added `not valid`; a second human in the earlier form; his token after the delivery (T3; tried, §3).
- **F7 — three moves T2 missed**: piece 17's "the twelve exactly", the vocabulary files of T3's root listed by
  name, and the principals' cases that stay refused (T2, T3).
- **F8 — constraints with no case** (the seat role's and the agent's slug and name), the reversed case of
  `os.fn_actor()`, T1.13 given to the proof that already holds it, a name for every refusal (T1).
- **F9 — the book's row**: a path unique in the table, no empty segment and no closing slash, the root it is
  relative to, the comment that said more than the table does.
- **F10 — one locale on rows he sees**: the convention decided and said (decision 22).
- **F11, F12, F16, F17 — what this contract decided for a later piece, given back to it**: whose tools the needs
  check reads (24), how a job says "unclear" and what it then pins (20), the check tool's mark (30), the stub
  (37).
- **F13 — the adaptation's list made whole** (§8).
- Named and not built (C): the `external` giver at piece 24 (§7); the lock the five statements hold (T3's last
  sentence). From its sections: the comments no longer say what a wall achieves; the story's types by hand
  (decision 20); a test's slugs are its own (§7).

Not taken: nothing was refused. One reading differs from the auditor's example, said: it wrote the browser check
as a tool that "can be written true or false"; decision 11 writes it `door`, by the plan's own words for what an
unwalled seat is denied — a shell and a file tool — and gives what a handler may reach to that handler's contract.

## 10. Corrected during the build (2026-12-09, the lead)

From the three test hands' reports (`evidence/T1-report.md`, `evidence/T2-report.md`, `evidence/T3-report.md`); the
cases are written to the catalogue, and these sentences of the contract are read with them:

- §5 T1, "every refusal names its constraint or index": a missing value is refused with `23502` and the server names
  the column, not a constraint — written `23502 column <table>.<column>`, piece 17's form; a tier past the column's
  range is refused with `22003` before any constraint is asked and names nothing.
- §5 T1.7, "his token his own row and a second account nobody (over HTTP)": the one door a signed-in client may call
  is `rpc/fn_is_ceo` — `os.fn_actor()` is refused to it. Over HTTP his token is answered `200 true` and a second
  account `200 false`, which there cannot be told from "a principal who is not the CEO"; what `os.fn_actor()` itself
  answers is read on the logins' own sessions and the installer's.
- §5 T1.4, the three refusals of an unwalled role given a tool whose reach is the machine: each try has a tool of its
  own. On one pair, as the second trial ran them, a first try wrongly accepted turns the other two into a doubled
  key — seen when the check was taken out of a copy of the file.
- §5 T1.6: a case shows why the probe carries its own key onto `seat_roles` — with the pair's key alone a seat role
  no row holds is taken when the agent is empty.
- §5 T1.12: the reading is bounded on both sides — the tables made by a schema file numbered after `0011` and not
  after `0013`, by the transaction of the file's ledger row — and piece 17's own case is bounded the same way
  (`('0009', '0011']`), so that a later piece's tables move neither lock; each shows, in a transaction rolled back,
  that a table made by a later file is kept out by the upper bound alone. "`os.principals` holds what it held" is
  said as piece 15 says it — its owner, its eight privileges held and granted by `os_owner`, no column grant,
  `agent_id` included; the comparison of before and after is T3's.
- §5 T1.14: the door named for a model's tier and status is stage 2's policy doors (the model door of piece 37 sets
  an assignment, not the register's row); the tool turned `door` with its grants is closed by the runner of pieces 32
  and 39 and stage 3's register, as decision 12 says.
- §5 T2: the worklist's counts were the reading hand's exactly. Beyond the contract's list: five more files of
  `foundation/tests/principals` spell a row of `os.principals`; a principals' fixture is also called on the
  identity's root of the first nine files, where the table has no `agent_id` — it now takes the five rows the
  standing chain holds, and `THE_FIVE_BEFORE_0012` is written by hand beside `THE_FIVE`; the auditor's plant puts a
  row in each of the ten tables and takes them out in the keys' reverse order. Roots that keep their earlier form,
  each "the chain as it stood at file N" or no real chain: the principals' anchor, the bench's first eight, the
  identity's first nine, the separation's and the outside's first two or three, the clock's stop at the sixth.
- §3, "no form is new": no new kind of line; `books_path_check` is the first committed line that holds a stored
  backslash, written doubled by the text's own escape, and it reads back equal.
- Every hand-written text equalled the catalogue at its first check (`SNAPSHOT_EQUAL lines=1242`, the fixture texts
  1334 and 1350): no line was taken from the database, and the trial's difference file was opened only afterwards —
  its 225 and 1 lines are the hand's. 126 test files, 3,560 cases, each run alone with the files present, green,
  before T3's four files.
- §5 T3: the root of the chain at file 11 lists its eleven schema files, four function files and three vocabulary
  files by name — the first hand-listed root that carries vocabularies; the rewritten rule is tried on each of the
  six rows that stood, not on one; the text of the chain's form at file 11 is the text the last piece committed,
  kept in the directory (`workers/expected/the-chain-at-file-11.snapshot.txt`, 1018 lines) and held by a case; the
  twins' copies are byte-equal to the second trial's. Shown beside the twins, uncommitted: the green road delivered
  a `0012` whose check is `not valid` fails at the snapshot alone, and one that leaves `0008`'s rule in place fails
  at the rule and at the snapshot.
- Not made a case: T3's last sentence — what the change over rows does not prove — is a comment of the green file.

## 11. The build's blind pass, and what was taken (2026-12-09)

One blind pass over `28b72b62` and `e65b385b` by GPT-6.2 Sol and GPT-6.2 Astra, each at xhigh, from one brief
(`blind/BUILD-AUDIT-BRIEF.txt`), with the contract's own audit, the contract's §9 and the measure closed to them
(`SOL.md`, `ASTRA.md`; set side by side, finding by finding with each citation opened, by a reading hand:
`AUDITS-SIDE-BY-SIDE.md` — six blocking findings between them, thirty others; a dozen line numbers off, the cited
text there each time). Both: every owed sentence has its column, key or constraint; no sequence of statements was
found that leaves a grant row pairing an unwalled seat role with a tool declared `machine`; the texts follow from
the files; the tests stand before the files and the locks were red for the right reason; the change over standing
rows is carried and judged. Neither would close the piece as it stood. **No schema file changed for this pass and
no key of the ten tables has to change**; what was taken is in the tests, the words and the later pieces' rows.

- **Both, A — a signed version is not fixed** (Sol A1, Astra A1): the pin's key carries the book's row and its
  type, not its number; a pinned version can be renumbered — which also moves "the highest version" — and a
  standing version's needs can be added to and removed. The contract had asked piece 19 for the path and the hash
  alone. *Decided:* piece 19's one mechanism holds a book's row whole — job type, version, path, hash — fixed once
  written; **piece 24's contract names the keeper of a signed version's needs** before its needs check reads them
  (a version and its needs are published together, and a changed list is a new version). Until then each is a
  case named OPEN.
- **Sol, A — the job's probe never tried a job with no type** (A2): under the pair's key alone a job with no type
  and a book is taken. The probe is rewritten whole — it is what piece 20 copies — with every pairing of an empty
  and a given type and book, and the check that refuses "no type, a book", which piece 20's table carries (BUILD
  §11). That a row of the menu could be given the slug `unclear` is a limit, named (§7's reading stands: the menu
  is his, a door's to keep).
- **Sol, A — the identity a later record names can be changed** (A3): a model's maker and the maker's name for
  it, and a tool's slug, under the rows of attempts, calls, grants and needs that name them. *Decided:* fixed once
  written by piece 19's mechanism, before pieces 21 and 37 store a model's or a tool's key; OPEN cases until then.
- **Astra, A — whose seat a need is** (A2; Sol B): decision 16 left it to piece 24, and stands so — taken as its
  sharper form: decided with the two-seat example before piece 30 seeds a row, the key or a table beside it
  changed while `book_tools` is empty, at no row's cost. Not decided here: the first office's parts are piece
  20's and 30's, and a key chosen now would be chosen without them. Decision 16's "over the rows piece 30 seeds"
  had the order backwards and is corrected.
- **Astra, A — the verdict was not green** (A3; Sol C): `tools:test` 965 of 967 — two cases of the opening's
  ruler, red on a cut of `.planning/STATE.md` that another job's commits moved during the run; none of this
  piece's files. The film test named beforehand passed. The second verdict runs after STATE is rewritten at the
  piece's close and judges a named revision.
- **The tests' own** (#12, #14 to #21, #26): "nobody but the owner" swept over every role that can log in and
  every privilege, by membership too; the OPEN cases reading each step; the committing case judged before it
  commits and its removal by id; his sign-in masked on every path an expectation can print; each of T3's six
  refusals with an agent of its own; the bytes of the file-11 root's function and vocabulary files pinned; the
  twin's SQLSTATE shown apart; a slug that begins with a digit accepted.
- **Words** (#1 to #4, #23 to #25, #29): a principal "that stands for nothing" said exactly (decision 10); §7's
  dot segments; what the trial's file is; the HTTP reading in §5; a slug is unique within its table — a
  department and a seat role may share one; BUILD's summary sentence on when the needs check runs. **The
  catalogue comment of `os.seat_roles` and of `os.seat_role_tools` says "is given no shell and no file tool" where
  the database holds only what the rows declare** (#1): a committed file is not edited for a comment — the next
  chain file says both comments again with "declared" (BUILD §11, piece 19).
- **Given to later contracts, each a row of BUILD §11** (#7 to #11, #30): the browser check's real reach against
  its `door` row (30, 32, 39, 40); one master chosen at a job's birth and the successor's link at a promotion
  (24, stage 2); signing and withdrawal of a version (19, 30, stage 3); the tier's measurement source and the
  rule at a tie (37); the first seeded worker's home with its dated origin (30); the `external` giver (24).
- **Not run, said** (#5, #6, #13, #24): how a no-break space reads in the POSIX classes on the company's locale;
  what a concurrent reader meets during `0012`'s five statements; a table made inside a subtransaction (no file
  makes one; held without the bench); "equal at the first check" is the test hand's report and cannot be shown
  again.

Where the two disagreed, and what the lead took: whose seat a need is (Astra A, Sol B) — B's substance, A's
timing: before any row; the verdict's red (Astra A, Sol C) — not this piece's files, and not closed until a green
run on a named revision; the path's dots (Sol: matches the contract; Astra: §7 says more) — both right, §7
corrected. Not taken: nothing was refused.

**What the fourth test hand's round showed** (`evidence/T4-report.md`; cases 106 → 114 in the nine files of
`foundation/tests/workers`, several rewritten whole): the renumbered version is then the type's highest — the one
in force — with its pin still standing, and an unpinned version can be moved to another job type; a job's probe
needs two tables to show the hazard and the check, since a table that holds the hazard's row cannot be given the
check; a part's seat role is never empty, so the part's probe has no such hazard; the separation text names who
reads and who writes everything by one rule, so the sweep over every login holds the writers exactly — 630 lines
may be held, by the owner, one superuser and three readers — and a login given membership in the owner is seen
(870); each of the six refusals over the rows that stood now reads "accepted" under a `0012` that keeps `0008`'s
rule, none at the agent's unique key; a pinned byte of the file-11 root changed is red by the file's name; the
failing twin's statement said again by the owner is refused `23514` at the rule; his bound sign-in, searched by
its digest in the output of three expectations failed on purpose, is in none. Wider than the finding, taken: a
savepoint beside a `do` block in the case that holds the files make no subtransaction; the road's own mask.
Left as it is, named: `shape/fixtures/the-owners-acts.ts`'s `committed()` still commits whatever acts were taken
for any other caller (lock `piece-17`; the workers' case no longer uses it so).
