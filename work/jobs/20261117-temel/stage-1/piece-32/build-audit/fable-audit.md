# PART 2 — the audit

**Result: I found no confirmed road out of either box.** Seven findings should be fixed now (B). F1 becomes a blocker (A) if its first command confirms it.

**What limits this pass**
- I had only file search and read here, so nothing was run. "REFUTED" means the code as written contradicts the claim. Anything that rests on how Node, the SDK or the kernel behaves is marked UNVERIFIED, with a command.
- Reading the installed SDK was refused, so part d rests on the receipts and the contract.
- The working copy is not a git repository. I could not confirm that it equals `4f7efe87`.
- **My pass is not fully blind.** I read `ASTRA-contract.md` and `CW-report.md` before noticing that `audit-run.sh:9` withholds both from another auditor.

## Findings to fix now

### F1 — The wall and the SDK may not cut lines at the same places · B (A if confirmed)
- **Claim:** no tool call reaches a handler before a good `init` (decision 15).
- **Verdict:** UNVERIFIED end to end. The mismatch in the wall's own code is plain.
- **Finding:** `lines.ts:60` ends a line at LF or CR. `lines.ts:11` hands on whatever is not JSON, unjudged. As I remember Node's `readline`, it also cuts at U+2028 and U+2029.
  1. The head sends `{}`, U+2028, a `tools/call` request, LF.
  2. The wall sees one line that is no JSON and passes it.
  3. A `readline` reader sees two good lines, and the SDK runs the tool.
  - If the SDK cuts at LF alone, a CR used as blank space inside the JSON does the same. So one of the two roads is open with either reader.
  - If the runtime prints U+2028 raw inside strings, a model's own text could forge such a request, even after a good `init`.
- **Evidence (not run):**
  ```
  grep -o 'createInterface([^)]*)' foundation/wall/node_modules/@anthropic-ai/claude-agent-sdk/sdk.mjs
  node -e 'const r=require("readline"),{PassThrough:P}=require("stream"),s=new P();r.createInterface({input:s}).on("line",l=>console.log(JSON.stringify(l)));s.end("{}\u2028{\"a\":1}\n")'
  ```
  Then change `early` in `runtime.py:25` to send `"{}\u2028" + json.dumps(call) + "\n"`, and expect `calls` to be 0.
- **Correction:** hand on what was judged.
  - Escape U+2028 and U+2029 to their `\u` form in every line.
  - Cut at LF only, and replace a raw CR with a space.
  - Parse the trimmed text.
  - Add a case for each separator.

### F2 — An ordinary `chmod` ends the whole wall as `disk`, with no reason given · B
- **Claim:** the wall ends by `disk` for size, entries, free space or a slow look (decision 10).
- **Verdict:** REFUTED.
- **Finding:** `probe.ts:92-117`, `hands.ts:92`.
  1. An order runs `chmod -R 644 site`, a common slip that makes folders unsearchable.
  2. The look's `os.stat` raises `PermissionError`, which only `FileNotFoundError` is excused from.
  3. The look exits 1, `withinBudget` is false, and the wall ends.
  - A folder with mode 000 does the same. So does `/work` itself at 644, because the box cannot enter it.
  - The attempt is lost and `said` is empty.
- **Evidence (not run):** `await wall.shell("mkdir site; touch site/a; chmod 644 site"); console.log(await wall.ended)`
- **Correction:** failing closed is right, but the cause must be told. Let the look print one word (`bytes`, `entries`, `free`, `closed`) and put it in `said`. Whether a closed folder is first reopened for its owner is one line for the contract.

