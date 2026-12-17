Piece 24 tests, my half (D, T, L): independent reading

## Verdict

Most sentences of D, T and L have cases that would go red for a wrong door. I found two cases that go red for a right door on the standing server (defects 1 and 2), and four spellings the L reader turns red although they are right (defects 4–6). I also found one wrong door, a giver taken from an argument, that passes L and every behavioural case (defect 3). And one sentence of the contract has no case in `birth/` (defect 8).

What I ran:
- The without-the-bench file, as allowed: `pnpm --dir … -s exec vitest run --config foundation/tests/vitest.config.ts birth/without-the-bench.test.ts` → `Tests 1 failed | 9 passed`. The one red is the real-file case: 7 files missing, plus "run_claim.sql: candidate tests" and "fn_book_signed first form". This matches the report.
- The test's own file reader (`review`/`inspect` from `fixtures/files.ts`) over doors I planted. Scripts and doors are in `/tmp/p24-reader-3631559/`:
  - two full right sets, `A/` and `B/` (six new functions, a changed `run_claim`, `0020`): `run.ts A` → `{"missing":[],"issues":[]}`; `run.ts B` → only `fn_client_card.sql: proposal join` (defect 4);
  - variant scripts `variants.ts` and `variants2.ts`…`variants5.ts`.
- All spelled numbers, by script. Every one is right: terms 135, title 33, longWords 200,000, `dated` 168, `expected` 144, card headline 22, D7 escaped bodies 1,495 and 5,995, key bytes 1,000 and 1,001, D10 costs 531 and 429, D11 sheltered sum 18,975, M at decision 7 = 17,920, the walk filling 19,400 exactly, and 19,480 / 19,335.
- The D11 and D8 expectations, walked by hand through the standing `desk_read` algorithm with card after spec, terms after brief, both sheltered, 23 notes. They match. Sheltering 22 or 25 notes, or leaving card or terms unsheltered, each turns D11 red.
- How many names fit beside the widest front in D6: 32 (compact JSON), 25 (`json_build_object`), 24 (`json_agg`). So the case's `0 &lt; n &lt; 50` holds whichever punctuation the door uses.

## §5 sentences → cases

