# Piece 9b — the snapshot reads every policy of a table a chain role is tied to

B85, stage 0. The contract, written by the lead (session 6d1e5070, Fable 5.2, 2026-11-29) before the tests. It amends
piece 6a's contract (`piece-6/SPEC.md` §4.1, §4.3, §11.3 item 4) and changes nothing else of it.

## 1. What it is for

Piece 9 left one thing unheld (`piece-9/SPEC.md` §8, §10; BUILD.md §6, paragraph "9"): the snapshot reads a policy
outside `os` only when the policy names a chain role. `os_broadcast_read` — who may HEAR a "look" — is a policy
`to authenticated` on the platform's `realtime.messages`; it names no chain role, so no line of the snapshot holds
it, and a build or a hand that widened it would leave the text equal. After this piece the text holds, for every
table outside `os` that a chain role is tied to: every policy of it, whoever the policy names, and whether row
security is on at all.

## 2. Measured (the foundation's bench, a fresh instance, the real chain at `4ddd5a88`; `evidence/measure-1/`)

- The real snapshot is 165 lines and equal to `foundation/tests/snapshot/expected/real.snapshot.txt`.
- One relation outside the covered schemas is tied to a chain role: `realtime.messages` (`outside granted os_owner`,
  two `outside in-policy os_owner`) — kind `p`, row security on, not forced. `measure-1`'s first query failed on a
  cast and proved nothing; the list and the flags are `evidence/measure-2/run.out`, the query corrected and run
  again after the audit. The four policies are `measure-1/run.out`'s second query.