### F3 — One hand can keep another hand from ever answering · B
- **Claim:** a hand ends at its `seconds`, and every promise settles.
- **Verdict:** REFUTED by reading; the run is UNVERIFIED.
- **Finding:** `hands.ts:62` answers only on `close`, which waits for every holder of the output (`boxes.ts:86`).
  1. Hand B listens on a unix socket in `/work`. A socket file works across network spaces.
  2. Hand A, with `seconds: 2`, passes its output descriptors to B and sleeps.
  3. A is killed at 2 seconds, but B still holds them, so A's promise waits for B, up to 600 seconds.
  4. B can pass them on to a further hand, without end.
  - A's place among the four stays taken, and the seat waits with no reason shown. Ending the wall does clear it.
- **Evidence (not run):** B runs `socket.recv_fds` on `/work/s`, then `sleep 60`. A runs `socket.send_fds(s,[b"x"],[1,2])`, then `sleep 60`, with `seconds: 2`. Expect A's answer within 3 seconds.
- **Correction:** after `exit`, allow a short grace (one second), then destroy the box's streams so `close` fires.

### F4 — Running out of descriptors makes the runner fall · B
- **Claim:** nothing a box does, and no failed start, ends the process (decision 19).
- **Verdict:** UNVERIFIED. It rests on Node leaving `stdio` unset on `EMFILE`/`ENFILE`.
- **Finding:** `boxes.ts:65-69`.
  1. The box is put in `running`, then `for (… of child.stdio)` throws.
  2. On the next tick `error` calls `failed`, and `hands.ts:31` reads `box` before it has a value.
  3. That is an uncaught error, so the runner ends and every seat with it.
  - In `measure`, `kill()` fails the same way at `child.stdout.resume()` (`boxes.ts:57`).
  - The entry in `running` never leaves, so `close` would say `still_alive`.
  - A single box cannot easily cause this. A busy resident service can.
- **Evidence (not run):**
  ```
  prlimit --nofile=40:40 node -e 'const f=require("fs"),c=require("child_process");for(;;){try{f.openSync("/dev/null")}catch{break}}const p=c.spawn("/usr/bin/true",[],{stdio:Array(5).fill("pipe")});p.on("error",e=>console.log(e.code));console.log(p.stdio)'
  ```
- **Correction:** in `start`, if `child.stdio` is missing, take the error, register nothing and throw. The callers already handle a throw.

### F5 — `outputFormat` probably ends every seat that uses it · B
- **Claim:** `outputFormat` may be given (decision 14).
- **Verdict:** UNVERIFIED.
- **Finding:** the maker's page says the runtime builds a `StructuredOutput` tool from `outputFormat` (`M1/pages/23.txt:3677`). `lines.ts:23` demands that `tools` be exactly the given ones. If `init` lists that tool, the wall ends with `offers_more`. No case sends this option to the real runtime.
- **Evidence:** for the lead only, since it calls the maker's address with an invented token:
  ```
  env -i PATH=/usr/bin:/bin HOME=$(mktemp -d) CLAUDE_CODE_OAUTH_TOKEN=invented <runtime> -p x --output-format stream-json --verbose --tools "" --json-schema '{"type":"object"}' | head -3
  ```
- **Correction:** if it is listed, expect exactly that one extra name when `outputFormat` is given, and check it is permitted under `dontAsk`. Otherwise refuse the option.

### F6 — The sign-in is hidden in a message only when it is the whole string · B
- **Claim:** the token stands in no message (decision 12).
- **Verdict:** REFUTED.
- **Finding:** `head.ts:47,62` searches for the token with its quotes. `{"text":"Bearer <token>"}` passes to the SDK unchanged. The error text is cleaned fully (`head.ts:24`); the output is not. It needs the runtime to print its own token, so the risk is small, but the sentence does not hold.
- **Evidence (not run):** with a planted token, the stand-in emits `"x " + os.environ["CLAUDE_CODE_OAUTH_TOKEN"]`.
- **Correction:** replace the token's JSON-escaped form anywhere in the line when it has 16 characters or more. Keep the present rule for shorter ones.

