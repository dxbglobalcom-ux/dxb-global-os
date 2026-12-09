Still on the audit: plan, cut, chain contract, the contract, both SQL files and the trial record are read; what follows is the report. Nothing was written to the repository.

Short forms: `0012:n` and `0013:n` are lines of the two `.contract.sql` files, `SPEC:n` is the contract, `TRIAL` is the trial record. I had no database, so anything only a run can settle is marked UNVERIFIED with the statement to run.

# PART 1 — conditions and risks (written before the contract was opened)

It stands in full in my previous message. In short:

- **Job:** a type; a pinned book under a key that carries the type; a job with no book writable; owner and giver as principals.
- **Part:** a seat role always, a named agent sometimes, the pair refusable by a key.
- **Attempt:** a register row; no price forced.
- **Tool call:** must prove its grant without the grant row having to stay.
- **Needs check:** rows naming tools, with the comparison's subject left to piece 24.
- **Wall:** the plan's binary sentence held, nothing asserted beyond M2, piece 32 left free.
- **Register:** maker and model as rows, four statuses, one scale that serves "floor", "equal" and "never weaker".
- **Principals:** opened for `agent` over standing rows, `external` still shut, `fn_actor()` answering no agent.
- **Chain:** nothing seeded that names a vocabulary row; no fixture name taken.
- **Usual failures:** agent/seat/role collapsed so promotion rewrites history; a model column on the agent; a head on the department; a boolean that pretends to know the wall; a "current book" beside versions; a tier number that drifts; NULL-passing checks and MATCH SIMPLE; a populated-table change that only a fresh database tolerates.

# PART 2 — the audit