- It holds four policies. Two name `os_owner` and are read today (`os_broadcast_send`, `os_broadcast_send_only`).
  Two name only `authenticated` and are not read today: `os_broadcast_read` (the chain's) and
  `dxb_ceo_broadcast_read` (the old system's), each with a USING predicate and no WITH CHECK.
- So the real text gains four policy lines (two `policy`, two `policy-using`) and one row-security line: 170.
- The fixture chain ties three relations outside: `public.snap_probe` (granted to `os_reader`, one policy naming it),
  `realtime.messages`, and `snap_elsewhere.owned`, which `os_owner` owns in a schema it does not own (the test
  hand's reading of §3, right: ownership ties). The fixture text gains seven lines.
- Row security on the fixture chain, measured by the test hand on a fresh instance (`pg_class`; its report, no raw
  file kept — the facts stand in the header of `foundation/tests/snapshot/cases/the-tied-relations.ts` and are held
  by the fixture text's three `outside-rowsecurity` lines, which the code reproduced):
  `realtime.messages` (kind `p`) on, not forced; `public.snap_probe` on, not forced; `snap_elsewhere.owned` off.

## 3. The rule

**A tied relation** is a relation that stands in no covered schema and in no temporary schema, and for which one of
these holds in this database:

- `pg_shdepend` holds a row that ties a chain role to it — `classid` `pg_class`, `objid` the relation, any
  `objsubid` (a grant on one column ties the table), any `deptype`; or
- it holds a policy whose roles hold a chain role.

It is the relation an `outside` line already names, directly or through its policy. Nothing else makes a relation
tied: not a grant to PUBLIC, not a platform role's grant, not a membership.

**The lines:**

| Line | When |
|---|---|
| `policy …`, `policy-using …`, `policy-check …` — the forms of piece 6a's §4.3, unchanged | each policy on a covered relation, and **each policy on a tied relation, whoever it names** (PUBLIC is spelled as the existing lines spell it) |
| `outside-rowsecurity <regclass> rowsecurity <t\|f> force <t\|f>` | each tied relation of kind `r` or `p` — one line, whether it holds a policy or not |

The `outside …` lines are unchanged. A policy that names a chain role was read before and is read now: its relation
is tied by it.

**Why the row-security line:** a policy line says who is let through only while row security is on for the table;
with it off, every policy printed is void and the text would still be equal.

## 4. What it does not read — said before the build

- A policy on a relation no chain role is tied to (a platform table the chain never touched): piece 6c's inventory
  is what sees a build change it.
- The grants on a tied relation to roles that are not the chain's. With row security on, the policies are the upper
  bound of what any such role may see or write; inside that bound a grant decides — a role a policy admits reads
  nothing until it is granted SELECT, and does once it is (the audit's B1). So the text holds the bound, not the
  reach: a grant to a platform role on a platform table is piece 6c's inventory's to see (its `acl` lines).
- What the names in a policy's predicate resolve to (the audit's A1). A predicate is printed as the server deparses
  it; the types of the tied relation's columns, the operators they choose and the body of a function the predicate
  calls (`realtime.topic()`) are not lines of the snapshot. The same text can therefore decide differently after the
  platform retyped a column or replaced that function. PostgreSQL refuses to retype a column a policy names while
  the policy stands, so it takes the table's owner dropping and remaking the policy. A build that did it is seen by
  piece 6c's inventory (its rows of `pg_attribute` and `pg_proc`, measured: 5,649 and 3,663 rows in the inventory of
  2026-11-29); a hand between two builds is seen by neither, and that is stage 5's to weigh on the company.
- Who passes row security without a policy — the table's owner while it is not forced, a role with `BYPASSRLS`, a
  superuser: the platform's roles, the separation text's ground (piece 7) and stage 5's.

## 5. The tests — `foundation/tests/snapshot/`, before the code, by a hand that does not write it

In the existing forms (`fixtures/the-form.ts`, `fixtures/changes.ts`, `cases/the-audit-triggers-indexes-policies.ts`):

1. The two expected texts gain their lines, written from this contract by hand, never from a run of the code.
2. On the fixture chain, each as one change with its undo, exactly the said lines out and in:
   a. a policy `to PUBLIC` made on `public.snap_probe` — its `policy` and `policy-using` lines in;
   b. `os_broadcast_read`'s predicate on `realtime.messages` changed — one `policy-using` line out, one in;
   c. a policy naming only a platform role made on `realtime.messages` — its lines in;
   d. row security switched on `public.snap_probe` (and forced) — one `outside-rowsecurity` line out, one in, each;
   e. a table tied only by a grant on one column, holding a policy `to PUBLIC` — the policy's lines and the table's
      `outside-rowsecurity` line are in the text;
   f. the limit pinned: a policy `to PUBLIC` on a table no chain role is tied to changes nothing.
3. Every other directory whose expected text or count the new lines reach (`upgrade`, `outside`, `separation`,
   `liveness`, `broadcast`, `roles`) is brought to the contract by the same hand, and named in its report.

Red before the code for the right reason: the new lines are missing; nothing else differs.

## 6. Done when

The code reads by §3; every directory of `foundation/tests` is green with it; locks 5–9 are made again and the ones
that changed committed with their tests; `pnpm foundation:verify --all --rev HEAD` is green and the real upgrade
from the standing `from.txt` is green; one blind audit (GPT-6.2 Sol) has read it and its findings are weighed;
`piece-6/SPEC.md` says the new rule where it said the old one.

## 7. The blind audit (GPT-6.2 Sol, high, one pass, 2026-11-29 — `audit/SOL.md`) and the lead's weighing

Not flagged by the provider; read to its end. The rule in SQL, the row-security line on a partitioned parent, the
earlier locks (no case weakened: piece 6 445 → 453, pieces 7–9 the same) and the three expected texts stand after
its attempts.

| | Finding | Weighed |
|---|---|---|
| A1 | The same predicate text can decide differently when a tied table's column types change | Not taken as code; a limit, written into §4 with its reason. Printing column types would not close the class: the function a predicate calls is the nearer case, and the platform's objects are piece 6c's ground |
| A2 | Three wrong implementations pass the cases: a table-level grant ignored, the policy tie ignored, `force` printed only while row security is on | Taken: three cases (a table tied by a table grant alone, one tied by a policy alone, row security off with force on), each shown red against its wrong implementation by the lead and green on the code (`evidence/mutants/`: 5, 4 and 7 cases red, 68 green) |
| B1 | §4's "a grant can only narrow" says too little | Taken: §4 rewritten — the policies are the bound, a grant decides inside it |
| B2 | The form's shape refuses a quoted relation name; two case titles say something else than the cases do | Taken |
| B3 | §2 cites measurements `run.out` does not hold; piece 6's §4.1 and §9 no longer say the rule | Taken: the first query corrected and run again (`evidence/measure-2/`), §2's sources named, piece 6's two sentences brought to the rule |

