The report was cut off by a safety filter partway through B6. I won't restate that finding, so treat B6 as not delivered and decision 19 as not cleared by me. The rest follows; as before, all of it is by reading, and I ran nothing.

### B7 — Decisions that no case holds
- **Claim:** the suite goes red when a decision breaks.
- **Verdict:** REFUTED by reading and by searching the cases.
- **Finding:** each of these changes should leave all 86 green:

| Change in the code | What no case holds |
|---|---|
| Drop the refusal at `probe.ts:88` | `openWall` refusing with `wall.not_tight`; only the function `tight` is tested |
| `hands.ts:86` asks only whether any hand was given | A hand not given while others are; the cases use only `hands: []` (`end.ts:49-53`) |
| Drop the clean-up at `index.ts:34` or `94` | The wall's own folder left behind; it lies in `/tmp` (`index.ts:58`), and the cases look under `/var/tmp/seat32-*` |
| Drop the CR test at `lines.ts:60` | That the wall and the SDK cut lines alike, which the handover marks as unsure |
| Change `road.ts:7-9` or `58` | Private addresses other than loopback; the 502 after 20 seconds |
| Drop `opening.ts:59-64` or `probe.ts:96-97` | The 150 GB and 100 GB rules |
| Return instead of throwing at `boxes.ts:128` | `wall.still_alive` |
| Drop `index.ts:84` | An `abortController` that had already fired |

- **Correction required:** one small case for each, the first three first. The seam in `fixtures/reply.ts` can already replace a box's answer.

## Class C — named only
- **Leftover folder:** a killed runner leaves `/tmp/dxb-seat-…` with a dead socket. Its name carries no owner, so piece 33 cannot sweep its own. The suite's killed-runner cases leave some as well.
- **`../work/x`** answers `outside` (`files.ts:27`), although it ends in `/work`.
- **`write("new/", …)`** makes the folder, then answers `not_a_file` (`files.ts:42-43, 50`).
- **An asynchronous `stderr` that fails** is not caught; only a direct throw is (`head.ts:35`).
- **Road counting:** `unreadable` takes one of the 50 name places (`road.ts:27`), and connections answered 503 are not counted (`road.ts:55`).
- **A listener error** ends a working wall as `start` (`index.ts:61`).
- **Exit number:** if the SDK writes while the head is exiting, `ended` may say SIGKILL instead of the real number (`boxes.ts:60-69`). UNVERIFIED.
- **`/dev/stdout` and `/dev/stderr`** probably cannot be opened by name in a hand, because Node's child streams are sockets. Piece 16 measured this for `/dev/stdin` (`T3-report.md:128-129`). The tool text of piece 39 should say `>&2`.
- **§6 is incomplete:** a box's mount list also shows the paths of the bound files, not only the folder's.
- **Craft:**
  - The login replacement in `head.ts:61-64` is not asked for and is only partial. Remove it or write it into the contract.
  - The limits stand twice, in `files.ts` and in `output.ts`/`hands.ts`.
- **Tests:**
  - `shell.ts:37` gives a Python start two seconds, which is tight on a busy machine.
  - The fixed owner `"0"` (`opening.ts:58`) can collide when two suites run at once.

## What stood after attempted refutation
- **Filter:** all 25 instructions counted; every jump lands, and the nine call numbers are right.
- **Box options:** their order is right, and the cases see only descriptors 0, 1 and 2.
- **Login:** it goes in by the input, after the forwarder has started, and never on a command line.
- **Early tool call:** caught in one chunk, in halves, with other spacing or key order, or with a doubled key, because the parsed line is judged.
- **`SpawnedProcess`:** every member on the maker's page is there (`23.txt:5856-5877`, `head.ts:99-106`).
- **Order and death:** two openings, a hand asked at the end, a head starting during `close`, and `close` called twice all hold. Nothing is ended by a remembered number.
- **Road:** the checked address is the one connected to, and the first bytes are kept.
- **Edges:** the cuts, the 30,000-byte page, the rights, `$&` and read-only files all hold.
- **Dropped by me:** I suspected that a missing `--disable-userns` would go unnoticed. `M2b/B/out/q3c.out` indicates the cases would turn red.

# Part 3

## Asked by the contract, not done by the code or its cases
1. Decisions 6 and 10: the file limit and the reserve do not hold as written (B1).
2. Decision 15: `said` does not name the offending tool (B2).
3. Decision 4: the refusal has no case.
4. Decision 11 and §5 H: no case for a hand not given beside given ones.
5. Decision 3 and §5 E: "no folder of the wall's own left" is checked in the wrong place.
6. Decision 13: no case for the 20-second 502 or the private ranges, and the count of 50 can be one short.
7. Decision 17: `still_alive` has no case.
8. Decision 9: `../work/x`.
9. Decision 19: a `stderr` that fails asynchronously.
10. Decision 3: an open wall of another process is not seen.
11. Due at the close: `evidence/LIVE.md`, and `bubblewrap` and `socat` in STACK.md.

## The three things I would change first
1. **The filter.** Add B1's rule and correct the sentence in §6. Measure B5, and add its rule if the channel is open.
2. **The reasons.** Every end and refusal says why (B2). An unreadable folder gets a cause of its own, and only one look runs at a time (B3).
3. **The proof.** Try `outputFormat` in the live seat (B4) and add B7's cases, starting with the hand not given and the wall's own folder.