**First question — does it do what was asked?** Mostly yes: each owed sentence has its column, key or constraint, and the trial shows the constraints answer as written. One finding is class A (the tool's mark, F1). Fifteen are class B, fixed before the tests are written. The keys a job, a part, an attempt and a pin will use are right.

## Findings

**F1 · A — the tool's mark is a boolean in a key, defined two ways, and the stage's own check tool cannot be classified.**
- Claim (SPEC:85-91, `0012:26-27`): `needs_wall` is true for "a shell, a file tool" and false for "a door's handler in the runner's process".
- Verdict: REFUTED as a definition; the carrier's type is wrong for a key.
- Finding:
  - The two halves are different criteria: what a tool reaches, and where its handler runs.
  - BUILD §11 (AS B10) makes stage 1's one check tool "the site's real browser check". It is a door's handler that starts a browser on the machine, so it can be written true or false.
  - Written false, a `no-shell` role holds a tool that reaches the machine and the network outside any wall.
  - M2's receipt says the runtime's sandbox "covers shell commands only. Claude's file tools, MCP servers, and hooks run outside it" (`stage-1/M2/RECEIPT.md:61`). Shell and file tools are therefore walled by different layers, and piece 32 may have to tell them apart.
  - A boolean cannot gain a third value. It sits in `tools (id, needs_wall)` and in the grant's foreign key, on tables piece 30 seeds. Retyping it is a key change over rows, and `ROWS_RED` by design.
  - `no-shell` (`0012:42`) says less than the state: it also means no file tool. A word in a key is costly to rename later.
- Evidence: SPEC:89-91 against PLAN §2 C "given no shell and no file tool"; `0012:27, 55-56`; the wall is "two words" that can widen (SPEC:101) while the mark is not.
- Correction:
  1. Define the mark by effect, in the plan's words: it is a shell or a file tool, whoever serves it.
  2. Carry it as a checked word (for example `reach in ('door', 'machine')`), so a later piece widens instead of retyping.
  3. Name the wall's second word for what it is: without the wall.
  4. Say that `tools` holds two populations — door handlers and the runtime's own tools — and that the slug comment (`0012:22`) is true of the first only.
  5. Say how the browser check is marked.

**F2 · B — "cannot be changed under a grant" is false for one statement; what the database holds is the consistency of declarations.**
- Claim (SPEC:94-97, `0012:46-47`, TRIAL G8/G9): a wall or a mark cannot be changed under a grant; "the database holds §2 C's sentence".
- Verdict: the invariant STANDS; the two "cannot be changed" claims are UNVERIFIED and expected false.
- Finding:
  - The keys are NO ACTION and not deferrable, so they are checked at the end of the statement. A statement that moves both sides passes.
  - The invariant does hold at every statement end: for each grant row, wall is `walled` or the mark is false. The check on the grant row refuses the bad pair even inside a combined statement.
  - The mark itself is a mutable declaration. Flipped false (alone while ungranted, or with its grants in one statement), a shell is then grantable to a `no-shell` role.
  - The other paths to the machine lie outside the rows: the runtime's built-in tools unless the runner's allow-list is derived from these rows (pieces 32, 39); a second row for the same handler under another slug with another mark; a mis-marked handler (F1).
  - Deferral is not a path: `set constraints all deferred` changes nothing here.
- Statement to run, expected accepted:
  ```sql
  with t as (update os.tools set needs_wall = false where id = :shell returning id)
  update os.seat_role_tools g set tool_needs_wall = false from t where g.tool_id = t.id;
  ```
  And the same shape for `seat_roles.wall` with only door tools granted (expected accepted), and with a machine tool granted (expected `23514 seat_role_tools_wall_check`).
- Correction:
  1. Reword decision 12, the comment and §7: the database refuses the pair on every grant row; it does not fix the mark.
  2. Drop §7's "grants taken away, wall changed, grants given again" (SPEC:333-334) — one statement does it.
  3. Add the three cases above to T1.4, the mark's flip as a case named OPEN.
  4. Give BUILD §11 a row for piece 39: the runner refuses to start when a handler's own reach differs from its row, as the executor does with its registry.
- Cost to pieces 32 and 39: a third wall word rewrites two checks, one of which hard-codes `'walled'` (`0012:56`), and rewrites values in two populated tables in one statement.

**F3 · B — `tier smallint not null` forces a guess at entry.**
- Claim (SPEC:134-140, `0013:61, 65`): every model carries a tier.
- Verdict: the reading STANDS (section g); the NOT NULL and the type are REFUTED.
- Finding:
  - Wishes §10: a model is "added with only a name, an API key and an optional note".
  - PLAN §2 G: it "enters as `testing`", and its strength is "measured on the holding's own test set".
  - A tier demanded at the insert is a number nobody has measured.
  - `smallint` is "a form the committed texts have no line for yet" (SPEC:181-183), while `integer` already has lines and `books.version` uses it.
  - Whole numbers from 1 with no word on spacing: a model that lands between two ranks renumbers every floor said in those numbers.
- Correction: `tier integer`, empty allowed, with `check (status <> 'active' or tier is not null)` and `tier > 0`; one sentence that ranks are given with gaps.

**F4 · B — the fixed seat role makes a promotion a new agent, and the contract does not say so.**
- Claim (SPEC:58-61): the seat role "is not meant to change".
- Verdict: the reading STANDS; the consequence is unsaid, and one example contradicts his ruling.
- Finding:
  - Once a part names an agent under `agents (id, seat_role_id)`, the change is refused for ever.
  - So wishes §7's "promote" (and a transfer between seat roles) can only be a new row: new slug, new principal.
  - The actor history splits there, and "his own choice for an employee is never overwritten" does not carry across.
  - No key changes for this, so the shape holds — but stage 2 must not discover it.
  - SPEC:54 says "two masters of one office are two rows", against "every office is run by one master — one brain".
- Correction: say in decision 7 and §7 that a promotion or a change of seat is a new agent row, and that the successor link is the lifecycle door's; reword the example as a master and its deputy.

**F5 · B — a principal's kind can be turned, and the open list misses it; one BUILD row goes stale.**
- Verdict: decision 10 STANDS (section d); two gaps.
- Finding:
  - Expected accepted (UNVERIFIED): `update os.principals set kind = 'human', agent_id = null where id = :an_agents_principal`. Every actor column that named an agent then reads as a human's act.
  - T1.14 and §7 hold only the re-pointing as OPEN.
  - BUILD §11's row for piece 26 says the `external` rewrite "carries the chain's first populated-table proof". After this piece it is the second, and SPEC §8 does not amend that row.
- Correction: add the kind's turn to T1.14 and to the two columns asked of piece 19 (kind and `agent_id` fixed once written); amend BUILD §11's row for 26.

**F6 · B — T3's red twin is not the right one.**
- Claim (SPEC:295-297): a twin whose `0012` loses the `human` branch's condition shows "the proof is seen to judge the rule".
- Verdict: REFUTED as the twin of *this* proof.
- Finding: a more permissive rule never meets the standing rows at delivery. The twin only shows a post-delivery assertion is live, and T1.7 already holds that on a clean build. What the first change over rows must show is that the delivery judges the rows that stand.
- Correction:
  - The twin is a `0012` whose rewritten rule a standing row breaks (for example `agent_id is not null` in the `service` branch). Expected: `CHAIN_RED file-failed`, no ledger row for `0012`, the rows' text unchanged, the snapshot equal to the file-11 form.
  - A second twin adds the check `not valid` and must be red at the snapshot. Whether the snapshot prints validity is UNVERIFIED: `select convalidated from pg_constraint where conname = 'principals_stands_for_check'`.
  - Add to the earlier form a second human with a sign-in, since the `human` branch is rewritten for it too.
  - Add his token answering true at `rpc/fn_is_ceo` after the delivery.
- Still unproven after that: a door writing during the change, a value rewrite, the company's instance.

**F7 · B — T2 misses three moves.**
- Piece 17's locked case reads "the tables a schema file after 0009 made" and expects "the twelve exactly" (`foundation/tests/shape/cases/nobody-but-the-owner.ts:17-26`). With `0012` and `0013` it finds twenty-two. T2 does not name it or its lock.
- T3's root "as it stood at file 11" must pin its three reference files by name. Read live from `db/reference`, it breaks at piece 19's first vocabulary, since the pass refuses a file whose table does not stand.
- "The cases … that hold an agent's principal refused are turned" (SPEC:281-283) is wrong. Both cases stay refused under the new rule (`foundation/tests/principals/cases/the-tables-rules.ts:40-41`). What moves is the exact row shape at line 65, which gains `agent_id`. An accepted twin beside them is new work, not a turn.

**F8 · B — constraints with no case, and cases that prove less.**
- No case in T1 or the trial: `seat_roles_slug_check`, `seat_roles_name_check`, `agents_slug_check`, `agents_name_check`. Piece 17's build pass found the same miss.
- No case for the combined statements of F2, or for "a version's path is its own".
- T1.7's "`fn_actor()` still answers its own row" cannot go red from this piece. Decision 10's sentence needs the reverse: with an agent's principal standing, no session is answered that row — each of the four logins, the installer, his token, the second account.
- T1.13 depends on "no test has yet written", so it is fragile to order. It also repeats piece 15's exact rows text of a clean build, which already goes red on any seeded row.
- About fifteen of the trial's expectations name no constraint (R4, A3c, G10a and others), against §5's own rule.

**F9 · B — the book's row.**
- "A version's path is its own, never a path a later version overwrites" (SPEC:123-124) is held by nothing. A plain `unique (path)` holds it.
- The path check (`0013:37`) takes `a/` and `a//b` (TRIAL B5x1, B5x2): a directory, and a second spelling of one file. `^[^/[:space:]]+(/[^/[:space:]]+)*$` with the dot rule closes both.
- The comment "stays for as long as the table does" (`0013:26-27`) says what the table does not do: an unpinned version can be deleted.
- The root the path is relative to is said nowhere.

**F10 · B — one locale on rows he sees.**
- `job_types` carries `name_en` and `name_tr`; `departments.name` and `seat_roles.name` carry one.
- The core's §3 asks every CEO-visible surface in one locale at parity, and his doors make these rows, so no catalogue in the surface can translate them.
- Correction: decide the convention now — labels (department, seat role) in two columns, proper names (an agent) in one — and say it.

**F11 · B — decision 16 decides piece 24's question, and the key cannot say whose need.**
- Finding: "compares it with `seat_role_tools` of the owning seat role" (SPEC:127-128) fits the plan's singular "its seat". But the check is done by another seat, so the master must hold every tool the book names, the checker's included, and a missing tool on the checker's role is found only at the run. `book_tools (book_id, tool_id)` cannot name a seat role without a key change over piece 30's seeded rows.
- Correction: leave the comparison's subject to piece 24 in the text; state the limit in §7.

**F12 · B — "unclear".** PLAN §2 D reads "job type (the menu, with "unclear")"; SPEC:112-114 reads "'Unclear' is not a menu row". The table refuses neither form, so it can be written two ways. If piece 20 makes the type empty, the pin's composite key is skipped under MATCH SIMPLE and a typeless job may pin any book. Correction: name that in BUILD §11's row for 20, and register the reading in PLAN.

**F13 · B — §8's adaptation list is short.** It omits three things this contract decided against the plan's text: the home department without its start and decision (§2 B "both stay, with start and the decision they came from"); a tool tag carried as a data column where §2 A names "tool tags" a code-owned vocabulary; and "unclear". The plan exists once.

**F14 · C** — a mail-born job's giver is a contact, so piece 24 needs the `external` principal that BUILD §11 gives to 26. Named only.

**F15 · C** — the five `alter` statements hold an exclusive lock on `os.principals` until commit, and no lock timeout is said; with an engine running, every `fn_actor()` waits. Named only.

**F16 · B — a check tool has no mark.** Piece 40's gate asks "where its seat has a check tool", also in the arm without the book, so the mark must be on the tool or the grant. It is an added column, no key. Name its owner (30 or 40) in BUILD §11.

**F17 · B — the stub needs an owner now.** Piece 37 can write the stub as a register row, or as the real model's row with `stub` on the attempt. The second serves N.11's two routes; SPEC:144-145 leans to the first. Give the choice to 37 in BUILD §11.

## a. The keys

| Later row | Key it names | Can the database refuse a mismatch? |
|---|---|---|
| job → type | `job_types (id)` | yes |
| job → pinned book | `books (id, job_type_id)` | yes when both are set; see F12 for an empty type |
| job → owner, giver | `principals (id)` | Not "owner is of the type's owning role", and rightly: a key on `(id, owner_seat_role_id)` would freeze a menu he may change. It is the birth door's. |
| part → seat role, named agent | `seat_roles (id)`; `agents (id, seat_role_id)` | yes; an empty agent skips the pair, so the part carries its own key onto `seat_roles` (T1.6 says so) |
| run, attempt → model, agent | `models (id)`; `agents (id)` | existence only; "active" is the door's |
| tool call | `tools (id)` | Must not point at the grant row, or a grant could never be revoked. The call carries its own seat role (piece 21). |
| desk author, memory proposer | `principals (id)` | yes; "not the proposer" is a comparison |
| needs check | `book_tools` against `seat_role_tools` | by code; F11 |
| a seat's brain | `agents (id)`, `models (id)` | existence; "at or above" is the door's, since tiers move |
| cost row's department | `departments (id)`, pinned on the row | yes |

Keys that would have to change: the mark (F1); `book_tools` if needs become per seat (F11); none for promotion (F4). `principals (id, agent_id)` is absent; no promise of the plan needs it yet.

## b. The examples as rows

- **Department:** (`web-studio`, "Web Studio").
- **Seat roles:** (`web-master`, …, `walled`); (`web-checker`, …, ?); (`copywriter`, …, `no-shell`); (`halal-screener`, …, `no-shell`).
- **Tools:** (`desk_read`, false), (`part_result`, false), (`job_open`, false), (`shell`, true), (`site_browser_check`, **true or false — F1**). The file tools are one row or one per runtime tool; the contract does not say.
- **Agent and principal:** (`web-master-1`, "Web Master One", web-master, web-studio, `active`); principal (`agent`, no login, no sign-in, not CEO, that agent).
- **Menu:** (`one-page-site`, en, tr, web-master); a second type (`landing-refresh`, en, tr, web-master) is accepted.
- **Book:** (one-page-site, 1, `offices/web-studio/books/one-page-site/v1.md`, hash); need (that book, `site_browser_check`). The master's role must be granted it even though the checker runs it (F11).
- **Counterpart:** `job_open` granted to web-master. Writable; "on his behalf" is the door's.
- **Seat with no shell:** writable, but with no file tool either it can hand in an artifact only through a door tool that takes content. That is piece 26/39's to say.
- **Screening seat:** writable; its agent needs a home department, so one must be invented for it.
- **Models:** maker `anthropic` with (`claude-fable-5-2`, active, 30) and (`claude-haiku-5-5`, active, 10); maker `openai` with (`gpt-6.2`, …, 30). Writable. `active` cannot say "not connected on this instance".
- **Stub:** two ways (F17).

## c. The agent and its seat

- "Agent = one worker in one seat" is the right reading. Without personas an agent carries nothing portable beyond its seat, and the plan's "suspended seat", "seats' assignments" and "per-employee floor" all land on one row.
- Suspend, archive, reactivate, a transfer of department, parts returning to the queue, a standing owner, the model room: all carried without a key change.
- The one counterexample is promotion (F4).
- The home department as a column is a sound thinning: BUILD's piece 18 says "`agents` (home department, status)", nothing in stage 1 reads it at an instant, and the dated table is added over rows. It must be registered (F13).
- Three status words are right; a check is widened by a file.

## d. The agent's principal

- The direction is the plan's and stands.
- This is the right piece: `0008` names "the file that brings those tables", and piece 20's owner column needs it.
- Accepted by the database:
  - an agent with no principal — nobody; the door must test for it, AS B18;
  - a principal re-pointed (held OPEN);
  - a kind turned (F5);
  - an agent archived under a standing principal — wanted, it is history.
- Refused: a second principal for one agent, an agent as CEO, an agent removed under its principal.
- `fn_actor()` after the change: a service's row by login; a human's by sign-in on the platform's two logins; nobody for the installer; never an agent's row, since its login is empty and it is not `human`.
- The statement order is sound over the five rows: the column is empty, the unique key takes empties, the foreign key has nothing to check, and the new check passes for every row the old rule could admit.
- T3: F6.

## e. The tool and the wall

Covered by F1 and F2.

- **Unmeasured assertion:** the comments say file tools "run inside the wall" (`0012:3-6, 30, 44`), which M2 did not show and M2b has not measured. Word them as what a role may be given, not what the wall achieves.
- **Undated grant:** stands, on the condition in table a.

## f. The menu and the book

- The owning seat role, no office row, and versions with the highest in force all stand for stage 1.
- The two arms: writable — one job with an empty book, one pinned.
- A second version beside a pinned first: writable; F9 for the path.
- Withdrawal: only by a newer version, said in §7.
- Changed needs: a new version's rows.
- A candidate that must be a row for its trial jobs becomes "in force" at once. Stage 3 owes a state column there, added over rows, no key.
- Decides for others: F11 (24), F12 (20).

## g. The register

Maker and model stand; four statuses stand.

"Tier floor" read as a rank is right: every use in §2 G, N.11 and wishes §10 needs one scale on which a model, a floor and "equal" are said.

| Other reading | What the row would need | Served by the column? |
|---|---|---|
| a named tier from an ordered list | a key onto a small table of tiers | yes, added over the same column |
| the lowest seat class a model may serve | the same number | yes |
| a lowest effort for the model | a second column | no; added later |

"The backup pair by role" needs `seat_roles (id)`, the tier and `maker_id`. Nothing more is owed now. The correction is F3.

## h. Policy or vocabulary, and no seed

- Each of the ten is on the right side.
- The checks are not only cheaper than vocabularies; they are required. A status or a wall as a vocabulary row would forbid piece 30's schema file from seeding a seat role at all (`the-chain.md` §3).
- `tools` must be data for the same reason. Its mark is the code's truth on a data row (F2, F13).
- "Role ceilings" are not owed now.
- Seeding nothing is right. Piece 30 is the first that must seed, by its own sentence. Before it, any door that names a row by a constant — the screening part's seat role in 24 or 25, the counterpart in 29 — must bring its own seed.
- The shared org has no company, so tests' rows are never isolated by one; slugs must be the test's own.

## i. The SQL

- No check passes on an empty value: every checked column is `not null`.
- No composite key has an empty-able column.
- The anchors hold: the trial shows a line end refused at each `$`.
- No rule of `the-chain.md` §3 is broken, and no fixture name is taken — no file under `foundation/` names any of the ten.
- Defects: F1 (`0012:26-27, 42`), F2 (`0012:46-47`), F3 (`0013:61`), F9 (`0013:26-27, 37`), and the slug comment at `0012:22`.

## j. The tests

F6, F7, F8.

## k. Thin, both ways

- **To wait:** nothing must go. `archived` could wait, but it is one word.
- **Missing and additive:** the check tool's mark (F16); the seat's floor, which piece 37 brings in a chain file BUILD does not yet list.
- **Decision 20** is a sound reading, not an escape: BUILD §11 itself says "18 or 33", and an owner is named. One correction: piece 31's story package is the first TypeScript that calls doors with typed arguments, before 33. Say whether it writes its types by hand.

## l. Consistency

- PLAN §2 D "the menu, with "unclear"" against SPEC:112 "'Unclear' is not a menu row" (F12).
- PLAN §2 B "both stay, with start and the decision they came from" against SPEC:64 "The home in force is the column" (F13).
- PLAN §2 A "tool tags" as a vocabulary against SPEC:87 "It is data and not a vocabulary" (F13).
- Wishes §10 "only a name, an API key and an optional note" against `tier smallint not null` (F3).
- Wishes §7 "one master — one brain" against SPEC:54 "two masters of one office" (F4).
- BUILD §11, row for 26, "the chain's first populated-table proof" against SPEC:81 "It is the chain's first change" (F5).
- BUILD piece 18 "its wall's profile as M2 showed" against two words — said and reasoned in decision 12; stands.
- The core's §3 on locales against one `name` column (F10).

# PART 3

**What the brief needs that the contract does not meet**

- A mark that the stage's own check tool can be written under, in one way (F1).
- An honest sentence of what the database holds of the wall (F2).
- A register row that can be made from a name alone (F3).
- The consequence of the fixed seat role, said (F4).
- T3's twin that judges the rows that stand (F6).
- The three unlisted moves of T2 (F7).
- A case for every constraint (F8).
- The plan's adaptation list whole (F13).

**The three things I would change first**

1. The tool's mark and the wall's words: defined by effect, a word not a boolean, the second wall word renamed, the comments reworded (F1, F2). They sit in keys, before any hand-written text exists.
2. `models.tier`: `integer`, empty until `active` (F3).
3. The tests' list: T3's twin, piece 17's "twelve exactly" case, the pinned reference files, the four constraints, the combined statements (F6, F7, F8).