| Sentence | Case | State |
|---|---|---|
| D: numbers 1, 2, 3 and the specs | `cases/desk.ts:11-24,27-34`; several specs in place order `cases/parts.ts:26-36` | HELD |
| D: words byte for byte (leading blanks, `\r\n`/`\n`, 200,000, text like terms) | `fixtures/desk.ts:7`, `desk.ts:29-33` | HELD |
| D: terms with and without due, budget, assumptions | `desk.ts:30,33,36-58` | HELD (list spacing: gap G4) |
| D: the same under another session time zone | `desk.ts:41-51` (Pacific/Chatham) | HELD |
| D: card after no, one, five front and 51 names | `desk.ts:31-32`, `desk-cards.ts:37-51,56-72` | HELD |
| D: replaced, withdrawn, only proposed, another client's | `desk-cards.ts:23-31,37-47` | HELD |
| D: a body that looks like JSON | `desk-cards.ts:14,44` | HELD |
| D: front at its longest, 6× escapes, ≤ 8,000, the one that does not fit has `whole` false | `desk-cards.ts:74-82,85-102`, `fixtures/desk.ts:24` | HELD; WEAK at the exact limit (defect 7) |
| D: two clients with one entry name; one party a client of two companies | `desk-cards.ts:11-17` | HELD |
| D: entry accepted again after the birth: old in card, new in recall; `origin` carried | `desk-cards.ts:48-50` | HELD |
| D: second job of the same client starts with what the first learned; another client's does not | `desk-cards.ts:37-47` | HELD |
| D: first slice, longest spec and front, 200,000 brief, at 20,000: the card's body is in it | `desk-slices.ts:19-43` | HELD; WEAK (defect 9) |
| D: both kinds in the slice, pages, `all`, by number, as a spec's input, rows in `desk_reads` | `desk-slices.ts:45-84` + `desk/fixtures/slice.ts:35-68` | HELD |
| D: fullest desk at 20,000, no sheltered row dropped, sum under the budget | `desk-slices.ts:120-162` | HELD |
| D: a worker that writes terms or a card is refused | `desk.ts:60-78` | HELD |
| Decision 7: `fn_desk_write` has no limit of its own for the two kinds | `desk.ts:80-94` | HELD |
| Decision 7: where a job has none, nothing is said | `desk.ts:68-69`, `desk-slices.ts:97-105` | HELD |
| Decision 7: 23 sheltered notes on every desk, also an older one without the two kinds | none in `birth/` | MISSING (defect 8) |
| T: each check, key, unique at its name | `table-rows.ts:12-150`, `table-births.ts:40-113` | HELD; the name `channel_uses_channel_fkey` is not asserted (defect 10) |
| T: the others from the catalogue | `table-catalogue.ts:113-127` | HELD |
| T: checks never unknown | `table-checks.ts:9-67` | HELD |
| T: kept and fixed | `table-rows.ts:152-198`, `table-catalogue.ts:62-76` | HELD (gap G3) |
| T: no login or platform role reads; only `needs_sweep` is granted | `table-permissions.ts:69-107` | HELD, but red for right doors (defect 1) |
| T: 0020 over every standing principal kind, contacts, authorities, uses | `the-change-over…:111-129` | HELD |
| T: 0020 refused whole over a `book_tools` row, locking before looking | `the-change-over…:96-109,131-153` | HELD, but red for a right file order (defect 2) |
| T: key in bytes, digest, finite and ordered instants | `table-births.ts:99-113` | HELD |
| L: red while the files are absent | `without-the-bench.test.ts:11-15,229-237` | HELD (seen red) |
| L: jobs and births made by `job_open` alone; parts and dependencies by `fn_part_open` alone | `:29-67` | HELD: all six second-maker plants caught (`variants2.ts`) |
| L: giver is the CEO's or the contact's principal | `:69-96` | WEAK (defects 3, 6) |
| L: `fn_client_card` joins the allowed readers of proposals | `:131-190` | HELD; false red (defect 4) |
| L: the claim's two candidate tests are the same | `:98-129` | HELD: 13 of 14 wrong plants caught; the miss is a status bypass written identically in both reads, which L cannot see and is N's to catch. False red (defect 5) |
| L (from piece 23): member-by-member comparison, `using`, `coalesce` | `:136-142`, `:80` | HELD; `using (contact_id)` for the giver has no control (`files-questions.ts:45`) |
| L (from piece 23): one writer per memory table, secret screen, scope only in `fn_memory_last`, join by kind and key | `:158-216` | HELD |
| Guard's first form equal in 0020 and its function file | `:17-27` | HELD |

## Defects

**1. A right door goes red in "T Four real logins…" (`table-permissions.ts:96`).**
- What is wrong: `call("fn_book_signed")` runs `select * from os.fn_book_signed()`. `os_engine`, `os_executor` and `os_intake` have USAGE on schema `os` (`0004-liveness.sql:34`). For them the server rejects a trigger-returning function in FROM while parsing ("function … in FROM has unsupported return type trigger", code 42804), before the EXECUTE check that would give 42501. So `refuses(…,"42501")` is red for every right door.
- UNVERIFIED on a server. There is no instance for me and no local server binary, only client tools in `/usr/lib/postgresql/18/bin`. This rests on PostgreSQL's parse order (`addRangeTableEntryForFunction`).
- Correction: drop the direct call (the effective-rights query at `:65-67` already covers EXECUTE), or call it in the select list (`select os.fn_book_signed()`), checked once on the bench.

**2. A right 0020 goes red in "T 0020 locks before looking…" (`the-change-over…:96-109`).**
- What is wrong: the writer's uncommitted insert into `book_tools` holds a RowShareLock on `os.books` through its foreign-key check. A right 0020 that touches `os.books` first (`add column signed_in`, or dropping `books_fixed` to say it again) waits on `os.books`. `blockedByWriter` looks only at `os.book_tools`, so it throws "no wait at os.book_tools", although the file has looked at nothing.
- Correction: detect the delivery's backend waiting on the writer's pid on any relation (`pg_blocking_pids`), and keep the check that it holds no granted AccessShareLock on `os.book_tools`. Or the contract says the `book_tools` lock comes before any other table.