### F7 — A failed start says nothing, and one cause has the wrong name · B
- **Claim:** honest work is not ended without a visible reason.
- **Verdict:** REFUTED.
- **Finding:**
  - `probe.ts:40` throws away the first try's error text, so `wall.not_started` never says why.
  - `head.ts:76,81` ends by `start` with an empty `said`, though the launcher's words were kept.
  - `hands.ts:103` reports a scope that still stands after 10 seconds as `disk`.
  - After a machine update, every seat could refuse and nobody would know the cause.
- **Evidence:** the lines named.
- **Correction:** pass the kept error text as `said` for `start`. Add the first try's last line to the refusal, without paths. Give the standing scope its own words in `said`.

### F8 — AF_VSOCK is not shown to be closed · B until measured
- **Claim:** a hand has no way out (decision 7).
- **Verdict:** UNVERIFIED.
- **Finding:** as I know it, this socket family was not held by network spaces before recent kernels, and newer ones may still share it by default. The filter (`filter.ts:2`) does not touch it, and no case tries it. If it is open, a hand could reach a listening service of a virtual machine or the host, or another wall's hand.
- **Evidence (not run):** first `lsmod | grep vsock`. If it is loaded, plant a listener on the host with `socket.AF_VSOCK`, port 44390, and from a hand connect to `(1, 44390)` and `(2, 44390)`.
- **Correction:** if it is reached, refuse `socket` with family 40 in the filter, and add it to the first try and the cases.

## Named only · C

| # | Where | What |
|---|---|---|
| C1 | `boxes.ts:13-18` | The scope's place is a fixed path. If it ever moves, every scope reads as gone and `close` answers too easily. The first try could check that it sees its own scope. |
| C2 | `files.ts:73-84` | A `write` killed midway leaves a half-made `.<uuid>` file in the folder. Tell piece 26. |
| C3 | `index.ts:58` | A killed runner leaves `/tmp/dxb-seat-*` with a dead socket. The name carries no owner, so piece 33 cannot sweep it safely. |
| C4 | `index.ts:93` | If `drain` throws during a refused opening, the folder stays and the code is `still_alive`. |
| C5 | `head.ts:35` | An `async` `stderr` callback that rejects is not caught and can end the runner. |
| C6 | `boxes.ts:28` | Output is a socket, so `echo x > /dev/stderr` in an order probably fails. UNVERIFIED: `wall.shell("echo x > /dev/stderr")`. |
| C7 | `filter.ts` | `/proc/keys` may still list the names of the user's keys, not their contents. UNVERIFIED: `wall.shell("cat /proc/keys")`. |
| C8 | `rooms.ts` | Kernel allowances counted per user, such as inotify instances, are shared with the owner's desktop. |
| C9 | `head.ts` | A head that closes its output but lives on is not noticed. It stands until the runner closes the wall. |

## What I tried to break and could not

All of these stand by reading only.

| Area | Why it stands |
|---|---|
| **Filter** | 25 instructions. Index 1 skips the refusal on the right architecture, 4 refuses numbers from `0x40000000`, 6 to 23 are nine pairs, 24 allows. Every jump lands correctly, and a foreign architecture is refused. |
| **Order of binds** | `/usr` comes before the empty `/usr/local`. No caller's field adds a path. |
| **Road** | It connects to the number it checked, so a name cannot change between. Counts are bounded, and unreadable names are never repeated. |
| **End** | `end()` closes hands, road and boxes in one turn. The first cause is kept, and late starts are refused. |
| **Exit number** | `bwrap` also holds the head's input, so a broken pipe comes only once the number is fixed. |
| **Answers of the file program** | Size, shape and counts are all checked before they are believed. |
| **Cuts at letters, pages, edits** | I followed the limits on each side by one and found no fault. |
| **Opening race** | The check, the making and the reserving of the folder happen without a pause between. |

## Decisions 1 to 19 against the code

