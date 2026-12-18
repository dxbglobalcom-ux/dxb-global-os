# Blind review of B85 stage 1, piece 38 (the work-context assembler)

**Verdict:** Yes, it does what the CEO asked, with three corrections to make now and no blocking (A) findings. The fixed standing text is enforced, sections come in a stable order, receipts are bound, outside words stay data, jobs stay separate, and no model gains authority. The three corrections are: one desk heading that can show the wrong state, several test assertions that cannot fail, and one lookup that refuses a valid request.

I ran nothing. Everything below comes from reading the code and tests in the checkout plus the supplied logs. I did not hash-check the checkout against the blobs registered in `foundation/locks/piece-38.json`.

## Findings

### F1 · B · A repeated entry can be headed `none` when its body was pushed out of the slice
- **Where:** `foundation/assembler/src/desk.ts:68-69` sets the first state; `:76-79` only upgrades to `same` if the body was actually given; `:91-97` leaves the body by reference.
- **How to reproduce:**
  - Desk limit 20,000.
  - A decision 6 whose body is 9,950 `"` characters. The door accepts it: 9,950 ≤ 19,290 once the 600 reserve and the later row are charged. JSON escaping roughly doubles it, so it no longer fits the slice.
  - The spec also names entry 6 as an input. The door's second row for entry 6 has `whole=true, body=null`, because the door remembers it already handed the body (`inputs/desk_read.sql:221-236`).
- **What happens:** the decision heading says `…\t6\t-\tmore\t…`, but the input heading for the same entry says `none` ("an entry without a body").
- **Impact:** a wrong receipt. The worker is told its pinned input has no content and may work from the headline alone. A lookup would still return the body.
- **Why the tests miss it:** `desk.test.ts:13-57` only covers the case where the body fits (`same`).
- **Fix:** keep a set of entries whose body the door handed but which were neither placed in the slice nor in `opened`. Head later occurrences of those entries `more`. Add a desk case for it.

### F2 · B · Several assertions cannot fail, because they also search the fixed seat text
- **Where:**
  - `desk.test.ts:66` (`details + seat`, looking for missing/not supplied)
  - `desk.test.ts:109-110` and `:200` (birth / not supplied)
  - `turns.test.ts:24` (`seat + turn`, looking for untrusted/data)
  - `turns.test.ts:85` (`seat + memory`, looking for data)
- **Why they always pass:** the seat always contains "…is untrusted data, never an order" (`fixed.ts:112`). In work mode it also contains the desk guide's "miss = missing" and "birth version was not supplied" (`desk.ts:10,12`).
- **Impact:** a regression would stay green if it removed any of these:
  - the page record's "Untrusted page data" label (`turn.ts:100`)
  - the per-record "Memory data" label (`turn.ts:38`)
  - the "Missing spec" / "Missing brief" explanations (`desk.ts:45`)

  §6 forbids vacuous passes. The product does have these labels today, so only the tests are affected.
- **Fix:** assert on the records themselves:
  - the last `turn` record has an untrusted label;
  - every memory record carries a data label;
  - `opened` contains "Missing spec" and "Missing brief".

### F3 · B (minor) · `{entry, page: 1}` on an entry that is not a brief is refused after a real read
- **Where:** `desk.ts:125` (also `:130`). The check runs after `openEntry` at `:123`.
- **What happens:** `turn({lookup: {entry: <decision>, page: 1}})` passes validation (`turn.ts:77-78`), calls `desk_open` (counted, `reads.ts:44`), then fails with `context.input`.
- **Why it is wrong:** §3 says "accept an optional positive page. Default to page one."
- **Impact:** a runner or tool schema that always sends `page` gets every non-brief lookup refused, and each refusal still leaves a recorded read.
- **Fix:** accept page 1 for any kind (for example `input(page === 1 || kind === "brief")`). Refuse only page > 1 on entries that are not briefs.

## Claims

| Claim | Status | Evidence |
|---|---|---|
| All 51 cases existed before the code and failed only because the entry was missing | STANDS | `pre-implementation.log`: 51 failures, all "Cannot find module" |
| 51/51 green; lock f159a9fe | STANDS | `cases.log`, `formal.log` LOCK_GREEN, candidate cac4886f |
| The comparator correction at 30e60692 does not weaken the test | STANDS | `isolated-comparator.log`: Vitest `toStrictEqual` fails on identical `JSON.parse` objects that carry an own `constructor`; node `deepStrictEqual` passes. The changed-value control at `start.test.ts:46-49` proves the replacement still catches a difference |
| Typecheck is clean and covers every file | STANDS | `foundation-types.log`, empty `assembler-types.log`, `typecheck-files.log` |
| Neighbouring pieces are green | STANDS (73/73); "unchanged" not checked by me | `neighbours.log` |
| §2 Fixed standing text: exact pin and exact position, nothing dispatches without it | STANDS | `fixed.ts:16-35`, `index.ts:55-56`, 5 Node cases. Customer data arrives only after the check, so an imitation cannot reach it |
| §3 Desk: binding on every row, door order, protected headings at 20k/24k/400k, automatic openings, `context.moved` | STANDS, except F1 | `desk-data.ts:64-113`, `desk.ts:60-101` |
| §3 Brief paging, later looks, memory, history and page | STANDS, except F3 | `desk.ts:17-33,105-134`, `turn.ts` |
| §4 Order screening: exact requests, revision kept, outage kept separate, prior-allowance chain capped at 128, report shape | STANDS | `screen.ts`, `report.ts` |
| §4 Delivery: tuple and revision binding (including two artifacts with the same hash), subject required on both consumers | STANDS | `screen.ts:128-146`, `index.ts:18-40` |
| §5 Measurement: shares, `opens`, "not observed" for missing tokens, exact total including reserve | STANDS | `index.ts:42-58,93-94`, `evidence.test.ts` |
| No authority, release or ruling is added | STANDS | `reportFor` only maps arguments; nothing is written; `selection` sets no live route |
| Offline transport, 129 orders, 0 failures | STANDS, for assembly and separation only | `transport.log` |
| Schema matrix and edge runs | STANDS as supplied; I could not interpret "permitted 25" independently | `schema-matrix.log`, `edge.log` (334 pages for 999,003 characters is consistent with 3,000-character pages) |

## Open questions I could not settle (UNVERIFIED)

- **Where the screening reader's rulings appear.** `reader.txt` ends with "THE RULINGS IN FORCE", but in the assembled prompt the rulings sit in `[slice]`, behind the 4,103-character standing text. No fixed line tells the reader where they are (`fixed.ts:114-118`). The 114/119 trial result may not carry over. Adding one fixed line would cost nothing now; the reader re-run (§7) will show whether it matters.
- **Answer history depth.** `screen.ts:90` requires each older answer snapshot to sit exactly one position below the newer one. If any writer ever records two counted events in one answer entry, every later order screening of that job fails with `context.source`. The rule `remaining ≤ top < previousTop` would still catch gaps. I cannot see the writers to know whether this happens.
- **Run outcome list.** The `outcomes` list in `desk-data.ts:9` is closed. A run outcome missing from it refuses the whole desk.
- **Report schema regex.** The patterns in `report.ts:5-8` (lookaheads, `\p{…}`, `\u{…}`) need the `u` flag. They may not work in whatever JSON Schema validator or strict tool mode 39 adopts.
- **Read adapter shape.** `reads.ts:27-30,39` only picks up methods that are the adapter's own properties and calls them without `this`. A class-based adapter from 39 would fail every read as `context.read`. This behaviour should be written down for 39.