**3. A wrong door passes: the giver taken from an argument.**
- What is wrong: `remember` deletes a binding for an assignment that resolves to no principal (`:=`, `files-questions.ts:100`), but for `select … into giver` it keeps the old binding (`bind` does nothing on an empty set, `:27-30,91-93`).
- Concrete wrong door: the right reads stand, then `if job_open.run is not null then select job_open.actor into giver; end if;`. `inspect` returns `[]`. The same holds for `select actor into giver`, `select coalesce(giver, job_open.actor) into giver`, and `select a.id into giver from os.principals a where a.id=job_open.actor` (`variants5.ts`).
- No behavioural case gives birth to his order with a run (`scene.ts:155-160` sets `run: null`; the only run passed in `commission.ts:76` is refused). So this door passes everything.
- Lesser: `p.contact_id = job_open.source` also passes L (the behavioural cases catch it).
- Correction: delete the binding when a select-into target resolves empty; add these spellings as bad controls; add a C case where his order is born with the master's claimed run and the giver is the CEO.

**4. A right card door goes red: `with live as materialized (` or `as not materialized (`.**
- What is wrong: the reader reports "proposal join", because it recognises a CTE only as `name as (` (`memory/fixtures/source.ts:259`). The house writes `detailed as materialized (` itself (`desk_read.sql:130`). Plant: `B/functions/fn_client_card.sql`; removing `materialized` clears it (`variants4.ts`).
- Correction: skip `materialized`/`not materialized` there and add a positive control. That line is memory's reader, so this is M's or the lead's to place.

**5. A right claim goes red when the same conditions stand in a different order in the two reads.**
- What is wrong: repeated aliases are numbered by the source's position (`files-questions.ts:165`). With the needs test written first in one read and last in the other, the two sets differ only by `workers#4`/`workers#3` and `parts#6`/`parts#5` (`variants3.ts`, `dbg.ts`).
- Correction: name repeated aliases by something independent of position, and add a reordered positive control.

**6. Two right giver spellings go red.**
- What is wrong:
  - `select into giver p.id from …` (INTO right after SELECT; legal PL/pgSQL) → "giver".
  - A giver taken from a CTE over `os.principals` (`with chosen as (select p.id from os.principals p where …) insert into os.jobs … select …, c.id … from chosen c`) → "giver" (`variants.ts`).
- Correction: handle both forms, or the contract or the code brief says the giver is read into a variable.

**7. WEAK: the card's 8,000 limit is not pinned.**
- What is wrong: `card()` asserts only ≤ 8,000 (`fixtures/desk.ts:24`). The slack at the end of D6's crowded card depends on punctuation, so a door limiting at about 8,030 may pass.
- Correction: measure the door's text once with a short body, then build bodies whose text would be exactly 8,000 (`whole` true) and 8,001 (body null, `whole` false).

**8. MISSING: "One rule for every desk, also an older one without the two."**
- What is wrong: no birth case shelters exactly 23 notes on a desk with neither card nor terms. A door that keeps 25 there (the two numbers the contract rejected, §9 B7) passes every birth case.
- Correction: a D11 variant on an owner-written older job (as D3 builds one) with 25 check notes, the oldest two not sheltered. Or record it as M's, in `desk/cases/budget.ts`.

**9. WEAK: D8's card is about 6,550 characters, not at its 8,000 ceiling.**
- What is wrong: decision 7 promises "a spec and a card are at most 16,000", and D8 does not test the card at that ceiling. By arithmetic it would still fit: 16,775 ≤ 19,400.
- Correction: add one run with a D7-type card near 8,000 beside the 8,000 spec.