| Decision | Where | Holds? |
|---|---|---|
| 1, 2 two boxes, `bwrap` in scopes | `boxes.ts:20`, `rooms.ts` | Yes |
| 3 opening | `opening.ts`, `index.ts:50-58` | Yes, except C4 |
| 4 first try | `probe.ts:9-89` | Yes; its reason is lost (F7) |
| 5 both boxes, filter | `rooms.ts:13-28`, `filter.ts` | Yes as written; F8 is open |
| 6 start, ceilings, mark | `boxes.ts:20-98`, `rooms.ts:34,39` | Yes |
| 7 the hands' room | `rooms.ts:30` | Yes; F8 is open |
| 8 `shell` | `hands.ts:18-74`, `output.ts` | `time` can fail to answer (F3) |
| 9 files | `files.ts`, `output.ts:37-75` | Yes |
| 10 how much, how full | `hands.ts:90-121`, `probe.ts:92` | A further, unnamed cause ends the wall (F2) |
| 11 `HANDS`, order of judging | `contract.ts:3`, `hands.ts:84` | Yes |
| 12 the head's room | `rooms.ts:65`, `options.ts:6-18` | "No message" does not hold (F6) |
| 13 road | `road.ts` | Yes |
| 14 options | `options.ts`, `policy.ts` | Table yes; `outputFormat` in doubt (F5) |
| 15 hears first | `lines.ts` | In doubt (F1) |
| 16 `ended` | `index.ts:39-48` | Yes; `said` is empty for `start` and `disk` (F2, F7) |
| 17 `close` | `index.ts:87`, `boxes.ts:120` | Yes, resting on C1 |
| 18 the runner's death | `--die-with-parent` and the mark | Yes when it dies. An open wall keeps Node's loop alive, so "its work run out" never happens by itself. |
| 19 no harm to the runner | throughout | F3 and F4 |

## The tests

The audited run shows 86 of 86 passed. The weak places, by reading:

- **No case at all:**
  - other line separators, or a call sent in halves;
  - a closed folder under the look;
  - descriptors passed between hands;
  - `wall.disk` and `wall.still_alive`;
  - `wall.not_tight` through `openWall` itself;
  - the road's 502 after 20 seconds;
  - the token inside a longer string.
- **Cannot go red through the wall:** `Agent` and `Task` in `cases/sdk.ts` show the SDK refusing a permission request. No line of `foundation/wall/src` decides it.
- **Shows something else:** `death` with `done` calls `process.exit(0)` (`runner.ts:68`). It does not show work running out.
- **Changes I expect no case would notice (UNVERIFIED):** removing CR from `lines.ts:60`, dropping the `100.64` rule in `road.ts:9`, or skipping `killScope`.
- **May fail by chance on a busy machine:** `retained` (a memory difference under 16 MB), and any case with hands at work if one look takes over 5 seconds.
- I found nothing that opens a real secret or socket. Real places are only checked for existence, from inside a box.

## The craft

The files are small and cut by subject, and the fixed options stand in one place. Two things would trip a successor:
- `boxes.start` calls back into code that already uses its own return value (`box`), which is the root of F4.
- `disk()` is used for "anything went wrong with measuring", which is the root of F2 and part of F7.

I found nothing large that is not needed.

# PART 3

**What the contract asks and the code does not do**
1. Give a hand's answer at its time, whatever another hand holds (F3).
2. End by `disk` only for the causes decision 10 names (F2).
3. Keep the token out of every message (F6).
4. Survive every failed start (F4, UNVERIFIED).
5. Judge everything the SDK will act on (F1, UNVERIFIED).
6. Let `outputFormat` be used (F5, UNVERIFIED).

**The three I would change first**
1. **F1:** run the two commands, then hand on only what was judged. It is the one finding that could let a tool run unseen.
2. **F3 and F4 together, in `boxes.ts`:** a grace after `exit`, and a safe path when a start fails. Both concern one function.
3. **F2 and F7 together:** every end and refusal says its cause. Otherwise the first `chmod` slip costs a whole attempt and looks like a full disk.