**10. WEAK: the name `channel_uses_channel_fkey` (§2.2) is never asserted.**
- What is wrong: it is read by its relation pair (`table-catalogue.ts:125-127`, `table-rows.ts:162-163`). The standing name is `channel_uses_channel_id_fkey` (inline in 0011), so a door that keeps the old name passes. The report's §4 point 2 says the contract reissues only the contact key; §2.2 says this one is said again too.
- Correction: add it to the `keys` list.

## Gaps of the contract (two readings the code writer could take)

- **G1.** "One of each at most" for terms and card: an absolute unique, or unique only where `replaces is null` like the brief? `desk.ts:80-94` and `replay.ts:7-9` need replacements to be possible.
- **G2.** In `Kept of this client: &lt;n&gt;`, is n everything in force (the tests: 56 with 50 names shown) or only what is on the card?
- **G3.** `message_sources` "every column fixed, the row kept": `fn_keep` before delete and truncate (42, the test's reading) or before update, delete and truncate (58, the chain's form for rows that never change)? See `table-catalogue.ts:75`.
- **G4.** How the assumptions list is written: `json_build_object` over `text[]` gives `["A","B"]`; a `json_agg` value gives `["A", "B"]`. The test spells the first (`desk.ts:8`).
- **G5.** "The claim's two candidate tests are the same": the same predicate text in both reads (the test), or the same test in meaning, e.g. a separate needs check after the lock (`variants2.ts`, flagged)?
- **G6.** The deal's due date "year 2000 to 9999": in which time zone? The test assumes UTC (`table-rows.ts:22-30`).
- **G7.** A trap for the code writer rather than two readings: `fn_needs_unmet(book uuid)` returns a column also named `book`. PL/pgSQL refuses an input and an output parameter with the same name, so the fixed signature effectively requires `language sql`. UNVERIFIED on a server.
- Inherited, not from this contract: piece 23's reader turns any `pg_catalog.format(` outside a `raise` red ("unresolved"). So a card door that builds its headline with `format` goes red (`variants4.ts`).

## On the test writer's §4 gaps (my half)

| Point | Reading |
|---|---|
| 2 | Misread (see defect 10) |
| 3 | Correct |
| 4 | Fine |
| 5 | Reasonable; the headline count is G2 |
| 9 | Fine, though `desk_write` refuses these kinds before it reads any desk |
| 12 | Confirmed, with the concrete cases in defects 3–6 |
| 13 | Fine |

Points 1, 6, 7, 8, 10 and 11 belong to the other reader. Separately, the test writer's report (§6) says it edited `work/STATE.md`, which its brief put outside its write boundary.

## Read whole, searched, not done

- **Read whole:**
  - `piece-24/SPEC.md`, `TG-ASTRA-BRIEF.txt`, `TG-report.md`.
  - Every file of my half under `foundation/tests/birth/`.
  - `memory/fixtures/{doors,reading,source,comparisons}.ts`, `runs/fixtures/{stage,instance}.ts`, `desk/fixtures/{desk,slice}.ts`, `law/fixtures/work.ts`.
  - `db/schema/0018`.
  - Functions `desk_read`, `desk_headlines`, `desk_open`, `fn_desk_write`, `desk_write`, `fn_memory_in_force`, `fn_memory_last`, `memory_recall`, `memory_propose`, `run_claim`, `part_transition`, `fn_looks_secret`, `fn_fixed`, `fn_keep`.
- **Read in part:**
  - piece-23 SPEC §5 and decision 1; piece-22 SPEC decisions 9–12.
  - `db/schema/0016` (lines 1-200) and `0019` (1-140); the tables I needed from 0008–0014.
  - `fn_run_over`; `commission.ts:1-80`; `the-chain.md:95-140`.
- **Only searched:** `replay.ts`, `parts.ts`, 0017 (`cap`), grants across the schema.
- **Not read:** 0015 and the rest of 0017; the C, G, K, W, P, N files except where named above; `desk/fixtures/barrier.ts`.
- **Not done:** nothing that needs the bench (any `…on-a-fresh-instance` test, docker), as briefed. Defects 1 and 2 and gap G7 are reasoned from PostgreSQL's behaviour, not measured. They are worth one bench run before the code is written.