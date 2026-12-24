# Contract: `dxb-skill-loop`, the measuring tool behind the skill loop

2026-12-24. The piece is the door `.claude/skills/dxb-skill-loop/` and its one tool, `loop.mjs`. This page is the tool's contract: a test author writes the tests from it alone, before any code; the code is then written until they pass. The method's prose (how the jobs are chosen, how waste is read, how the result is told) is the door's and is not repeated here.

**What the tool is for.** A loop compares a live skill (the *old side*) with a corrected copy (the *new side*) on two fixed jobs: the *seen* job, whose runs are read for waste, and the *unseen* job, whose runs are not, so that a copy tuned to one job is caught. Runs are done by sub-agents; two blind judges for each job compare the results. Replacing live skills of the holding rests on these numbers, so every step with one right answer is code.

**Ready before ours, looked at and refused for the measuring.** The repository's `skill-creator` runs an old and a new skill side by side, but its token figure is the task notification's (the last message's context plus output: 259,449 against a true 7.4 million for our first old run); it counts no actions; its comparator writes its own rubric for each comparison and discourages ties; nothing reverses the A/B order; its aggregator skips a run silently when a folder is not named `run-N`, counts characters as tokens, and flips the sign by folder name; its viewer opens a browser. It stays, unedited, the door for making a skill from scratch and for tuning a description. `library/STACK.md` lists no skill evaluator (searched 2026-12-24).

**One deviation, registered.** Board row C40 says "one change at a time". A round here bundles its fixes, because a round costs five runs and four judges; each fix is tied to waste seen in named actions, and a lost round's first suspect is the change the judges' reasons point at.

Contents: 1 calling the tool · 2 the workspace · 3 what is read from a transcript · 4 file forms · 5 commands · 6 the rules · 7 fixtures · 8 cases · 9 acceptance on the real evidence · 10 not in this piece · 11 amendment after the audit.

## 1. Calling the tool

`node loop.mjs <command> [--flag value] …`. Node 22, standard library only. A flag's value is the next argument; `--check` (§5.7) is the one flag that takes none.

**Places.** Each outside place is a flag, else an environment variable, else the real place. `<repo>` is the folder three levels above the folder that holds `loop.mjs`.

| Place | Flag | Environment | Default |
|---|---|---|---|
| folder of all loops | `--root` | `DXB_SKILL_LOOP_ROOT` | `~/.local/share/dxb/skill-loop` |
| live skills | `--skills` | `DXB_SKILLS_DIR` | `<repo>/.claude/skills` |
| Claude's projects folder | `--projects` | `DXB_PROJECTS_DIR` | `~/.claude/projects` |
| approvals ledger | `--ledger` | `DXB_LEDGER` | `<repo>/ceo/ceo-approvals.json` |
| prices | `--prices` | `DXB_SKILL_LOOP_PRICES` | `prices.json` beside `loop.mjs` |
| clock (tests only) | none | `DXB_SKILL_LOOP_NOW`, an ISO time | the machine's clock |

The three templates are always read beside `loop.mjs`: `run-brief.tpl.md`, `judge-brief.tpl.md`, `criteria.tpl.md`.

**Exit codes.** `0` done (a verdict of "lost" is done, not a failure). `1` refused, or a check failed. `2` wrong usage: no or unknown command, unknown flag, a required flag missing, two of a one-of group given, a value not of the form its command states. On `1` the first line of stderr is exactly `skill-loop: <CODE>: <detail>`, and `<detail>` holds the names stated for that code in §5 and §8. On `2` the first line starts with `skill-loop: usage:`. A command that exits 1 or 2 writes nothing to stdout and changes no file, with two exceptions: `marks` prints and writes its findings when it fails, and the filing of runs (§5.3) may already have written under `runs/`. `verdict --check` changes no file at all, whatever its exit code.

**Codes.** `E_NO_SKILL` `E_EXISTS` `E_NO_LOOP` `E_CLOSED` `E_NO_JOB` `E_NO_ROUND` `E_ROUNDS` `E_NO_VERDICT` `E_NO_CHANGE` `E_NO_LOCK` `E_LOCK_CHANGED` `E_LOCK_LATE` `E_CRITERIA` `E_JOB_CHANGED` `E_BRIEF_DIFFERS` `E_SIDE_CHANGED` `E_LEAK` `E_MARKS` `E_RUNNING` `E_LOST` `E_RUNS` `E_NO_PAIRS` `E_REPLY` `E_NO_TRANSCRIPT` `E_TRANSCRIPT` `E_PRICE_UNKNOWN` `E_PRICE_BASIS` `E_UNFINISHED` `E_MARKER` `E_UNSEEN` `E_NO_OFFER` `E_LIVE_CHANGED` `E_LEDGER` `E_SYMLINK` `E_COPY_LACKS` `E_CAP` `E_JUDGED_CHANGED` `E_VERDICT_DIFFERS`.

## 2. The workspace

One loop, one folder, outside Git: `<root>/<skill>-<YYYYMMDD>/` (the clock's date in the local time zone), called `<loop>` below; always an absolute path with symbolic links resolved.

```
loop.json                        the loop's facts
key.json                         which folder name is which side; the A/B orders; what the judges were given
lock.json                        the criteria pages' fixed state
jobs/seen/job.md  criteria.md    the fixed job's text; the measure the judges use
jobs/unseen/job.md  criteria.md
sides/<token>/…                  the old skill, and one folder for each round's copy
briefs/<token>-1.md  -2.md       the run brief of that side for the seen (1) and the unseen (2) job
runs/<agentId>.json              one record for each run and each judge
runs/<agentId>.result.md  .notes.md     of a finished run with both markers
runs/<agentId>.actions.txt       of a seen run only: what `actions` prints for it
judges/<round>/<judge>/brief.md  p<k>.md     all a judge is given: p1 p2 p3 to judges 1 and 2, p4 p5 to judges 3 and 4
rounds/<n>/marks.json  lines-not-found.md  verdict.json  verdict.md  next.md
```

A *token* matches `^[a-z][a-z0-9]{7}$` and is drawn at random, again while it contains `old` or `new`. Only `key.json` says which token is old. JSON files are UTF-8, two-space indented, with a final newline.

## 3. What is read from a transcript

A sub-agent's transcript is `<projects>/<project>/<session>/subagents/agent-<agentId>.jsonl`, one JSON object a line, with `agent-<agentId>.meta.json` beside it. The tool relies on these fields and no others; every other line or field is ignored.

- **Prompt line**: the first line with `type: "user"`. `message.content` is a string, the prompt.
- **Assistant line**: `type: "assistant"`, `timestamp`, `effort`, `perTurnEffort`, `message: { id, model, stop_reason, content: [blocks], usage }`. Blocks: `{type:"text",text}`, `{type:"thinking"}`, `{type:"tool_use",id,name,input}`. `usage`: `input_tokens`, `cache_creation_input_tokens`, `cache_read_input_tokens`, `output_tokens`, optionally `cache_creation: {ephemeral_5m_input_tokens, ephemeral_1h_input_tokens}`, `speed`, `inference_geo`, `service_tier`. **One response stands on several lines with the same `message.id` and the same usage.**
- **Synthetic line**: an assistant line whose `message.model` is `<synthetic>`. It is not a response: no tokens, no model, no effort.
- **Answer line**: `type: "user"`, `timestamp`, `message.content: [{type:"tool_result", tool_use_id, is_error?, content}]`, where `content` is a string or an array of `{type:"text",text}` and `{type:"image"}`; optionally `permissionDecision: {decision, source}` and `toolUseResult` (an object may carry `searchCount`).
- **Meta**: `parentAgentId` (absent for an agent the session itself opened) and `toolUseId` (the id of the parent's `tool_use` that opened it). A meta that is missing or is not JSON says nothing.

A line that is not JSON is ignored when it is the file's last (an agent still writing); anywhere else the tool refuses: `E_TRANSCRIPT`, naming the file and the line number. (Filing reads a transcript that is not the loop's no further than its prompt line, §5.3, and refuses for nothing in it.)

How each figure is read:

1. **Responses**: distinct `message.id` of assistant lines that are not synthetic, in order of first appearance. Usage is taken once for each.
2. **Tokens**: `input`, `read`, `output` are the sums. `write1h` is the sum of `cache_creation.ephemeral_1h_input_tokens` (0 when the object is absent); `write5m` is the sum of `cache_creation_input_tokens` minus `write1h`.
3. **Starting load**: input + cache creation + cache read tokens of the first response.
4. **Actions**: distinct `tool_use.id`.
5. **Refusals**: answer lines with `permissionDecision.decision === "reject"` and `permissionDecision.source === "hook"`. **Errors**: tool results with `is_error: true` on any other answer line.
6. **Searches**: the sum of `toolUseResult.searchCount`.
7. **Start, end, minutes**: the smallest and largest `timestamp` over all lines that have one; minutes is their distance, rounded to 2 decimals. Without any timestamp all three are `null`.
8. **Models, efforts**: distinct `message.model`, and distinct non-null values of `effort` and `perTurnEffort` together, over assistant lines that are not synthetic, in order of first appearance.
9. **Finished**: the last assistant line is not synthetic and its `stop_reason` is `end_turn`.
10. **Final message**: every text block of all assistant lines that carry the `message.id` of the last assistant line, in file order, joined with one newline.
11. **Markers**: a marker counts when it stands alone on its line, trailing spaces ignored. A run's final message needs `=== RESULT ===` and, after it, `=== RUN NOTES ===`, each exactly once, with something other than white space between them. The *result* is the text between the two, the *notes* the text after the second, both trimmed at the ends. Text before the first marker is dropped. A judge's final message needs `=== REPLY ===` exactly once; the *reply* is the text after it, trimmed, with one surrounding code fence (```` ```json ```` or ```` ``` ````) removed.
12. **Children**: the agents whose meta has `parentAgentId` equal to this agent's id, in whatever `<projects>/*/*/subagents/` folder they stand (and in the transcript's own folder, when `--transcript` names one outside `<projects>`), in order of start; theirs in turn, to any depth.

**One id, several files.** A session that is continued elsewhere takes its agents' transcripts along as copies, so one agent id may stand in several session folders. It is one agent, read once: from the file with the most bytes, and of equal ones from the first in the order of their paths. Its `parentAgentId` and `toolUseId` are those of the meta beside that file; when that one says nothing, those of the first copy, in the order of their paths, whose meta does. This holds for a run, a judge and a child alike, so the total of a run does not depend on which copy of it was chosen. Only `--session` (the copy in that session) and `--transcript` (that very file) choose otherwise, and only for the agent asked for, never for its children.

**Dollars.** Every response is priced with its own model's row of the prices file: `(input × p.input + write5m × p.write5m + write1h × p.write1h + read × p.read + output × p.output) / 1,000,000`. A row may have a second set of prices, `over`: it is used, for that response alone, when input + cache creation + cache read tokens are more than `over.promptTokens`. To the sum come `searches × webSearchPer1000 / 1000`. A model without a row stops the tool: `E_PRICE_UNKNOWN`, naming the model. A usage field named in the prices file's `basis` that is present, not null and different from the value there stops it too: `E_PRICE_BASIS`, naming field and value. No price is ever guessed.

An agent's sum is made exactly, in micro-dollars (0.000001 dollar): a token count times a price per million is a number of micro-dollars, a price being the decimal number written in the prices file, not its binary neighbour. It is rounded once, to a whole micro-dollar, a half up; children are added before that rounding.

**Cold dollars.** A run that starts after a sibling reads a prefix the sibling cached and looks cheaper than it is. For each response, `foreign = max(0, read − (cache creation + read of the run's previous response))`, the previous being 0 at the first response. Cold dollars = dollars + Σ `foreign × (p.write5m − p.read) / 1,000,000`, with the price set that response uses. A child is a run of its own here.

**Totals** of an agent are its own figure plus its children's totals: actions, refusals, dollars, cold dollars. Dollar figures are written rounded to 6 decimals.

## 4. File forms

### 4.1 `prices.json`

```json
{
  "source": "<url>", "read": "<YYYY-MM-DD>", "unit": "USD per million tokens",
  "basis": { "speed": "standard", "inference_geo": "global", "service_tier": "standard" },
  "webSearchPer1000": 10,
  "models": {
    "<model id>": { "input": 0, "write5m": 0, "write1h": 0, "read": 0, "output": 0,
                    "over": { "promptTokens": 0, "input": 0, "write5m": 0, "write1h": 0, "read": 0, "output": 0 } }
  }
}
```

`over` is optional. A key that begins with `_` is a note and is ignored.

### 4.2 The criteria page

Free Markdown. Each criterion opens with a heading of exactly this form; the text up to the next heading is its meaning:

```
## <id> · weight <n>
```

`<id>` matches `^[a-z][a-z0-9-]*$`; `<n>` is a number above 0, with an optional decimal point. Refused with `E_CRITERIA`, naming the page and the cause: no criterion · an id twice · a line that begins with `## ` and contains the word `weight` but is not of the form above · `{{` left anywhere on the page.

### 4.3 `loop.json`

```json
{ "skill": "demo", "live": "<absolute path of the live skill folder>", "commit": "<sha> or null",
  "createdAt": "<ISO>", "runner": { "model": "<id>", "effort": "<level>" },
  "round": 0, "cap": null, "closed": null }
```

`closed` becomes `{ "at": "<ISO>", "why": "<text>" }`, and after an install `{ "at", "why": "installed", "ledgerId" }`. An effort of `none` means the runner's lines carry no effort at all. `cap` is the number given to `init --cap`, in dollars, or `null`.

### 4.4 `key.json`

```json
{ "sides": { "<token>": { "side": "old", "round": 0, "sealedAt": "<ISO>",
                          "files": { "SKILL.md": { "sha256": "<hex>", "x": false } } },
             "<token>": { "side": "new", "round": 1, "sealedAt": null, "files": null } },
  "jobs": { "seen": "<sha256 of job.md>", "unseen": "<sha256>" },
  "pairs": { "1": { "p1": { "job": "seen", "old": "<agentId>", "new": "<agentId>",
                            "oldResult": "<sha256>", "newResult": "<sha256>",
                            "judge1A": "old", "judge2A": "new" },
                    "p4": { "job": "unseen", "…": "the same form", "judge3A": "new", "judge4A": "old" } } },
  "judges": { "1": { "1": { "brief.md": "<sha256>", "p1.md": "<sha256>", "p2.md": "<sha256>", "p3.md": "<sha256>" },
                     "3": { "brief.md": "<sha256>", "p4.md": "<sha256>", "p5.md": "<sha256>" } } } }
```

`files` lists every file by its path relative to the folder; `x` is the owner's executable bit. Folders named `__pycache__` and files ending in `.pyc` are never copied, listed or compared, anywhere in the tool. `jobs` is `null` until the first `brief`; `pairs` and `judges` are `{}` until the first `pairs`.

No symbolic link is ever followed. A link inside a folder is an entry of its own, whatever its name and wherever it points, and is never in `files`. Wherever a folder is compared with its `files`, a path of `files` at which something other than a regular file stands (a link, a folder) is *changed*, and a link at any other path is *added*, also when what it points to is the same content with the same bit.

`oldResult` and `newResult` are the sha256 of the two results' texts (§3.11, UTF-8, without a closing newline) as they were packed. `judges` holds, by round and judge, the sha256 of each file that judge was given.

### 4.5 `lock.json`

```json
{ "at": "<ISO>", "files": { "jobs/seen/criteria.md": "<sha256>", "jobs/unseen/criteria.md": "<sha256>" } }
```

### 4.6 The record (`runs/<agentId>.json`, and the stdout of `measure --agent`)

```json
{ "agentId": "", "transcript": "<absolute path>",
  "kind": "run", "job": "seen", "side": "old", "round": 0, "judge": null,
  "models": [], "efforts": [], "start": "<ISO>", "end": "<ISO>", "minutes": 0,
  "responses": 0, "tokens": { "input": 0, "write5m": 0, "write1h": 0, "read": 0, "output": 0 },
  "startingLoad": 0, "actions": 0, "refusals": 0, "errors": 0, "searches": 0,
  "finished": true, "markers": true, "dollars": 0, "coldDollars": 0,
  "children": [ "<records of the same form>" ],
  "total": { "actions": 0, "refusals": 0, "dollars": 0, "coldDollars": 0 },
  "touchedLive": 0, "valid": true, "why": [] }
```

`kind` is `run`, `judge` or `null`. Outside a loop, and in every child, `kind`, `job`, `side`, `round`, `judge`, `touchedLive` and `valid` are `null` and `why` is `[]`. For a judge `job` and `side` are `null`, `round` and `judge` (1 to 4) are set, and `markers` means `=== REPLY ===`. For an agent outside a loop `markers` means the run's two markers. A finished flag of `false` makes `markers` false.

### 4.7 The judge's reply

```json
{ "pairs": [ { "pair": "p1",
               "scores": { "A": { "<criterion id>": 8 }, "B": { "<criterion id>": 7.5 } },
               "winner": "A",
               "wrong": [ { "in": "B", "quote": "<words of that result>", "why": "<what is wrong>" } ],
               "reasons": "<what separates the two>" } ],
  "closing": "<the weakness that recurs across the pairs>" }
```

Valid when: `pairs` holds one item for each packet that judge was given (p1, p2, p3 for judges 1 and 2; p4, p5 for judges 3 and 4), each pair exactly once and no other; `scores.A` and `scores.B` are objects whose keys are the criterion ids of that pair's job, each there and nothing else, every value a number from 0 to 10 inclusive; `winner` is `A`, `B` or `tie`; `wrong` is an array (it may be empty) whose items have `in` `A` or `B`, a non-empty `quote` and a string `why`; `reasons` is a non-empty string; `closing` is a string.

Pair names and criterion ids are compared one by one and character by character: letter case counts, white space at the ends counts, and one key that holds two ids (`"plain,true"`) is a key that is no id. The order of the pairs and of the keys is free. (A key written twice in one JSON object is one key with its last value, as JSON is read everywhere; that is not refused.)

### 4.8 `verdict.json`

```json
{ "skill": "demo", "round": 1, "at": "<ISO>",
  "outcome": "offer", "title": "same quality, cheaper", "gain": "certain", "lostBy": null,
  "offer": "<16 hex characters>",
  "jobs": {
    "seen": {
      "holds": true, "pairsOld": 0, "pairsNew": 0, "ties": 3, "meanOld": 8, "meanNew": 8,
      "criteria": { "<id>": { "old": 8, "new": 8 } },
      "pairs": { "p1": { "judge1": "tie", "judge2": "tie", "to": "tie" } },
      "old": { "runs": ["<agentId>"], "dollars": [10, 10, 10], "median": 10,
               "coldDollars": [10, 10, 10], "coldMedian": 10,
               "actions": 1, "minutes": 5, "refusals": 0, "startingLoad": 0 },
      "new": { "…": "the same form" } },
    "unseen": { "…": "the same form, its pairs p4 and p5 with judge3 and judge4" } },
  "invalid": { "old": [ { "agentId": "", "why": ["unfinished"] } ], "new": [] },
  "warnings": [],
  "loopCost": { "runs": 10, "judges": 4, "dollars": 0 },
  "rules": { "seenRuns": 3, "unseenRuns": 2, "unfinishedLoses": 2, "runningMinutes": 10, "maxRounds": 4,
             "meanDrop": 0.25, "betterBy": 0.25,
             "seenFall": 0.10, "unseenRise": 1.05, "sameCostRise": 1.05, "rawRiseWarns": 1.05 } }
```

`outcome`: `offer`, `no gain` or `lost`. `title`, for an offer: `better and cheaper`, `same quality, cheaper` or `better, same cost`; else `null`. `gain`: `certain`, `probable` or `none`; it is `none` in an offer titled `better, same cost`. `lostBy`, for a lost round: `quality` or `unfinished runs`; else `null`. `offer` is the offer's id (§4.9), and `null` for any other outcome. In a round lost by unfinished runs `gain` is `none`, `jobs` is `null` and `warnings` is `[]`: no pair, score or median is computed; every other field is filled as always. In `pairs` a side is named `old`, `new` or `tie`. Of a side: `dollars` and `coldDollars` list each run's total dollars and total cold dollars in order of start, `median` and `coldMedian` are their medians; `actions` and `refusals` are the medians of the totals, `minutes` and `startingLoad` of the run's own figures. `invalid` lists the old side's invalid runs and those of this round's copy, each in order of start. In `rules`, `seenFall` and `unseenRise` are the limits of a gain and `sameCostRise` that of `better, same cost`, all three on cold dollars; `rawRiseWarns` is the rise of a job's raw dollars above which an offer carries a warning (§5.7); `unfinishedLoses` is the number of unfinished runs that loses a round, `runningMinutes` how long a transcript must have been silent before its agent counts as stopped. No text of a judge stands in this file.

### 4.9 The offer's id

The first 16 characters of the sha256, in lower-case hex, of this text (UTF-8; fields separated by one tab, every line closed by one newline, the lines in this order):

```
offer	1
skill	<skill>
loop	<the name of the loop's folder, the last part of its path>
round	<n>
old	<path>	<sha256>	<x or ->
copy	<path>	<sha256>	<x or ->
job	<seen|unseen>	<sha256 of job.md>
criteria	<seen|unseen>	<sha256 of criteria.md>
judged	<judge>/<file>	<sha256>
run	<pair>	<old|new>	<agentId>	<sha256 of its result>	<total dollars>	<total cold dollars>
reply	<judge>	<agentId>	<sha256 of its reply>
outcome	<outcome>	<title>
```

`old` and `copy` stand once for each file in the `files` of the old side and of the round's copy, sorted by path (by UTF-16 code units, JavaScript's own `sort()`), `x` when the executable bit is set, else `-`. `job` and `criteria` stand twice, seen first. `judged` stands once for each file under the round in the key's `judges`, by judge, then by file name. `run` stands ten times, from p1 to p5, old before new, its sha256 from the key, its dollars with 6 decimals. `reply` stands four times, by judge: the reply the verdict used, its text as §3.11 takes it.

So the id changes when one of these does, and not when `verdict` is run again, nor when a run or a judge is added that decides nothing. The figures of the paired runs are in it because the yes it will be bound to is given on them.

## 5. Commands

### 5.1 `init --skill <name> --model <id> --effort <level> [--loop <dir>] [--cap <dollars>]`

Opens a loop. Copies `<skills>/<name>/` to `sides/<token>/` with executable bits, seals it as the old side (round 0), records the commit (`git -C <live folder> rev-parse HEAD`; `null` when that fails), makes `jobs/seen/` and `jobs/unseen/` and puts a copy of `criteria.tpl.md` as `criteria.md` into each. `--loop` names another workspace folder than the default. `--cap` is the cost of the loop at which no further run is started (§5.2); judges still are: digits, optionally a point and one or two decimals, above 0; anything else is wrong usage. No command changes it later: a loop at its cap has the runs it has judged, and is then closed.

Refuses, in this order: `E_NO_SKILL` (no `SKILL.md` there), `E_SYMLINK` (the live folder is a symbolic link or holds one, at any depth and of any name; names each path), `E_EXISTS` (the workspace folder exists: a snapshot is never overwritten), `E_PRICE_UNKNOWN` (the runner's model has no price).

Stdout: `LOOP <loop>`, `OLD <loop>/sides/<token>`, `FILES <n>`, `COMMIT <sha>` or `COMMIT none`, `CAP $<2 decimals>` or `CAP none`, one a line.

All commands below that take `--loop` refuse with `E_NO_LOOP` when the folder has no `loop.json`; `round`, `brief`, `lock`, `pairs`, `verdict`, `marks`, `install` and `close` refuse with `E_CLOSED`, before any other check, when the loop is closed.

### 5.2 `brief --loop <dir>`

Writes the run briefs that are due and prints how to start the runs and the judges. It first files the runs that stand (§5.3).

- The first call refuses with `E_NO_JOB`, naming the file, when either `job.md` is missing or empty, and then with `E_LEAK`, naming the page and the words found, when one contains a token or `<loop>`: later it could not be corrected any more. It records the sha256 of both in `key.json`; from then on `brief`, `pairs` and `verdict` refuse with `E_JOB_CHANGED`, naming the file, when one differs.
- **The measure stands before any run.** At every call, after the jobs and before anything is written or printed, it refuses, in this order: `E_NO_LOCK` (no `lock.json`), `E_LOCK_CHANGED` (a criteria page differs from its lock; names the page), `E_JUDGED_CHANGED` (a fixed old run no longer counts, §5.7), `E_CAP` (the loop has a cap, its own cost, §6 rule 13, has reached it, `≥`, and at least one run is still due, so that a run's prompt would be printed; names cost and cap, each as `$<2 decimals>`). With no run due the cap refuses nothing, and judges that are due are listed as always: runs that are paid for do not stay unjudged. A first call refused here records nothing in the key.
- **The old side's briefs** (both jobs) are written at the first call, from `run-brief.tpl.md` with `{{JOB}}` replaced by the job's text (trimmed at the ends) and `{{SKILL}}`, wherever it stands in the template, by `<loop>/sides/<old token>`. Both texts go in letter for letter.
- **From round 1 on**, for the round's copy: at the first call of the round the copy is checked and sealed (its `files` and `sealedAt` go into the key). Refusals, in this order: `E_SYMLINK` (the copy holds a symbolic link; names each), `E_NO_CHANGE` (the copy's files equal those of the side it was made from), `E_COPY_LACKS` (a path in the old side's `files` is no file of the copy; names each: an install deletes nothing, so the live skill would keep a file that the measured copy did not have), `E_LEAK` (a file of the copy contains a token or `<loop>`: installed, it would point at a folder that goes away; names the file), `E_MARKS` (§5.9 fails). Then its two briefs are written as the old side's with every occurrence of the old token replaced by the copy's token.
- At every call from round 1 on: a sealed folder that no longer equals its `files` is refused with `E_SIDE_CHANGED`, naming the token and each file changed, added or removed; a brief of the copy that differs from the old side's in anything but the token is refused with `E_BRIEF_DIFFERS`, naming the file. A brief that exists is never rewritten.

Stdout, fields separated by one tab, only for runs still due (`<due>` = runs needed minus valid runs filed, when above 0; on the new side only runs of the current round's copy count; that unfinished runs may already have lost the round, §6 rule 2, is for `pairs` and `verdict` to say, not for `brief`):

```
PROMPT	<seen|unseen>	<old|new>	<due>	<prompt>
```

Once the current round's pairs are drawn (§5.6), a line follows for each judge, 1 to 4, that has no valid reply yet, the same line `pairs` printed for it:

```
PROMPT	judge	<1|2|3|4>	1	<prompt>
```

`<prompt>` is exactly `Read the brief at <loop>/briefs/<token>-<1|2>.md with the Read tool and do exactly what it says, from its first line to its last.` In round 0 only `seen old` is listed. From round 1 on, in this order: `seen old`, `seen new`, `unseen old`, `unseen new` (so the unseen job is first run when the copy is already fixed). When neither a run nor a judge is due: `DUE none`, in place of the `PROMPT` lines. From round 1 on two further lines follow, first seen, then unseen, `SAME	<job>	<k>`: the briefs of the two sides are identical but for the folder name, which stands `<k>` times in each. Last, from round 1 on, for each job with at least the needed number of valid old runs, `LIMIT	<job>	<minutes>`: twice the median minutes of those old runs, 2 decimals; a new-side run still going after it is stopped by the session.

### 5.3 `measure`

One of three forms:

- `measure --agent <id> [--session <id>]`: finds `agent-<id>.jsonl` in any session of any project, or in the named session; of several copies the one §3 names ("One id, several files"). `E_NO_TRANSCRIPT`, naming the id, when none is found. `actions` and `result` find their agent by the same rule.
- `measure --transcript <path>`.

Both print the record (§4.6) and write nothing. `kind`, `job`, `side`, `round`, `judge`, `touchedLive`, `valid` and `why` are left as outside a loop.

- `measure --loop <dir>` **files** the loop's runs and judges. It looks through every `<projects>/*/*/subagents/agent-*.jsonl`; an agent belongs to the loop when its prompt line begins with the exact prompt of one of the loop's briefs (§5.2) or judges' briefs (§5.6), and when the session itself started it: an agent whose meta has a `parentAgentId` is never a run or a judge of its own, whatever its prompt, even a brief's prompt word for word (a runner that hands its whole prompt to a helper). It counts once, in the tree of the agent that started it; when that one is not of the loop, not at all. Job, side, round and judge follow from the brief it was given, never from what a person says.

  Whether a transcript belongs is decided from its prompt line and its meta alone. The file is read in pieces, only as far as its first line with `type: "user"`; lines before that one that are not JSON are skipped, and a file without such a line does not belong. A transcript that does not belong is not read or parsed further, so nothing in it can stop the filing. (On 2026-12-24 the real folder held 776 transcripts, 9.5 GB together and the largest 283 MB, each with its prompt on line 1.)

  For an agent that belongs it writes the record, the result and the notes, and for a seen run the action list, under `runs/`; an existing record is written anew from the transcript. An agent id that stands in more than one session is filed once (§3, "One id, several files"). Stdout, one line for each agent in order of start, tab-separated: `<agentId>	<seen old|seen new|unseen old|unseen new|judge 1|judge 2|judge 3|judge 4>	round <n>	<valid|invalid: why,why>	$<total dollars, 2 decimals>	<total actions> actions	<minutes, 2 decimals> min`.

**A run is valid** when it finished, has both markers, its `models` are exactly the loop's runner model, its `efforts` exactly the runner's effort, its result contains no token and not `<loop>`, it did not use the live skill in place of its own side's, and it opened its own side's skill. The reasons in `why`, every one that applies, in this order: `unfinished`, `markers`, `model`, `effort`, `leak`, `live`, `unopened`. (An unfinished run is not also given `markers` or `unopened`; a run without a result, unfinished or without its markers, is not given `leak`.) **A judge is valid** when it finished, has its marker, its reply is JSON of the form §4.7, and it did not look at anything of the loop outside its own folder. Reasons, in this order, the first that applies: `unfinished`, `markers`, `json`, `form`; and `looked`, beside any of them. An invalid run or judge is run again with the same prompt; its record stays and its cost counts.

**`live`**: the run measured the wrong skill. It is given when one of the run's calls, or of its children's at any depth,

- loads the loop's skill through the Skill tool (tool `Skill`, `input.skill` equal to the skill's name), whichever side the run is of; or
- names the path `<live folder>/<relative path>` (`<live folder>` is `live` in `loop.json`) of a file in the old side's `files` whose sha256 in the run's own side is another. So only a new-side run can be invalid by a path: it ran or read the old file in place of the copy's. A file only the copy has is not a live file, and a different executable bit alone is no different content.

A call *names a path* of the live folder when a string in its input, at any depth, contains it in one of two forms: the absolute one, `<live folder>/<relative path>`, or, when the live folder lies under `<repo>` (§1), the same path relative to `<repo>`, `.claude/skills/<name>/<relative path>`. Before the comparison every backslash that stands directly before a space is taken out of the string (a path escaped for the shell). What stands before the path does not matter, so `./.claude/skills/…` and the same path inside a worktree count. The character after it must not be a letter, a digit, `_`, `-`, or a `.` that is itself followed by a letter or digit. So `…/tool.sh.bak` does not name `…/tool.sh`, and a sentence that ends in `…/tool.sh.` does.

**`unopened`**: the run did not work by the skill it is counted for. It is given when no call of the run, or of its children at any depth, names the path `<loop>/sides/<the run's own token>/SKILL.md`, in the sense of the paragraph above (backslash, and the character after it).

**`looked`**: the judge named something of the loop that is not its own. Every string in the inputs of its calls, its children's included, at any depth, is read in these steps. An *end* is white space, one of `; | & < > ( ) ,`, a backtick, or the end of the string; a *segment* is one or more characters that are neither `/` nor an end.

1. Every backslash and every quotation mark (`"` and `'`) is taken out.
2. As long as anything changes: `//` becomes `/`; `/.` before `/` or an end is taken out; `/<segment>/..` before `/` or an end is taken out, when the segment is not `..` itself.
3. The judge has looked when `<loop>` stands in the string less often after step 2 than after step 1 (a path climbed out of it); or when, for any `<loop>` in what step 2 left, the characters from there to the next end are not `/judges/<round>/<judge>`, alone or followed by `/` and more, or hold `{`, `$` or `/.` (what can become another path in a shell); or when what step 2 left holds `<loop>` and, anywhere, two dots with no letter, digit, `.`, `_` or `-` directly before or after them (a path that climbs from somewhere else, `cd <own folder> && cat ../3/p4.md`).

So the judge's own folder, its files and a pattern in it (`<own folder>/*`) are free, however they are written.

`touchedLive` is the number of calls, children's included, that load the skill through the Skill tool or name the live folder's path in either form, alone or as the beginning of a longer one (`<live folder>/…`); a call counts once. The calls that make a run invalid count in it; any other is reported and does not make a run invalid.

**`E_RUNNING`**: a run that is still working is not a run that failed. `pairs`, `verdict` and, from round 1 on, `round` refuse with it, naming the agent ids, when a run of the current round's copy or a judge of the current round *may still be going*: it, or a child of it at any depth, is unfinished, and the latest timestamp in the transcript of that unfinished agent, or of one below it (an agent that waits for a helper writes nothing itself), is less than 10 minutes before the clock, counted in milliseconds (a timestamp later than the clock counts as such: the run may still be going). So a finished run or judge whose helper still works is waited for too: its cost is not whole yet. The ids named are those of the runs and judges, never a child's. An old-side run is of round 0 and is not looked at here.

`brief`, `lock`, `round`, `pairs` and `verdict` file first, by themselves, so no run that was started can be left out by not measuring it.

### 5.4 `actions (--agent <id> [--session <id>] | --transcript <path>) [--whole <no>]`

The list a reader finds waste in. One line for each call, tab-separated, in order: `<no>	<offset>	<tool>	<answer>	<flag>	<call>`.

- `<no>`: 1, 2, 3 …; the calls of a child opened by call 3 are 3.1, 3.2 …, standing directly under it; a child of call 3.2 is 3.2.1. A child whose `toolUseId` matches no call of its parent is listed at the end under `?`: ?.1, ?.2 ….
- `<offset>`: whole seconds, rounded down, from the start of the agent asked for, as `t+12s`.
- `<answer>`: `<n> ch`, the characters of the answer's text; `<n> ch + <k> img` when it holds images; `-` when there is no answer.
- `<flag>`: `HOOK` for a refusal, `ERROR` for an error, else `-`.
- `<call>`: for Bash the command; for Read, Write and Edit `file_path`, followed by ` [<offset>+<limit>]` when either is given (a missing one is left empty); for Agent `<subagent_type>: <description>`; for any other tool its input as compact JSON. Newlines become ` ⏎ `, tabs a space. Longer than 160 characters: the first 160 and `…`.

Then an empty line and the totals, children included: `TOTAL	<tool>	<calls>	<n> ch	<k> img` by falling characters, equal ones by name; then `ACTIONS	<own>	<with children>` and `REFUSALS	<own>	<with children>`.

`--whole <no>` prints that call alone: its input as JSON indented by two spaces, a line `---`, and the answer's text whole.

Refuses with `E_UNSEEN`, before anything else is said of the agent, when it, or an agent above it by `parentAgentId` up to the topmost, was given a brief of the unseen job of a workspace whose `loop.json` is not closed: a run brief ending in `-2.md`, or the `brief.md` of judge 3 or 4, whose packets hold that job's results. What is seen there would be tuned for.

### 5.5 `result (--agent <id> [--session <id>] | --transcript <path>) [--part result|notes|reply]`

Prints that part of the final message, whole, followed by one newline; `result` is the default. Refuses, in this order: `E_UNSEEN`, exactly as `actions` does (§5.4) and whatever the part; `E_UNFINISHED`; `E_MARKER`, naming the first marker that is missing, stands twice, is out of order or has nothing after it (of the two in reverse order: `=== RUN NOTES ===`, the first met out of place).

### 5.6 `round --loop <dir>`, `lock --loop <dir>`, `pairs --loop <dir>`

**`round`** opens the next round: copies the folder of the round before (the old side for round 1) to a new token, unsealed, makes `rounds/<n>/`, and raises `loop.json`'s `round`. From round 0 it refuses with `E_RUNS` when the seen job has fewer than 3 valid old runs, naming `seen old <valid>/3` and every invalid old run with its reasons: waste is not read from runs that do not count. Refuses with `E_NO_VERDICT` when the current round is 1 or more and has no `verdict.json`; with `E_ROUNDS` when the current round is 4, whatever its verdict; then, from round 1 on, with `E_RUNNING` (§5.3). Stdout: `ROUND <n>`, `COPY <loop>/sides/<token>`.

**`lock`** checks both criteria pages and writes `lock.json` with the clock's time. Refusals, in this order: `E_LOCK_LATE` (below), `E_CRITERIA`, `E_LEAK` (a criteria page contains a token or `<loop>`; names the page and the words found). It may be repeated until a run of the loop has started, of either side, valid or not; then it refuses with `E_LOCK_LATE`, naming the earliest: whoever has read a result could bend the measure to it. A wrong fact found in a page after that is not corrected: the loop is closed and a new one opened. Stdout: `LOCKED <ISO>`.

**`pairs`** makes the judges' packets of the current round. Refusals, in this order: `E_NO_ROUND` (round 0), `E_LOCK_CHANGED` (a criteria page differs from its lock, or there is no lock; names the page), `E_JOB_CHANGED`, `E_SIDE_CHANGED`, `E_BRIEF_DIFFERS`, `E_JUDGED_CHANGED` (a fixed old run no longer counts, §5.7), `E_EXISTS` (this round's pairs were already drawn), `E_RUNNING` (§5.3; a run that started earlier and ends later would change which runs are paired), `E_LOST` (two or more runs of the round's copy are unfinished, §6 rule 2: the round is lost and no judge is spent on it; names each of them), `E_RUNS` (fewer valid runs than needed: 3 a side on the seen job, 2 a side on the unseen, the new side's being those of the current round's copy; names each job and side with valid/needed, and every invalid run with its reasons), `E_LEAK` (a finished packet contains a token or `<loop>`, whatever `lock` and `brief` found in the pages; names the packet and the words found).

**Four judges.** Judges 1 and 2 get the seen job's packets, p1 to p3, judges 3 and 4 the unseen job's, p4 and p5: a judge who read both jobs could carry the unseen one into its reasons for the seen one, and those go to the hand that corrects the copy.

The runs of a side are its first valid ones by start. The old side's are fixed by the first `pairs` of the loop and used again in later rounds; no other old run takes the place of one that no longer counts (§5.7). p1, p2, p3 are the seen job's pairs, p4 and p5 the unseen job's; pair *i* of a job is its old run *i* against its new run *i*. For each pair the side that is A for the first judge of its job (1, or 3) is drawn at random; the second (2, or 4) has the reverse. All is recorded in the key, with the sha256 of each paired run's result, of every packet and of every judge's brief (§4.4).

A packet, `judges/<round>/<judge>/p<k>.md`, is exactly this, each text trimmed at its ends, the file ending with one newline after `=== END ===`:

```
=== JOB ===
<job.md>
=== MEASURE ===
<criteria.md>
=== A ===
<that run's result>
=== B ===
<that run's result>
=== END ===
```

The judge's `brief.md` is `judge-brief.tpl.md` with `{{PACKETS}}` replaced by that judge's own packets, one a line, as `- p1: <path> · criteria: <id>, <id>`. Stdout, for judges 1 to 4 in this order: `PROMPT	judge	<1|2|3|4>	1	<prompt>`, the prompt as in §5.2 with the path `<loop>/judges/<round>/<judge>/brief.md`.

### 5.7 `verdict --loop <dir> [--check]`

`E_NO_ROUND` in round 0. Then `E_RUNNING` (§5.3): nothing is computed while a run or judge may still be going. Then, before anything else is looked at, §6 rule 2: when two or more runs of the round's copy are unfinished, the round is lost, and `verdict` says so without a lock, marks, pairs or judges (*the short way*, below).

Otherwise it refuses, in this order: `E_LOCK_CHANGED`, `E_LOCK_LATE` (the lock's time is later than the start of the earliest run of the loop, of either side, valid or not; equal is allowed), `E_JOB_CHANGED`, `E_SIDE_CHANGED`, `E_MARKS`, `E_JUDGED_CHANGED` for a fixed old run (below), `E_NO_PAIRS`, `E_RUNS` (a new run named in the round's pairs is no longer valid), `E_JUDGED_CHANGED` for the rest (below), `E_REPLY` (a judge has no valid reply; names each such judge as `judge <1|2|3|4>` with the reasons of its last one, or `no reply`). A judge's reply is its first valid one by start.

**`E_JUDGED_CHANGED`**: the verdict rests on what the judges saw, so it refuses when that is no longer what stands. The detail names each of these: a file under the round in the key's `judges` that is missing or whose sha256 is another (as `judges/<round>/<judge>/<file>`); a paired run whose result, filed anew from its transcript, has another sha256 than the key's (its id); and a packet that is not the text §5.6 makes today of the job page, the criteria page, the two results and the A/B order in the key (its path: an order turned round in the key would give every vote to the other side). Nothing draws the pairs of a round again: such a loop is closed.

*A fixed old run.* The old runs named in the first pairs the key holds are the old side of every round. From then on `brief`, `pairs` and `verdict` refuse with `E_JUDGED_CHANGED`, each at the place its own order gives, when one of them is no longer valid (or has no transcript any more) or its result has another sha256 than the `oldResult` of those first pairs. The detail names each such run and says that the loop is to be closed, with the word `close`. So `brief` never says `DUE none`, nor asks for another old run, in a loop that can no longer be judged. Only a round lost by unfinished runs is still told as lost: rule 2 comes before all of this.

It then opens the blind by the key, applies §6, writes `verdict.json`, `verdict.md` and `next.md` into `rounds/<n>/`, and prints `verdict.md`. It may be repeated; the files are written anew. The short way writes and prints the same three files, in the forms given for it.

**`--check`** asks whether the stored verdict still says what the records say. It computes everything anew, transcripts included, and writes nothing, neither the three files nor under `runs/`. It refuses as `verdict` does, with the same codes in the same order, and besides with `E_NO_VERDICT`, directly after `E_NO_ROUND`, when the round has no `verdict.json`. When the computed verdict equals the stored one in every field but `at`, it prints `SAME <offer id>` for an offer, else `SAME <outcome>`, and exits 0. Otherwise it refuses with `E_VERDICT_DIFFERS`, naming each top-level field of §4.8 that differs. A `verdict` run again puts that right, and its `offer` is the same as long as what §4.9 lists is.

**`verdict.md`**: first line `OUTCOME <outcome>`, for an offer followed by ` — <title> — gain <gain>`, for a lost round by ` — by <lostBy>`. An empty line. Then one table with these rows in this order, medians except the last two:

```
| | seen old | seen new | change | unseen old | unseen new | change |
|---|---|---|---|---|---|---|
| dollars | 10.00 | 9.00 | -10.0 % | 2.00 | 2.10 | +5.0 % |
| cold dollars | …2 decimals
| actions | …at most 1 decimal, no trailing zero
| minutes | …2 decimals
| hook refusals | …as actions
| starting load | …as actions
| score of 10 | …2 decimals; change is the plain difference, signed, 2 decimals
| pairs won | …whole numbers; change is `ties <n>`
```

`change` of the others is `(new / old − 1) × 100`, one decimal, always with `+` or `-` (`+0.0 %` when it rounds to zero), `n/a` when old is 0. Under the table an empty line and this line, which says which row decides:

```
DECIDED BY cold dollars; the dollars row decides one thing only, that the seen job's must fall.
```

Then, each on its own line: `PAIR p1 old <agentId> new <agentId>`, the two runs that are laid side by side when the result is told; for an offer `OFFER <offer id>`; `LOOP COST $<2 decimals> (<r> runs, <j> judges, all rounds; the session's own reading and writing is not in it)`, a line `INVALID <agentId> <job> <side>: <why,why>` for each invalid run, the old side's first, and a line `WARNING <text>` for each warning. The short way has no table, no `DECIDED BY` and no `PAIR` line: the first line, an empty line, `LOOP COST`, the `INVALID` lines.

**Warnings**, in this order: a judge of the runner's model (`judge <1|2|3|4> is of the runner's model`); a new-side run in the pairs with `touchedLive` above 0 (`run <agentId> reached the live skill <n> times`); a judge whose winner has the lower weighted score (`judge <1|2|3|4>, <pair>: the winner has the lower score`; the winner stands); in an offer, a job, seen first, whose raw median rose above its limit `1.05 × medianOld` (`<seen|unseen>: the dollars row rose by more than 5 %, <old> to <new>; the cold dollars row did not`, both with 2 decimals), because then both rows have to be told.

**`next.md`**, the next round's work list, written after every verdict. Its first line is `# Round <n+1>: work list`, its second the first line of `verdict.md`. Then, for the seen job, for each pair:

```
PAIR <p> <old|new|tie>
JUDGE <1|2> A = <old|new> <weighted score>, B = <new|old> <weighted score>
<that judge's reasons, whole>
WRONG <old|new> "<quote>": <why>
```

The pair's line stands once, the other three for judge 1 and then for judge 2, with one `WRONG` line, its white space collapsed, for each wrong statement, named by the side it stands on; when the quote is not found in that result word for word (white space collapsed) the line ends with ` (quote not found in the result)`. For the unseen job the mean scores by criterion, a table with the head `| criterion | old | new |` and a row `| <id> | <old> | <new> |` for each, and the line `UNSEEN quality held` or `UNSEEN quality not held`, nothing else. Between the two, after the last pair of the seen job, one line for each of judges 1 and 2, `CLOSING <1|2> <that judge's closing, its white space collapsed>`; a closing that is empty or only white space gets no line. The closings of judges 3 and 4 are left out. Scores have 2 decimals. Empty lines between these parts are free.

The short way's `next.md` is its two first lines and then one line for each unfinished run of the round's copy, in order of start, nothing else:

```
UNFINISHED <agentId> seen: last action <no>
UNFINISHED <agentId> unseen
```

`<no>` is the number on the last call line of that run's `actions` list (§5.4), a child's where the list ends with a child's; `none` when the run made no call. The next round starts reading there. Of an unseen run only its id is said.

No text of judge 3 or 4 appears in `verdict.json`, `verdict.md`, `next.md` or on stdout.

### 5.8 `close --loop <dir> --why <text>`

Closes the loop: no more rounds, and the unseen runs may be read. Stdout: `CLOSED`.

### 5.9 `marks --loop <dir>`

Compares the current round's copy with the old side. `E_NO_ROUND` in round 0. It fails (exit 1, `E_MARKS`, the detail naming each missing id, each unreached id with its pages, and each changed key; the same line when another command refuses for it) when:

- a mark `<!-- CEO-OK: <id> -->` (white space inside the comment free, id `[a-z0-9-]+`, letter case ignored) stands fewer times in all `.md` files of the copy together than in all `.md` files of the old side. More often, or an id the old side lacks, is listed as extra and does not fail.
- a mark id of the old side stands in the copy, but only in pages that are not *reached*: a ruling nobody is led to is lost, though it is counted. A page is a `.md` file. `SKILL.md` is reached; so is every page that a reached page names. A page names another when its text contains, as a whole name and in the same letter case, the other's path from the skill's folder (`pages/more.md`), or its path from the naming page's own folder when it lies there or below (`more.md`, written in `pages/a.md`). A whole name: the character before it is not a letter, a digit, `_`, `-` or `.`; the character after it is not a letter, a digit, `_`, `-`, or a `.` that is itself followed by a letter or digit. What stands before a `/` does not matter, so `./more.md` and `.claude/skills/demo/more.md` name `more.md`. One reached page with the id is enough.
- the frontmatter's `name` or `description` in `SKILL.md` differs. The frontmatter is the block between the first line `---` and the next; a key's value is the text from its colon to the next line that begins with a letter, or the block's end, trimmed.

It also lists the old lines not found in the copy: every line of every old text file (a file without a zero byte) that is not blank, whose text, trimmed and with white space collapsed to one space, does not occur in the text of any one file of the copy, collapsed the same way (line breaks included, so a paragraph wrapped anew is found). This decides nothing; the report justifies each.

Of these lines, those of a `.md` file that carry a mark are listed as *reworded* too, one entry for each mark on the line: the mark may still stand while its ruling was changed. This does not fail either; the report justifies each.

Writes `rounds/<n>/marks.json`: `{ "pass": true, "missing": [ { "id", "old": 2, "copy": 1 } ], "extra": [ same ], "unreached": [ { "id", "pages": [ "more.md" ] } ], "reworded": [ { "id", "file": "SKILL.md", "line": 8 } ], "name": true, "description": true, "linesNotFound": 0 }` (ids sorted, pages sorted, reworded in the order of `lines-not-found.md`; `name`, `description`: unchanged or not), and `rounds/<n>/lines-not-found.md`, one line each: `<file>:<line number>: <the line, trimmed>`. Stdout, in this order: `MISSING <id> old <a> copy <b>`, `UNREACHED <id> in <page>, <page>`, `EXTRA <id> old <a> copy <b>`, `REWORDED <id> <file>:<line>`, `CHANGED name`, `CHANGED description`, `LINES not found <n>`, then `MARKS pass` or `MARKS fail`.

### 5.10 `install --loop <dir> --ledger-id <id>`

**Replaced, 2026-12-24, by [CONTRACT-INSTALL.md](CONTRACT-INSTALL.md)**, a critical piece with a contract of its own; its cases replace I1 to I10 of §8. What stands below is the rule as it was built first and is no longer the rule; the tool follows it until that piece lands, and until then `install` is not run on a real skill.

Refusals, in this order: `E_NO_ROUND`; `E_NO_OFFER` (the current round has no verdict, or one that is not an offer; names the outcome or `none`); `E_SIDE_CHANGED` (the copy is not the one that was measured); `E_MARKS`; `E_LIVE_CHANGED` (the live folder differs from the old side's `files`; names each file changed, added or removed); `E_LEDGER` (the ledger cannot be read or is not a JSON object, or `<id>` is not one of its own keys, or begins with `_`, or its value is not an object; or the entry is not this install's: no string value in it, at any depth, contains the skill's name (the id itself is not a value), or its `date` is missing, is not of the form `YYYY-MM-DD`, or is earlier than the local date of `at` in the round's `verdict.json`; names the id, and for the last two the skill's name or the date asked for).

Then every file of the copy that differs from the live one in content or executable bit is written over it with its bit. Nothing is deleted. The loop is closed with `why: "installed"` and the ledger id. Stdout: `WROTE <absolute path>` for each file written, `LEFT <absolute path>` for each live file the copy lacks, then `INSTALLED`. It never commits and never runs the mirror script.

## 6. The rules of the verdict

The numbers are the lead's choice of 2026-12-24. They stand in one place in the code and are echoed in `verdict.json` under `rules`.

**Nothing here turns on binary floating point.** A run's total is a whole number of micro-dollars (§3). A median of three is one of them; a median of two is their mean, a half rounded up. A limit `f × old` (0.90, 1.05) is `⌊(100 f × old + 50) / 100⌋` in whole micro-dollars, `100 f` being the whole number 90 or 105: the exact product, a half rounded up. Then whole numbers are compared, so that a figure exactly at its limit passes wherever a rule says `≤`: 0.90 × 0.000385 is 0.000347, 1.05 × 0.000130 is 0.000137. A mean score is rounded to 6 decimals, a half away from zero, and 0.25 is added or taken in whole millionths.

Two medians are named here: `cold` is the median of a side's total cold dollars (`coldMedian`), `median` that of its total dollars, both with children. Cost is decided on cold dollars, because one prefix that a sibling run cached moves a run's raw dollars by a tenth, more than the limits below.

1. **Runs.** Seen job 3 a side, unseen job 2 a side, all valid (§5.3). The old side is run once for the whole loop; a later round runs only the new side.
2. **A copy that does not finish has lost.** When two or more runs of the current round's copy, seen and unseen together, have `unfinished` in `why`, the round is `lost`, whatever else is true: no lock, mark, pair or judge is looked at, and valid runs beside them do not change it. A run the session stopped at its `LIMIT` is such a run. It is only said of transcripts that have stopped growing: while one may still be going, `E_RUNNING` (§5.3) comes first. Unfinished runs of the old side and of earlier rounds are listed or counted in the cost as always and decide nothing.
3. **Weighted score** of one result by one judge: Σ weight × score / Σ weights, with the weights of that job's criteria page. The judge computes no total. A side's mean on a job is the mean over its pairs and that job's two judges.
4. **A pair** goes to the side both judges of its job name as winner. Anything else is a tie.
5. **Quality holds on a job** when the new side's won pairs are not fewer than the old side's, and the new mean is not more than 0.25 below the old: `meanNew ≥ meanOld − 0.25`. Quality holds when it holds on both jobs.
6. **Gain**: seen job `coldNew ≤ 0.90 × coldOld`, and seen job `medianNew < medianOld`, and unseen job `coldNew ≤ 1.05 × coldOld`, and over what was measured `coldNew(seen) + coldNew(unseen) < coldOld(seen) + coldOld(unseen)`: a copy that saves one on the seen job and costs five on the unseen is not cheaper. All four.
7. **Certain** when the dearest new seen run is cheaper than the cheapest old seen run (`<`), in total cold dollars; **probable** when there is gain without that; **none** without gain.
8. **Better at the same cost**: seen job `meanNew > meanOld + 0.25`, and seen job `pairsNew > pairsOld`, and on both jobs `coldNew ≤ 1.05 × coldOld`. All three.
9. **Outcome**, the first that applies:
   - rule 2: `lost`, by `unfinished runs`;
   - quality does not hold: `lost`, by `quality`; `gain` still states what rule 7 gives;
   - gain: `offer`, titled `better and cheaper` when on the seen job `meanNew > meanOld + 0.25`, else `same quality, cheaper`;
   - better at the same cost: `offer`, titled `better, same cost`, gain `none`;
   - else `no gain`.
10. Actions, minutes, refusals, starting load and the unseen job's raw dollars are shown and decide nothing (a job's raw dollars can add a warning, §5.7).
11. **Rounds.** At most 4. After the fourth the loop stops, and the report says what holds it.
12. **What the fixer sees.** The seen job's reasons and the closing lines of its two judges, whole; of the unseen job only the scores by criterion and the outcome. Of a round lost by unfinished runs: which runs, and where the seen ones stopped.
13. **The loop's own cost** is the total dollars of every run and judge filed, all rounds, valid or not. It is what a cap is held against, and a cap holds back runs, never judges.

## 7. Fixtures for the cases

Every case runs `loop.mjs` as a child process in a temporary folder `T` (symbolic links resolved) with `TZ=UTC` and all five places of §1 set by environment into `T`: `T/loops`, `T/skills`, `T/projects`, `T/ledger.json`, `T/prices.json`; none may touch a real place. No case may compute an expected value with the tool's own code.

**Prices `P`** (`T/prices.json`): `source` `https://example.test/p`, `read` `2026-12-24`, the `basis` of §4.1, `webSearchPer1000` 10, and:

| model | input | write5m | write1h | read | output | over |
|---|---|---|---|---|---|---|
| `m-run` | 10 | 20 | 40 | 1 | 100 | none |
| `m-kid` | 1 | 2 | 4 | 0.5 | 10 | none |
| `m-tier` | 1 | 2 | 4 | 0.5 | 10 | above 1000 prompt tokens: 5, 10, 20, 2.5, 50 |

So for `m-run` 10,000 output tokens are $1.00 and for `m-kid` 100,000 are $1.00.

**Skill `demo`** (`T/skills/demo/`): `SKILL.md` as below (13 lines), `tool.sh` = `#!/bin/sh` and `echo old`, mode 755, and `__pycache__/x.pyc` with any bytes.

```
---
name: demo
description: Use when a demo is wanted.
---

# Demo

Say it plainly. <!-- CEO-OK: alpha-2026-01-01 -->
Say it twice. <!-- CEO-OK: alpha-2026-01-01 -->
Never shout. <!-- CEO-OK: beta-2026-01-02 -->
Run tool.sh.
Then read
the answer.
```

**Ledger**: `{ "_doc": "x", "demo-yes-2027-01-01": { "date": "2027-01-01", "what": "The corrected demo is installed.", "verbatim": "evet" } }`.

**Transcripts.** `agent(id, …)` writes the two files of §3 under `T/projects/p/s1/subagents/`: a prompt line at the start time; then assistant lines with `effort` and `perTurnEffort` `high`, `stop_reason` `tool_use`, each tool call followed by its answer line with `permissionDecision {decision:"accept", source:"config"}`; last, a response with the final text and `stop_reason` `end_turn` at the end time. Usage fields not named are 0; `cache_creation` is absent unless named; `speed`, `inference_geo` and `service_tier` are `standard`, `global`, `standard`. Unless a case says otherwise all usage stands on the final response, there is one call (Read of `/x`, answer `ok`), the model is `m-run`, and a run lasts 5 minutes.

**A run of a loop** (an agent with the prompt of a run brief) opens its own side's skill first: its first call is a Read of `<loop>/sides/<token>/SKILL.md`, the token being the one in its brief's path, answer `ok`. That is its one call; calls a case gives it come after it, except where the case says that it never opens the skill or makes no call.

Forms the cases use:

- *Cold dollars.* The usage stands on the final response and the one before it has none, so a read of R tokens there is foreign whole: on `m-run` it adds R millionths to the raw dollars and 20 R millionths to the cold ones (R × 1, and R × (20 − 1) more). Without a read, cold equals raw.
- *A run with a one-millionth child*: it makes a second call, Agent, which opens an `m-kid` child whose only usage is input 1. The run's total rises by $0.000001, raw and cold.
- *A run of n micro-dollars*, for the limits: usage input ⌊n / 10⌋ and, when n is no multiple of 10, a second call, Agent, that opens an `m-kid` child whose only usage is input n mod 10. Its total is n micro-dollars, raw and cold.
- *A longer copy*: an agent's two files copied into another session folder (`T/projects/p/s2/subagents/`), and the line `{"type":"data-flow-records"}` added at the end of the copy's transcript. *A cut copy*: the same, the transcript cut after its second line.
- *An unfinished run*: its final response has `stop_reason` `tool_use`; all else, usage included, is as in a finished one.

**A run's final text**: `=== RESULT ===`, `Result of <job> run <k>.`, `=== RUN NOTES ===`, `none`, each on its line. A result does not say which side it is of, as no real one may: on the seen job the old runs are k 1, 2, 3 and the new ones 4, 5, 6; on the unseen job the old ones 1, 2 and the new ones 3, 4; a run a case adds takes 7 and on. So the first seen old result is `Result of seen run 1.`, the first seen new one `Result of seen run 4.`

**Criteria** (both jobs): `# Measure`, `## true · weight 3`, `Nothing wrong.`, `## plain · weight 1`, `Easy to read.` Weighted score = (3 × true + plain) / 4.

**BASE**, the loop most cases start from; the clock is set before each command:

1. 08:00 `init --skill demo --model m-run --effort high` (all times on 2027-01-01, Z). Write `jobs/seen/job.md` = `Do the seen job.`, `jobs/unseen/job.md` = `Do the unseen job.` and the criteria pages. 08:05 `lock`.
2. 08:10 `brief`; three seen old runs with the printed prompt, start 09:00, 09:01, 09:02, output 100,000 tokens each: $10.00.
3. 10:05 `round`; in the copy `tool.sh` becomes `#!/bin/sh` and `echo new`. 10:10 `brief`.
4. Three seen new runs, start 11:00, 11:01, 11:02, output 90,000: $9.00. Two unseen old, 11:10 and 11:11, output 20,000: $2.00. Two unseen new, 11:20 and 11:21, output 21,000: $2.10.
5. 11:40 `pairs`.
6. Four judges with the printed prompts, judge 1 to 4, start 12:00, 12:01, 12:02 and 12:03, model `m-kid`, output 10,000: $0.10 each; one call each, Read of its own `brief.md`. Every score 8, every winner `tie`, `wrong` empty, reasons `Seen reason <pair> <judge>.` for p1–p3 and `UNSEEN-SECRET <pair> <judge>.` for p4–p5, closing `Seen closing <judge>.` of judges 1 and 2 and `UNSEEN-SECRET closing <judge>.` of judges 3 and 4.
7. 13:00 `verdict`.

A judge's scores and winners are given below by side ("new true 8, plain 7"); the test turns sides into A and B with `key.json`. "Both judges" are the two judges of that pair's job. "BASE to step n" stops after that step. "BASE with X" is BASE with only X changed.

## 8. Cases

Each: given · when · then. Exit 0 where none is named. Amounts are exact to 6 decimals.

**Calling (X)**

- X1. no command; an unknown command; `init` without `--effort`; `lock --loop L --colour red`; `measure --agent a --transcript b` · each · exit 2, stderr begins `skill-loop: usage:`, stdout empty.
- X2. an empty folder · `lock --loop` it · exit 1, `E_NO_LOOP`.
- X3. BASE to step 1, then `close --why done` · `round`, `brief`, `lock`, `pairs`, `verdict`, `marks`, `install --ledger-id demo-yes-2027-01-01`, `close --why again` · each exit 1, `E_CLOSED`.
- X4. skill `demo`; `--root T/other` beside the environment's root · `init` · the loop stands under `T/other`: the flag wins.
- X5. `init` with `--cap 0`; `--cap -5`; `--cap ten`; `--cap 1.234`; `verdict --loop L --check yes`; `brief --loop L --check` · each · exit 2, stderr begins `skill-loop: usage:`, stdout empty; nothing made or changed.

**Snapshot (S)**

- S1. BASE to `init` · — · folder `T/loops/demo-20270101`; one folder under `sides/`, its name matching `^[a-z][a-z0-9]{7}$` and containing neither `old` nor `new`; it holds `SKILL.md` and `tool.sh` byte for byte, `tool.sh` executable, no `__pycache__`; `key.json` gives it side `old`, round 0, and for both files the sha256 (computed by the test with Node's `crypto`) and `x` false / true; `loop.json` has round 0, closed null, commit null (T is not in Git); stdout has `FILES 2`, `COMMIT none` and, last, `CAP none`; `cap` in `loop.json` is null; `judges` in the key is `{}`.
- S2. `T/skills` is a Git repository with one commit · `init` · `commit` equals `git rev-parse HEAD`.
- S3. S1 done, then `SKILL.md` in the live folder changed · `init` again on the same day · exit 1, `E_EXISTS`; the workspace unchanged byte for byte.
- S4. `--skill nothere` · `init` · exit 1, `E_NO_SKILL`; no workspace made.
- S5. `--model m-none` · `init` · exit 1, `E_PRICE_UNKNOWN`, naming `m-none`; no workspace made.
- S6. two loops of the same skill (`--loop` with two folders) · `init` twice · the two tokens differ.
- S7, links, each alone. The live folder also has a link `link.md` to its own `SKILL.md`; a link `pages` to a folder outside; a link `gone.md` to nothing; a link `x.pyc`; the live folder is itself a link to a folder that holds the skill · each `init` · exit 1, `E_SYMLINK`, naming the path; no workspace made.
- S8. `init --cap 40.5` · `cap` in `loop.json` 40.5; the last line of stdout `CAP $40.50`.

**Run brief (B)**

- B1. BASE to step 1 · `brief` · two files under `briefs/`; `<old>-1.md` contains `Do the seen job.`, the path `<loop>/sides/<old>`, `=== RESULT ===` and `=== RUN NOTES ===`, and no `{{`; stdout is one line, `PROMPT`, `seen`, `old`, `3` and the exact prompt.
- B1a. `jobs/seen/job.md` is `Pay $& and $1 to {{SKILL}}.` · `brief` · the brief contains that text letter for letter.
- B2. BASE to step 1 without `jobs/unseen/job.md`; again with it holding only spaces · `brief` · exit 1, `E_NO_JOB`, naming `jobs/unseen/job.md`; no brief written.
- B3. BASE through `brief` of step 3 · its output · four briefs in all; new brief with new token replaced by the old equals the old brief byte for byte, for both jobs; the new token is in it at least once and the old token is not; stdout lists `seen new 3`, `unseen old 2`, `unseen new 2` in this order, no `seen old`; both `SAME` lines, with the count the test finds by splitting the file at the token; `LIMIT	seen	10.00` (old runs of 5 minutes); no `LIMIT	unseen`.
- B4. B3, then one word of the new seen brief changed by hand · `brief` · exit 1, `E_BRIEF_DIFFERS`, naming the file.
- B5. B1, then `jobs/seen/job.md` changed · `brief` · exit 1, `E_JOB_CHANGED`, naming `jobs/seen/job.md`.
- B6. BASE to step 1 without its `lock` · `brief` · exit 1, `E_NO_LOCK`; no `briefs/`, `jobs` in the key still null. BASE step 3 with `lock.json` taken away · `brief` · exit 1, `E_NO_LOCK`; the copy's `files` in the key still null.
- B7. BASE step 3 without changing the copy · `brief` · exit 1, `E_NO_CHANGE`.
- B8. BASE step 3, and the copy's `SKILL.md` gets a line with `<loop>/sides/x` · `brief` · exit 1, `E_LEAK`, naming `SKILL.md`. The same line with `T/skills/demo` instead · passes.
- B9. B3, then a file `stray.txt` put into the copy's folder · `brief` · exit 1, `E_SIDE_CHANGED`, naming the copy's token and `stray.txt`. A file `__pycache__/y.pyc` instead · passes.
- B10. BASE through step 4, but the third seen new run is unfinished · `brief` · stdout lists `seen new` with due 1 and nothing else due. The second and the third unfinished · due 2: `brief` does not say that the round is lost.
- B11. BASE through step 4 · `brief` · no `PROMPT` line; `DUE none`; `LIMIT	seen	10.00` and `LIMIT	unseen	10.00`.
- B12. BASE step 3, with the third line under the heading, `Never shout. …`, removed from the copy · `brief` · exit 1, `E_MARKS`; the copy not sealed.
- B13, a copy that lacks a file. BASE step 3, and `tool.sh` taken out of the copy; the same, its content now in a new `run.sh` · `brief` · each exit 1, `E_COPY_LACKS`, naming `tool.sh`; the copy not sealed.
- B14, a link in the copy. BASE step 3, `tool.sh` in the copy replaced by a link to a file outside with the text of the new `tool.sh`, mode 755; a link `more.md` to the copy's own `SKILL.md` beside the changed `tool.sh` · `brief` · each exit 1, `E_SYMLINK`, naming the path; the copy not sealed. B3, and then the first of the two · `brief` · exit 1, `E_SIDE_CHANGED`, naming the copy's token and `tool.sh`, though content and bit are the same.
- B15, the measure before the first run. BASE to step 1, then one line added to `jobs/seen/criteria.md` · `brief` · exit 1, `E_LOCK_CHANGED`, naming the page; no `briefs/`. `lock` again · `brief` passes.
- B16, the judges that are due. BASE to step 5 · `brief` · the four `PROMPT	judge` lines exactly as `pairs` printed them, before the `SAME` lines, and no `DUE none`. BASE to step 6, but judge 1 with a score of 10.5 and judge 3 unfinished · the lines of judges 1 and 3 only. BASE to step 6 · `DUE none`. BASE to step 5, the first seen new run's transcript then cut before its last line · the line `seen new` with due 1, then the four judges.
- B17, the cap. BASE with `init --cap 30` through step 3's `round`, the copy changed; the three old runs cost $30.00 · `brief` · exit 1, `E_CAP`, the detail with `$30.00` for the cost and `$30.00` for the cap; the copy not sealed. With `--cap 30.01` · passes.
- B18, a job page that would give a side away. BASE to step 1, the old token in `jobs/seen/job.md`; `<loop>` in `jobs/unseen/job.md` · `brief` · each exit 1, `E_LEAK`, naming the page; no `briefs/`, `jobs` in the key still null. The words taken out again · passes. The same without a `lock.json` · `E_LEAK`, not `E_NO_LOCK`.
- B19, a fixed old run that no longer counts. BASE to step 6, then the first seen old run's transcript cut before its last line; or its result `Result of seen run 1.` become `Another text.`, the run still valid; or its transcript taken away · `brief` · each exit 1, `E_JUDGED_CHANGED`, naming that run's id, the detail with `close`; stdout empty. In round 2 (N4 up to its changed copy, with `init --cap 65.60`), the result changed so · `brief` · `E_JUDGED_CHANGED`, not `E_CAP`; without the change · `E_CAP`. BASE to step 4, before any `pairs`, that run cut so · `brief` · `seen old` with due 1, no refusal. BASE to step 5 and a fourth seen old run, unfinished · `brief` · the four judges, no refusal.

**Measure (M)** (all with `measure --agent`, unless said)

- M1, duplicate lines. Three responses: `msg_1` on 3 lines (thinking; text; call a), each with input 100, creation 2000, output 50; `msg_2` on 2 lines (call b; call c), each with input 10, creation 500, read 2000, output 30; `msg_3` on 1 line, final, input 5, read 2500, output 20. Start 10:00:00, last timestamp 10:07:30, followed by a line `{"type":"data-flow-records"}` without timestamp · then responses 3; tokens input 115, write5m 2500, write1h 0, read 4500, output 100; starting load 2100; actions 3; minutes 7.5; dollars **0.065650** (1150 + 50,000 + 4500 + 10,000 millionths); cold the same. (Summing lines gives 0.172750.)
- M2, cold dollars. Four responses, each input 10, output 10; creation 500, 100, 0, 0; read 1000, 2500, 2600, 100 · dollars **0.022600** (400 + 12,000 + 6200 + 4000 millionths); foreign tokens 1000, 1000, 0, 0; cold **0.060600** (2000 × 19 = 38,000 millionths more).
- M3, the write split. One response, creation 1000, `cache_creation` 5m 400 and 1h 600 · tokens 400 and 600; dollars **0.032000**. The same without `cache_creation` · 1000 and 0; dollars **0.020000**.
- M4, children at two levels. `r1`: calls Read (refused by a hook: `is_error` true, `reject`/`hook`) and Agent `tu_a`; output 10,000. `k1`: parent `r1`, `toolUseId` `tu_a`, `m-kid`, output 50,000, three calls, one refused by a hook, the third an Agent call `tu_b`. `k2`: parent `k1`, `toolUseId` `tu_b`, `m-kid`, output 20,000, one call. `z1`: no parent; `z2`: parent `z1`; both output 10,000 · `r1` has own actions 2, refusals 1, dollars 1.000000; `children` holds `k1` alone, whose `children` holds `k2` alone; totals actions **6**, refusals **2**, dollars **1.700000**. Measuring `k1` · total dollars 0.700000.
- M5, unknown model. M4 with `k2` of model `m-none` · exit 1, `E_PRICE_UNKNOWN`, naming `m-none`; stdout empty.
- M6, second price set. `m-tier`, two responses: input 100, creation 400, read 500, output 10 (prompt 1000, not above); input 101, creation 400, read 500, output 10 (1001, above) · dollars **0.007505** (1250 + 6255 millionths); cold **0.008255**.
- M7, price basis. One response with `speed` `fast` · exit 1, `E_PRICE_BASIS`, naming `speed` and `fast`. With `speed` null, or absent · passes.
- M8, searches. Two answers with `toolUseResult.searchCount` 1 and 2, output 10,000 · searches 3, dollars **1.030000**.
- M9, refusal and error apart. Four answers: `is_error` with `reject`/`hook`; `is_error` with `accept`/`config`; `is_error` with `reject`/`config`; `reject`/`hook` without `is_error` · refusals 2, errors 2.
- M10, not finished. Last line `stop_reason` `tool_use` · finished false, markers false, exit 0. Last line synthetic with `end_turn` after a normal response with both markers · finished false; models `["m-run"]`, responses without the synthetic one.
- M11, models and efforts. Two responses, `m-run`/`high` and `m-kid`/`medium` · models `["m-run","m-kid"]`, efforts `["high","medium"]`, each response priced by its own row (output 10,000 each: dollars **1.100000**).
- M12. an id that does not exist · exit 1, `E_NO_TRANSCRIPT`. The same id in sessions `s1` (output 0) and `s2` (output 10,000, so more bytes) · the record of the one in `s2`, dollars 1.000000; with `--session s1` · that of `s1`, dollars 0; two files of equal bytes · the one in `s1`. `--transcript <path>` · the same record as `--agent` with that session.
- M13. a broken line in the middle (line 3) · exit 1, `E_TRANSCRIPT`, naming 3. A broken last line · passes.
- M14, a child and the copies of its parent. `r`, output 10,000, one call, Agent `tu_a`; `k`, `m-kid`, parent `r`, `toolUseId` `tu_a`, output 100,000, one call; both in `s1`; a longer copy of `r` alone in `s2` · `measure --agent r` · `transcript` under `s2`, `children` holds `k` alone, total dollars 2.000000, total actions 2. With `--session s1`; with `--transcript` and either path · the same total and child. With a cut copy of `k` in `s2` beside it · `children` still holds `k` once, its `transcript` under `s1`, total 2.000000. With the meta of `r`'s and `k`'s copies in `s2` missing · the same. `actions --agent r` · line 2 is the call of `k`, number `1.1`.
- M15, half a micro-dollar. An `m-kid` agent with one response whose only usage is read 249 (249 × 0.5 = 124.5 micro-dollars; cold 249 × 0.5 + 249 × 1.5 = 498) · dollars **0.000125**, cold **0.000498**. Two such agents, one the child of the other, the parent with two responses, the first without usage · total dollars **0.000249**: added first, then rounded.

**Filing (F)** (`measure --loop`)

- F1. BASE through step 4, and beside it `other`, a run with the prompt `Say hello.` · ten records under `runs/`, none for `other`; each with the job, side and round of its brief, valid; ten stdout lines in order of start, the first `<id>	seen old	round 0	valid	$10.00	1 actions	5.00 min`; `.result.md` of the first seen old run is `Result of seen run 1.` and a newline; `.actions.txt` exists for the six seen runs and none of the four unseen, and that of the first seen old run is, written out in the test and not taken from the tool, the lines `1	t+0s	Read	2 ch	-	<loop>/sides/<old>/SKILL.md`, an empty one, `TOTAL	Read	1	2 ch	0 img`, `ACTIONS	1	1`, `REFUSALS	0	0`.
- F2. BASE through step 4 with one run each: last line `tool_use`; final text without `=== RUN NOTES ===`; a second response of model `m-kid`; efforts `medium`; result holding the old token · filed with valid false and `why` `["unfinished"]`, `["markers"]`, `["model"]`, `["effort"]`, `["leak"]`.
- F3. F2's unfinished run, its transcript then completed · `measure --loop` again · the record is valid.
- F4, the live skill loaded. BASE through step 4 with a call of the Skill tool, `{"skill":"demo"}`, in one seen new run; in one seen old run; in an `m-kid` child of one seen new run · each: that run valid false, `why` `["live"]`, `touchedLive` 1. With `{"skill":"other"}` · valid, `touchedLive` 0. With `{"skill":"demo"}` and the run's own token in its result · `why` `["leak","live"]`.
- F5. BASE with judge 1 also reading `<loop>/key.json` · its record has valid false, `why` `["looked"]`. BASE with judge 1 also reading `/etc/hostname` · valid.
- F6, the live path of a file the copy changed (in BASE `tool.sh`, not `SKILL.md`). BASE through step 4 with a Bash call `sh T/skills/demo/tool.sh` in one seen new run; in an `m-kid` child of one; an Agent call in one, its `prompt` `Run T/skills/demo/tool.sh.` · each: that run valid false, `why` `["live"]`, `touchedLive` 1. The same Bash call in a seen old run · valid, `touchedLive` 1. A Read of `T/skills/demo/SKILL.md` in a seen new run · valid, `touchedLive` 1.
- F7, a path is a whole path. One seen new run with three Bash calls, `cat T/skills/demo/tool.sh.bak`, `ls T/skills/demo`, `cat T/skills/demo-other/tool.sh` · valid, `touchedLive` 2 (the third is another skill's folder).
- F8, a file only the copy has. BASE through step 4 whose copy has a new page `more.md` · a seen new run that names `T/skills/demo/more.md` · valid, `touchedLive` 1. (A copy that lacks a file of the old side never comes to a run: B13.)
- F9, the path from the repository. The door's folder is copied to `T/repo/.claude/skills/dxb-skill-loop/` and `loop.mjs` is run from there, so `<repo>` is `T/repo`; `demo` stands in `T/repo/.claude/skills/demo/`, and `DXB_SKILLS_DIR` is `T/repo/.claude/skills`. BASE through step 4 with one Bash call more in a seen new run: `sh .claude/skills/demo/tool.sh` · `why` `["live"]`, `touchedLive` 1. `sh ./.claude/skills/demo/tool.sh` · the same. `cat .claude/skills/demo/SKILL.md`, which the copy left unchanged · valid, `touchedLive` 1. `cat .claude/skills/demo-other/tool.sh` · valid, `touchedLive` 0. The first call in a seen old run · valid, `touchedLive` 1. The first call in a seen new run of the usual fixture, whose live folder is not under `<repo>` · valid, `touchedLive` 0.
- F10, a path escaped for the shell. `T` itself has a space in its path (`…/a b`). BASE through step 4 with one Bash call more in a seen new run: `sh T/skills/demo/tool.sh`, a backslash before the space · `why` `["live"]`, `touchedLive` 1. The path in double quotes, without a backslash · the same. `cat T/skills/demo/SKILL.md`, a backslash before the space · valid, `touchedLive` 1.
- F11, one agent in two sessions. BASE through step 4, and the first seen new run's two files also stand under `T/projects/p/s2/subagents/`, its transcript there cut after its second line · `measure --loop` · ten records and ten stdout lines, as in F1; that run's record is valid and its `transcript` is the path under `s1`. With the cut copy under `s1` and the whole one under `s2` · the same, the `transcript` under `s2`. Carried through to `verdict` · `loopCost` runs 10, dollars 65.600000: the copy is not counted.
- F12, a helper that was given the whole brief. BASE through step 4, and the first seen new run opens an `m-run` child at 11:00:30 whose prompt is that run's own, word for word, output 12,300 ($1.23), ended as a run ends · ten records and ten stdout lines, none for the child; that run valid, its total dollars 10.230000, its `children` the child. Then `pairs` · the new runs of p1, p2, p3 are the three seen new runs of step 4, in no pair the child.
- F13, the parent in two sessions, its child in one. F12's loop, and a longer copy of that run (without its child) in `s2` · the record's `transcript` is under `s2`, its `children` holds the child, total 10.230000, ten records. A cut copy in place of the longer one · `transcript` under `s1`, total 10.230000. A longer copy of the child in `s2` too · total 10.230000.
- F14, a stranger's helper. BASE through step 4, and beside it an agent with the prompt `Say hello.` that opens an `m-run` child with the seen new prompt, start 11:00:30, ended as a run ends · ten records, none for the two. BASE to step 1 and `brief`, then only such an agent whose child has the seen old prompt · `lock` passes: no run of the loop has started.
- F15, what a judge may name. BASE to step 5, then judge 1 with one call more, `own` being `<loop>/judges/1/1` · valid: Read of `own/p1.md`; `own//p1.md`; `<loop>/judges/1/./1/p1.md`; `own/../1/p1.md`; `<loop>/../demo-20270101/judges/1/1/p1.md`; Bash `wc own/*`; `cat "own/p1.md" own/p2.md`; `ls own`; `ls own/`. · valid false, `why` `["looked"]`: Read of `own/../../../key.json`; `own/../3/p4.md`; `<loop>/judges/1/3/p4.md`; `<loop>/judges/1/10/brief.md`; `<loop>//key.json`; `T//loops/demo-20270101/key.json`; `T/loops/./demo-20270101/key.json`; `<loop>/../demo-20270101/key.json`; `<loop>/../other/key.json`; `<loop>`; Bash `ls own/..`; `cat own/p1.md; cat <loop>/key.json`; `cat "own/"../3/p4.md`; `cat own/.\./3/p4.md`; `cat own/{..,x}/3/p4.md`; `cat own/.?/3/p4.md`; `cd own && cat ../3/p4.md`; `D=own; cat $D/../3/p4.md`; the first of these in an `m-kid` child of judge 1. In F10's `T`, with a space in its path: `wc own/p1.md`, a backslash before the space · valid; `cat own/../3/p4.md` written so · `["looked"]`.
- F16, a run that never opened its skill. BASE through step 4, one seen new run each: its only call Read of `/x`; Read of `<loop>/sides/<old token>/SKILL.md`; Read of `<loop>/sides/<own token>/tool.sh`; Read of `<loop>/sides/<own token>/SKILL.md.bak` · valid false, `why` `["unopened"]`. A seen old run whose only call is Read of `/x` · the same. The run itself never opens it, its `m-kid` child does; Bash `cat "<loop>/sides/<own token>/SKILL.md"` in place of the Read · valid. Only the Skill tool with `{"skill":"demo"}` · `["live","unopened"]`. An unfinished run without any call · `["unfinished"]`.

**Actions (A)**

- A1. `r1` of M4, start 10:00:00; call 1 at 10:00:02.900 refused, answer text of 7 characters; call 2 at 10:00:05 with answer an array of a 4-character text and two images; `k1`'s first call Bash `echo a` newline `echo b` at 10:00:09, answer 3 characters · line 1 is `1	t+2s	Read	7 ch	HOOK	/x`; line 2 begins `2	t+5s	Agent	4 ch + 2 img	-	`; line 3 is `2.1	t+9s	Bash	3 ch	-	echo a ⏎ echo b`; `k2`'s call has number `2.3.1`; the last two lines are `ACTIONS	2	6` and `REFUSALS	1	2`; the calls of the `TOTAL` lines add up to 6.
- A2. a Bash command of 161 letters `a` · the call field is 160 `a` and `…`; `--whole 1` shows all 161. A command of 160 · no `…`.
- A3. BASE through step 4 · `actions --agent` a seen run · passes; an unseen old run, and a child of an unseen run · each exit 1, `E_UNSEEN`; after `close --why done` · both pass.
- A4. Read with offset 10 and limit 20 · call field `/x [10+20]`. An `is_error` answer without refusal · flag `ERROR`. A call without an answer · answer `-`.
- A5. BASE to step 6 · `actions --agent` judge 3; judge 4; a child of judge 3 · each exit 1, `E_UNSEEN`; judge 1 · passes; after `close --why done` · judge 3 passes. An agent with the unseen old prompt that an agent with the prompt `Say hello.` opened · exit 1, `E_UNSEEN`.

**Result (R)**

- R1, several blocks. An earlier response, `end_turn`, with a whole marked text `Early.`; the final response on three lines with the texts `=== RESULT ===` newline `First half.` / `Second half.` / `=== RUN NOTES ===` newline `note` · `result` · `First half.` newline `Second half.` newline; `--part notes` · `note`.
- R2. final text without `=== RESULT ===`; without `=== RUN NOTES ===`; with `=== RESULT ===` twice; with the two in reverse order; with only spaces between them · each exit 1, `E_MARKER`; the first names `=== RESULT ===`, the second `=== RUN NOTES ===`.
- R3. the marker inside a sentence, `Under === RESULT === I write`, and no other · exit 1, `E_MARKER`.
- R4. an unfinished run · exit 1, `E_UNFINISHED`.
- R5, the unseen job stays closed here too. BASE to step 6 · `result --agent` an unseen old run, also with `--part notes`; an unseen new run by `--transcript`; an unfinished unseen run; a child of an unseen run; judge 3 with `--part reply` · each exit 1, `E_UNSEEN`, stdout empty; a seen new run · `Result of seen run 4.`; judge 1 with `--part reply` · passes. After `close --why done` · the unseen old run · `Result of unseen run 1.`

**Lock (L)**

- L1. BASE to step 1 · 10:00 `lock` · `lock.json` has `at` `2027-01-01T10:00:00.000Z` and the two sha256; stdout `LOCKED 2027-01-01T10:00:00.000Z`.
- L2. BASE to step 1 without its `lock`; criteria pages, each alone: without a criterion; with `## true · weight 3` twice; with `## true - weight 3`; with `## plain · weight 0`; with `{{WHAT}}` left · each exit 1, `E_CRITERIA`, naming the page; no `lock.json`.
- L3. L1, page changed, `lock` again at 10:30 · new time and sha256. BASE to step 2 with its first old run only, a valid one; the same with that run unfinished; BASE through step 4 · `lock` · each exit 1, `E_LOCK_LATE`, naming the first old run; `lock.json` unchanged.
- L4. weights `2.5` and `1` · accepted.
- L5, a page that would give a side away. BASE to step 1 without its `lock`; the old token in `jobs/seen/criteria.md`; `<loop>` in `jobs/unseen/criteria.md` · `lock` · each exit 1, `E_LEAK`, naming the page; no `lock.json`. The words taken out again · passes. The page also without a criterion · `E_CRITERIA`.

**Rounds (N)**

- N1. BASE to step 2 · `round` · round 1; a second folder under `sides/` equal to the old side, executable bit kept, the key's entry `new`, round 1, unsealed. `round` again · exit 1, `E_NO_VERDICT`.
- N2. BASE through step 7 with outcome lost (V8's second) · `round` · round 2, a copy of round 1's copy (`echo new`), not of the old side.
- N3. a loop with `round` 4 in `loop.json` and a `rounds/4/verdict.json` of outcome `lost` · `round` · exit 1, `E_ROUNDS`.
- N4. N2 continued: copy changed, `brief`, runs of the new side only · `brief` lists only `seen new 3` and `unseen new 2`; `pairs` · the old run ids in round 2's pairs equal those of round 1.
- N5, unfinished runs count for their own round. V36, then 13:05 `round`, a third line in the copy's `tool.sh`, 13:10 `brief` · `seen new 3`, `unseen old 2`, `unseen new 2` due. Then the runs of BASE step 4, each three hours later, and one more seen new run, unfinished, start 14:03; 14:40 `pairs` · passes. Four judges as in step 6, start 15:00 to 15:03; 16:00 `verdict` · `offer`, `lostBy` null; `invalid.new` holds the one run of round 2 and none of round 1.
- N6, no next round while a run may still be going. BASE through step 7, then one more seen new run of round 1, unfinished, start 13:00, last timestamp 13:05:00 · `round` at 13:14:59 · exit 1, `E_RUNNING`, naming its id; `loop.json` still round 1, no new folder under `sides/`. At 13:15:00 · round 2.
- N7, no waste read from too few runs. BASE to step 2, but the third run without `=== RUN NOTES ===` · `round` · exit 1, `E_RUNS`, the detail with `seen old 2/3`, that run's id and `markers`; `loop.json` still round 0, one folder under `sides/`. A fourth, valid old run added, start 09:03 · passes. BASE to step 1 and `brief`, no run · `round` · exit 1, `E_RUNS`, with `seen old 0/3`.

**Pairs (P)**

- P1. BASE to step 5 · — · the folders of judges 1 and 2 hold exactly `brief.md`, `p1.md`, `p2.md`, `p3.md`, those of 3 and 4 exactly `brief.md`, `p4.md`, `p5.md`, and each brief lists its own packets and no other; p1 of judge 1 is byte for byte the form of §5.6 with `Do the seen job.`, the criteria page and the results `Result of seen run 1.` and `Result of seen run 4.` in the order of the key; p4 of judge 3 holds the unseen job's, `Result of unseen run 1.` and `Result of unseen run 3.`; no packet contains `=== RUN NOTES ===`, a token or `<loop>`; the key's five pairs match runs by order of start; p1 to p3 have `judge1A` and `judge2A` and no other, p4 and p5 `judge3A` and `judge4A`; `oldResult` of p1 is the sha256 of `Result of seen run 1.`, and `judges` holds under round 1 the sha256 of each of the fourteen files, all computed by the test; stdout four `PROMPT` lines, judge 1 to 4.
- P2. BASE to step 5 · — · for p1 to p3 `judge2A` is the other side than `judge1A`, for p4 and p5 `judge4A` than `judge3A`, and in the packets of the second judge of a job the texts under A and B are those of the first exchanged.
- P3, the draw. Twelve separate loops (`--loop` with twelve folders, no agent id used twice) through step 5 · — · among the 60 sides drawn (`judge1A` of p1 to p3, `judge3A` of p4 and p5) both `old` and `new` occur. (A fair draw fails this once in 2^59.)
- P4, a leak in a finished packet. BASE to step 4, the old token then written into `jobs/seen/criteria.md` and that page's sha256 in `lock.json` set to match (`lock` itself refuses such a page, L5); the same with `<loop>` · `pairs` · exit 1, `E_LEAK`, naming `p1` and the words found; no `judges/` folder, `pairs` in the key still `{}`.
- P5. BASE to step 4 with only two valid seen new runs and one with `why` `["markers"]` · `pairs` · exit 1, `E_RUNS`; detail holds `seen new 2/3`, the invalid run's id and `markers`. A fourth, valid run added, start 11:30 · passes, and p3's new run is the fourth.
- P6. four valid seen new runs, start 11:00 to 11:03 · `pairs` · the first three are used.
- P7. BASE to step 4, a criteria page then changed · `pairs` · exit 1, `E_LOCK_CHANGED`, naming the page.
- P8. BASE to step 5 · `pairs` again · exit 1, `E_EXISTS`; the key unchanged.
- P9. BASE to step 2 · `pairs` · exit 1, `E_NO_ROUND`.
- P10, a lost round gets no judge. BASE to step 4, and beside it two more new runs, both unfinished: one seen, start 11:30, one unseen, start 11:31 (last timestamps 11:35:00 and 11:36:00) · `pairs` at 12:00 · exit 1, `E_LOST`, naming both ids; no `judges/` folder, `pairs` in the key still `{}`. With the first of them only · passes.
- P11, no pairs while a run may still be going. P10's two runs · `pairs` at 11:45:59 · exit 1, `E_RUNNING`, naming the unseen run and not the seen one; no `judges/` folder. At 11:46:00 · `E_LOST`. The seen one only, `pairs` at 11:40 · `E_RUNNING`.
- P12, the cap holds runs, never judges. BASE with `init --cap 65.20` to step 4 (cost 30 + 27 + 4 + 4.2 = $65.20, no run due) · `brief` · `DUE none`; `pairs` · passes, four `PROMPT` lines; `brief` · the four judges. The judges of step 6, but judge 1 with a score of 10.5 (cost $65.60) · `brief` · the line of judge 1 only. BASE with that cap to step 7 · `offer` as in V1. BASE with that cap to step 4, but the third seen new run unfinished (cost the same) · `brief` · exit 1, `E_CAP`, the detail with `$65.20` twice: a run is due.
- P13, the same at `pairs`. N4 up to its round-2 runs, then the first unseen old run's transcript cut before its last line; or its result become `Another text.` · `pairs` · each exit 1, `E_JUDGED_CHANGED`, naming that run's id, the detail with `close`; no `judges/2/` folder. BASE to step 5, the first seen old run cut so · `pairs` · `E_JUDGED_CHANGED`, not `E_EXISTS`.

**Verdict (V)** (BASE with the named change; all other scores 8 and winners `tie`)

- V1, both cold limits touched exactly. BASE (cold equals raw) · seen cold 10 to 9 (exactly 0.90 × 10), unseen 2.00 to 2.10 (exactly 1.05 × 2) · outcome `offer`, title `same quality, cheaper`, gain `certain`, `lostBy` null; of the seen new side `dollars` and `coldDollars` `[9,9,9]`, `median` and `coldMedian` 9; means 8 and 8; pairs 0, 0, ties 3 and 2; `loopCost` runs 10, judges 4, dollars **65.600000** (30 + 27 + 4 + 4.2 + 0.4); `offer` 16 characters of `0-9a-f`; first line of `verdict.md` `OUTCOME offer — same quality, cheaper — gain certain`, its dollars row `| dollars | 10.00 | 9.00 | -10.0 % | 2.00 | 2.10 | +5.0 % |`, the cold dollars row the same figures, and the `DECIDED BY` line once, after an empty line under the table, then the lines `PAIR p1 old <id> new <id>` with the first seen run of each side, `OFFER <offer>` with the id of `verdict.json`, and `LOOP COST $65.60 (10 runs, 4 judges, all rounds; the session's own reading and writing is not in it)`, and no `WARNING` (the unseen dollars rose by exactly 5 %); `rules` as in §4.8.
- V2, one millionth above on the seen job. Each seen new run with a one-millionth child: cold 9.000001 (limit 9.000000) · `no gain`, gain `none`, title null.
- V3, one millionth above on the unseen job. Each unseen new run with a one-millionth child: cold 2.100001 (limit 2.100000) · `no gain`.
- V4, cold decides, not raw. Seen new runs output 80,000 and read 50,000: raw 8.05 (8 + 0.05), cold 9.00 (8 + 1) · `offer`, gain `certain`. Read 50,001: raw 8.050001, cold 9.000020 (8 + 1.000020) · `no gain`, though raw fell by 19.5 %.
- V5, children count. Seen new runs $8.00 each, two of them with an `m-kid` child of output 250,000 ($2.50): totals 8.00, 10.50, 10.50 · new median 10.50, `no gain`.
- V6, median, not mean. Seen old 10, 10, 40; seen new 9.50 each · medians 10 and 9.50, `no gain`.
- V7, certain and probable. Seen old 10, 12, 14; seen new 8, 9, 10 · `offer`, `probable` (10 is not below 10). Seen new 8, 9, 9.99 · `certain`.
- V8, the 0.25 limit. In every seen pair, both judges: new plain 7, else 8: new mean 7.75 · holds, `offer`. New plain 6.9: 7.725 · `lost`, `lostBy` `quality`, gain still `certain`; first line of `verdict.md` `OUTCOME lost — by quality`. (An unweighted mean would call 7.5 lost in the first.)
- V9, better. Seen new plain 9: mean 8.25 · title `same quality, cheaper`. Plain 9.1: 8.275 · `better and cheaper`.
- V10, won pairs. Winners by both judges: p1 new, p2 old, p3 tie · holds. p1 new, p2 old, p3 old, all scores equal · pairsOld 2, pairsNew 1, `lost`.
- V11, split votes. p1: judge 1 new, judge 2 old; p2: judge 1 old, judge 2 tie; p3: both old · `to` is `tie`, `tie`, `old`.
- V12, a judge who always likes A. Both judges answer `A` in every pair · every pair is a tie.
- V13, the unseen job alone. Both judges give p4 and p5 to old, all scores equal · seen holds, unseen does not, `lost`.
- V14, quality before cost. V13 with seen new $9.0001 · `lost`, not `no gain`; gain `none`.
- V15, the unseen job stays closed. V13 with a wrong statement in p4 (`in` the new side, quote `UNSEEN-SECRET quote`) and one in p1 on the new side (quote `Result of seen run 4.`, why `made up`) and one in p2 on the new side (quote `never written`, why `also`) · `next.md` contains `Seen reason p1 1.`, `Seen reason p3 2.` and the whole lines `WRONG new "Result of seen run 4.": made up` and `WRONG new "never written": also (quote not found in the result)`; `next.md` has, after the last line of p3, the lines `CLOSING 1 Seen closing 1.` and `CLOSING 2 Seen closing 2.`; `UNSEEN-SECRET` is in none of `verdict.json`, `verdict.md`, `next.md`, stdout; `next.md` has the lines `| true | 8.00 | 8.00 |`, `| plain | 8.00 | 8.00 |` and `UNSEEN quality not held`.
- V16. V1 with the wrong statement in p1 of V15 · outcome `offer` and the statement is in `next.md`.
- V17, the lock. BASE to step 6, a criteria page then changed by one space · exit 1, `E_LOCK_CHANGED`. BASE with `lock.json`'s `at` set to `2027-01-01T09:00:00.001Z`, a millisecond after the first old run's start, before step 7 · exit 1, `E_LOCK_LATE`. Set to `2027-01-01T09:00:00.000Z` · passes.
- V18. V17's second, but the earliest run an invalid old one, start 08:59, and `at` 08:59:30 · exit 1, `E_LOCK_LATE`, naming it.
- V19. BASE to step 6, then a paired seen new run's transcript cut before its last line · `verdict` · exit 1, `E_RUNS`, naming its id.
- V20, replies. Judge 1 alone changed, one at a time: score 10.5; score `"8"`; a criterion missing; a criterion too many; winner `C`; p3 missing; p1 twice; p4 there too, a full item; `wrong` with an empty quote; text after the JSON · each exit 1, `E_REPLY`, naming judge 1 and `form` (the last: `json`); no `verdict.json`. Scores 0 and 10 · accepted. The JSON in a ```` ```json ```` fence · accepted. No judge 2 · exit 1, naming judge 2 and `no reply`.
- V21. V20's first, and a second judge 1 with the same prompt, start 12:30, valid · passes with the second's reply; `loopCost` judges 5, dollars 65.700000.
- V22. BASE to step 4 · `verdict` · exit 1, `E_NO_PAIRS`.
- V23, warnings. BASE with judge 2 of model `m-run`, one paired seen new run with two calls more, each a Read of `T/skills/demo/SKILL.md` (`touchedLive` 2, valid), and judge 1 naming new the winner of p1 with new true 7 and old true 8 · the three warnings, worded and ordered as in §5.7; the outcome is computed all the same: seen `meanNew` 7.875 ((5 × 8 + 7.25) / 6), p1 a tie, `offer`.
- V24, marks. BASE to step 6; the `Never shout.` line removed from the copy and that file's sha256 in `key.json` set to match · exit 1, `E_MARKS`; no `verdict.json`.
- V25, invalid runs are shown. P5's second form carried through to `verdict` · `invalid.new` holds the marker-less run with `["markers"]`; `verdict.md` has its `INVALID` line; its cost is in `loopCost` (runs 11, judges 4, dollars 74.600000).
- V26. BASE · `verdict` twice · the same `verdict.json`, `at` apart when the clock differs.
- V27, raw dollars must fall too. Seen old runs output 80,000 and read 100,000: raw 8.10 (8 + 0.10), cold 10.00 (8 + 2). Seen new runs output 81,000: raw and cold 8.10, so cold fell by 19 % and raw not at all · `no gain`. Output 80,999: 8.0999 · `offer`, gain `certain`.
- V28, the unseen job on cold dollars. Unseen old runs output 10,000 and read 50,000: raw 1.05 (1 + 0.05), cold 2.00 (1 + 1) · `offer`: cold 2.00 to 2.10, though raw doubled, which the one warning says: `unseen: the dollars row rose by more than 5 %, 1.05 to 2.10; the cold dollars row did not`. BASE's unseen old runs ($2.00), and unseen new runs output 11,000 and read 50,000: raw 1.15, cold 2.10 (1.10 + 1) · `offer`. Read 50,001: raw 1.150001, cold 2.100020 (1.10 + 1.000020) · `no gain`, though raw fell.
- V29, certain and probable on cold dollars. Seen old 10, 12, 14; seen new output 80,000 each, the third also read 100,000: raw 8, 8, 8.10, cold 8, 8, 10.00 · `probable` (raw alone would say certain). Read 99,999: cold 9.999980 (8 + 1.999980) · `certain`. Seen old first run output 80,000 and read 100,000 (raw 8.10, cold 10.00), then 12, 14; seen new 8.50 each · `certain` (raw alone would say probable: 8.50 is not below 8.10).
- V30, better at the same cost: the mean. Seen new runs output 100,000: $10.00, as the old. Both judges name new in p1, and in every seen pair give new plain 9: mean 8.25, exactly 0.25 above · `no gain`. Plain 9.1: 8.275 · `offer`, title `better, same cost`, gain `none`; pairsNew 1, pairsOld 0; first line of `verdict.md` `OUTCOME offer — better, same cost — gain none`.
- V31, better: the pairs. V30's second without any winner: 0 to 0 · `no gain`. With p1 to new and p2 to old by both judges: 1 to 1 · `no gain`. With new named in p1 by judge 1 alone: 0 to 0 · `no gain`.
- V32, the same cost. V30's second with seen new runs output 105,000: 10.50, exactly 1.05 × 10 · `offer`, `better, same cost`. The same runs each with a one-millionth child: 10.500001 · `no gain`. V30's second (unseen 2.10, exactly 1.05 × 2) with the unseen new runs of V3: 2.100001 · `no gain`.
- V33, the same cost is cold too. V30's second with seen new runs that also read 25,000: raw 10.025, cold 10.50 (10 + 0.50) · `offer`, `better, same cost`. Read 25,001: raw 10.025001, cold 10.500020 (10 + 0.500020) · `no gain`, though raw rose by 0.3 %. V30's second with the seen old runs of V27 (raw 8.10, cold 10.00) · `offer`, `better, same cost`, though raw rose by 23.5 %, with the one warning `seen: the dollars row rose by more than 5 %, 8.10 to 10.00; the cold dollars row did not`.
- V34, the order of the outcomes. The judges of V30's second on BASE's runs ($9.00) · `better and cheaper`, gain `certain`: a gain goes first. V30's second with both judges giving p4 and p5 to old · `lost`, `lostBy` `quality`. V30's costs, with new named by both judges in p4 and given plain 10 in p4 and p5, every seen score 8 and no seen winner · `no gain`: only the seen job makes a result better.
- V35, one unfinished new run does not lose the round. BASE with three more seen new runs: start 11:03, unfinished; 11:04 and 11:05, finished without `=== RUN NOTES ===` · `offer` as in V1, `lostBy` null; `invalid.new` holds the three, in this order, with `["unfinished"]`, `["markers"]`, `["markers"]`; `loopCost` runs 13, dollars 92.600000 (65.6 + 3 × 9).
- V36, two lose it. BASE to step 3, then only two seen new runs, both unfinished, output 90,000 each: `u1`, start 11:00, three calls, Read of its side's `SKILL.md`, Read and an Agent call that opens an `m-kid` child with two calls and no usage, from 11:03 to 11:04; `u2`, start 11:01, one call. No `pairs`, no judge · `verdict` at 13:00 · exit 0; `verdict.json`: outcome `lost`, `lostBy` `unfinished runs`, title null, gain `none`, `offer` null, `jobs` null, `warnings` `[]`, `invalid.new` `u1` and `u2` with `["unfinished"]`, `loopCost` runs 5, judges 0, dollars **48.000000** (30 + 9 + 9). `verdict.md` and stdout are the five lines `OUTCOME lost — by unfinished runs`, an empty one, `LOOP COST $48.00 (5 runs, 0 judges, all rounds; the session's own reading and writing is not in it)`, `INVALID u1 seen new: unfinished`, `INVALID u2 seen new: unfinished`. `next.md` is the four lines `# Round 2: work list`, `OUTCOME lost — by unfinished runs`, `UNFINISHED u1 seen: last action 3.2`, `UNFINISHED u2 seen: last action 1`. With `u2` making no call · its line ends `last action none`.
- V37, whatever else is true. BASE to step 6 (nothing lost, pairs drawn, four valid judges), then P10's two unfinished runs, the seen one of output 90,000, the unseen one of 21,000, and one space added to `jobs/seen/criteria.md` · `verdict` · exit 0, `lost` by `unfinished runs`, `jobs` null; `loopCost` runs 12, judges 4, dollars **76.700000** (65.6 + 9 + 2.1); `next.md` names the seen run with `last action 1` and of the unseen one says `UNFINISHED <its id> unseen` and no more; no `Seen reason` in it.
- V38, the old side's decide nothing. BASE with two more seen old runs, both unfinished, start 09:03 and 09:04 · `offer` as in V1, `lostBy` null; `invalid.old` holds the two; `verdict.md` has their two `INVALID` lines, `<id> seen old: unfinished`; `loopCost` runs 12, dollars 85.600000 (65.6 + 2 × 10).
- V39, runs completed after all. V36, then both transcripts completed (`end_turn`) · `verdict` · exit 1, `E_NO_PAIRS`: the count is made anew from the transcripts.
- V40, stopped or still going. V36's loop, where the last timestamps are 11:05:00 (`u1`) and 11:06:00 (`u2`) · `verdict` at 11:15:59, 9 min 59 s after `u2`'s · exit 1, `E_RUNNING`, naming `u2` and not `u1`; no `verdict.json`. At 11:16:00, exactly 10 minutes · exit 0, `lost` by `unfinished runs`.
- V41, one is enough to wait for. BASE to step 6, and one more seen new run, unfinished, start 12:50, last timestamp 12:55:00 · `verdict` at 13:00 · exit 1, `E_RUNNING`, naming its id; no `verdict.json`. At 13:05:00 · `offer`, the run in `invalid.new`. The same run with its own last timestamp 12:51:00, waiting for an `m-kid` child whose last is 12:55:00 · `verdict` at 13:04:59 · `E_RUNNING`, naming the run; at 13:05:00 · `offer`. The unfinished run a seen old one instead · `verdict` at 13:00 · `offer`.
- V42, a judge too. BASE to step 6, but judge 2 is unfinished, start 12:50, last timestamp 12:55:00 · `verdict` at 13:00 · exit 1, `E_RUNNING`, naming its id. At 13:05:00 · exit 1, `E_REPLY`, naming judge 2 and `unfinished`.
- V43, a result replaced after the packets. BASE to step 6, then `Result of seen run 4.` in the first seen new run's transcript becomes `Another text.` · `verdict` · exit 1, `E_JUDGED_CHANGED`, naming the run's id; no `verdict.json`. The notes of that run changed instead · passes.
- V44, a packet or a brief replaced. BASE to step 6, one at a time: one letter changed in `judges/1/1/p1.md`; in `judges/1/4/p5.md`; one space added to `judges/1/2/brief.md`; `judges/1/3/p4.md` taken away · each exit 1, `E_JUDGED_CHANGED`, naming that path; no `verdict.json`.
- V45, the order turned round. V8's second, a lost round, but before `verdict` `judge1A` and `judge2A` of p1, p2 and p3 are exchanged in `key.json` · exit 1, `E_JUDGED_CHANGED`, naming `judges/1/1/p1.md`; no `verdict.json`. (Without the rule this loss is told as `better and cheaper`.)
- V46. BASE to step 6, `jobs/seen/job.md` then changed · `verdict` · exit 1, `E_JOB_CHANGED`, naming it; no `verdict.json`.
- V47, a finished run whose helper still works. BASE to step 6, and the first seen new run, finished at 11:05, has an `m-kid` child without usage, unfinished, start 12:50, last timestamp 12:55:00 · `verdict` at 13:04:59 · exit 1, `E_RUNNING`, naming the run and not the child; at 13:05:00 · `offer`. The same child under judge 2 instead · `E_RUNNING`, naming judge 2's id; at 13:05:00 · `offer`. Under a seen old run instead · `verdict` at 13:00 · `offer`.
- V48, the exact limit of the fall. Every unseen run $0.000100 (output 1). Seen old runs of 385 micro-dollars (0.90 × 385 = 346.5): seen new runs of 347 · `offer`, `same quality, cheaper`, seen `coldMedian` 0.000385 and 0.000347; of 348 · `no gain`. Seen old runs of 384 (345.6): new 346 · `offer`; new 347 · `no gain`.
- V49, the exact limit of the rise. BASE's seen runs; unseen old runs of 130 micro-dollars (1.05 × 130 = 136.5): unseen new runs of 137 · `offer`; of 138 · `no gain`. Unseen old runs of 129 (135.45): new 135 · `offer`; new 136 · `no gain`. Unseen old runs of 130 and 131: `coldMedian` 0.000131 (130.5, the half up; its limit 137.55): new 138 · `offer`; new 139 · `no gain`.
- V50, the same cost, exactly. V30's judges (new named by both in p1, new plain 9.1), every unseen run $0.000100, seen old runs of 130 micro-dollars: seen new runs of 137 · `offer`, `better, same cost`; of 138 · `no gain`.
- V51, a millionth of a point. V8's first, but judge 1 gives new plain 6.999976 in p1: mean 7.749999 · `lost`, `lostBy` `quality`. V9's first (plain 9, mean 8.25), but judge 1 gives new plain 9.000024 in p1: mean 8.250001 · `better and cheaper`.
- V52, cheaper over both jobs. Seen as in BASE, 10 to 9; unseen old output 1,000,000 ($100.00), unseen new 1,050,000 ($105.00), exactly at its limit · `no gain`, gain `none`: 110 to 114. Unseen old 200,000 ($20.00), new 210,000 ($21.00): 30.00 to 30.00 · `no gain`. New 209,999: 29.999900 · `offer`, gain `certain`. The second with V30's judges · `offer`, `better, same cost`, gain `none`.
- V53, the row that rose. Unseen old runs output 10,000 and read 50,000 (raw 1.05, cold 2.00); unseen new output 11,026: raw and cold 1.1026, above 1.05 × 1.05 = 1.1025 · `offer`, the one warning `unseen: the dollars row rose by more than 5 %, 1.05 to 1.10; the cold dollars row did not`, in `verdict.json` and as a `WARNING` line. Output 11,025 · `offer`, `warnings` `[]`. The first with seen new runs output 90,100 ($9.01) · `no gain`, `warnings` `[]`: only an offer carries it.
- V54, the offer's id. BASE · `offer` is what the test computes from §4.9 with `key.json`, `lock.json`, `loop.json`, the records and the judges' replies as it wrote them (Node's `crypto`, no code of the tool). `verdict` again at 13:30 · the same id. A fourth seen old run added, valid, start 13:05, and `verdict` again · the same id, `loopCost` runs 11. V2 and V8's second · `offer` null and no `OFFER` line in `verdict.md`.
- V55, the id is of this result. BASE, its id noted; then each change alone, followed by `verdict`, gives another id, and undoing it the first one: judge 2's reasons for p1 are `Other words.` (the outcome unchanged); the first seen new run's output is 89,999. Two loops of one skill, made with `--loop` in two folders and carried through BASE with the same agent texts · two ids.
- V56, `--check`. BASE · `verdict --loop L --check` at 14:00 · exit 0, stdout exactly `SAME <offer id>` and a newline, no file of the workspace changed, `runs/` included (names, bytes, times of writing). V2 · `SAME no gain`; V8's second and V36 · `SAME lost`. BASE to step 6 · exit 1, `E_NO_VERDICT`. The flag before `--loop L` · the same as after it.
- V57, `--check` when something differs. BASE, one at a time: `gain` in the stored `verdict.json` set to `probable` · exit 1, `E_VERDICT_DIFFERS`, naming `gain`; V54's fourth old run added · the same code, naming `loopCost`, and after a new `verdict` `SAME` with the first id; judge 2's reasons changed as in V55 · the same code, naming `offer`. V43's change · `E_JUDGED_CHANGED`; a line changed in the copy · `E_SIDE_CHANGED`. In all of them no file changed by `--check`.
- V58, exactly the criteria. Judge 1 alone changed, one at a time, in p1: `scores.A` and `scores.B` each the one key `"plain,true"`; the key `True` in place of `true`; the key `"true "`, with a space, in place of `true`; the same criteria in the other order, `plain` first. The first three · exit 1, `E_REPLY`, naming judge 1 and `form`; the last · accepted. `pairs` with one item, its `pair` `"p1,p2,p3"` · `E_REPLY`, `form`. Judge 3 with a score of 10.5 · `E_REPLY`, naming judge 3 and `form`.
- V59, no closing. BASE, judge 1's closing only spaces, judge 2's `Two` newline `lines.` · `next.md` has no line that begins `CLOSING 1`, and the line `CLOSING 2 Two lines.`
- V60, the same at `verdict`. BASE to step 6, then the first seen old run's transcript cut before its last line; or its result become `Another text.` · `verdict` · each exit 1, `E_JUDGED_CHANGED`, not `E_RUNS`, naming that run's id, the detail with `close`; no `verdict.json`. N4 up to its round-2 runs, that run cut so, no `pairs` in round 2 · `E_JUDGED_CHANGED`, not `E_NO_PAIRS`. BASE to step 6 with that run cut so and P10's two unfinished new runs · `verdict` at 13:00 · exit 0, `lost` by `unfinished runs`.

**Marks (K)** (BASE to `round` of step 3, `tool.sh` left as it is, the copy then changed as said; then `marks`)

- K1. a new page `more.md` holding the `Never shout. …` line, which is taken out of `SKILL.md`, and there the new last line `See more.md.` · passes: moved, not lost; `missing`, `extra`, `unreached` and `reworded` `[]`; `linesNotFound` 0.
- K2. one of the two `alpha` marks removed · exit 1, `E_MARKS`; `missing` `[{"id":"alpha-2026-01-01","old":2,"copy":1}]`; `reworded` `[{"id":"alpha-2026-01-01","file":"SKILL.md","line":8}]` when it is the first of the two that went, its line otherwise kept; stdout ends `MARKS fail`; `marks.json` written with `pass` false.
- K3. the mark present only in `notes.txt` · exit 1: marks count in `.md` files.
- K4. description `Use when a demo is wanted now.` · exit 1; `description` false, `name` true. Name `demo2` · `name` false. A new frontmatter key `model: x` beside them · passes.
- K5. `Say it plainly.` becomes `Say it clearly.`, its mark kept; `Then read` and `the answer.` joined into one line · passes; `linesNotFound` 1; `reworded` `[{"id":"alpha-2026-01-01","file":"SKILL.md","line":8}]` and in stdout, before `LINES not found 1`, `REWORDED alpha-2026-01-01 SKILL.md:8`; `lines-not-found.md` is the one line `SKILL.md:8: Say it plainly. <!-- CEO-OK: alpha-2026-01-01 -->`.
- K6. a mark `gamma-2026-01-03` added · passes; listed in `extra` with old 0, copy 1.
- K7. round 0 · exit 1, `E_NO_ROUND`.
- K8, a ruling nobody is led to. K1 without the line `See more.md.` · exit 1, `E_MARKS`, naming `beta-2026-01-02` and `more.md`; `missing` `[]`, `unreached` `[{"id":"beta-2026-01-02","pages":["more.md"]}]`, `linesNotFound` 0; stdout has `UNREACHED beta-2026-01-02 in more.md` and ends `MARKS fail`. `brief` on the same copy, `tool.sh` changed · exit 1, `E_MARKS`; the copy not sealed.
- K9, the way to a page. The `Never shout. …` line taken out of `SKILL.md` and put into `pages/b.md`. `SKILL.md` names `pages/a.md`, and `pages/a.md` holds `See b.md.` · passes. `SKILL.md` names only `b.md` · exit 1, `unreached`. `pages/a.md` names `pages/b.md`, and nothing names `pages/a.md` · exit 1.
- K10, a whole name. K8's copy with one last line in `SKILL.md`: `See my-more.md.`; `See more.md.bak.`; `See More.md.` · each exit 1, `unreached`. `Open ./more.md`; `(.claude/skills/demo/more.md)`; `See more.md, then go on.` · each passes.
- K11, one reached page is enough. The first `alpha` line stays in `SKILL.md`, the second moves to a page `more.md` that nothing names · passes, `unreached` `[]`.

**Install (I)** (BASE through step 7, an offer)

- I1. the copy also has a new page `more.md`, and lacks nothing · `install --ledger-id demo-yes-2027-01-01` · the live `tool.sh` prints `new` and is executable; `more.md` is there; stdout `WROTE` for these two only (`SKILL.md` is equal), then `INSTALLED`; `loop.json` closed, why `installed`, with the id; `git status` in S2's repository shows the two paths changed and no new commit.
- I2. *Withdrawn 2026-12-24*: a copy without a file of the old side is refused at its seal (B13), so none comes to `install`.
- I3. id `nothing-2027`; id `_doc`; id `toString` · each exit 1, `E_LEDGER`, naming the id; the live folder unchanged.
- I4. the live `SKILL.md` changed after `init`; a file added to the live folder; a live file removed · each exit 1, `E_LIVE_CHANGED`, naming the file; nothing written. A `__pycache__/z.pyc` added · passes.
- I5. outcome `no gain` (V2); outcome `lost` (V8's second; V36); an offer in round 1 followed by `round` · each exit 1, `E_NO_OFFER`, naming `no gain`, `lost`, `lost`, `none`. The offer `better, same cost` (V30's second) · installs.
- I6. a line changed in the copy after the verdict · exit 1, `E_SIDE_CHANGED`: what is installed is what was measured.
- I7. `--ledger-id` left out · exit 2.
- I8, the entry names the skill. The ledger also has, under the id `bare-yes`, `{ "date": "2027-01-01", "what": "It is installed.", "verbatim": "evet" }` · exit 1, `E_LEDGER`, naming `bare-yes` and `demo`; the live folder unchanged. The same value under the id `demo-bare` · exit 1, `E_LEDGER`: the id is not a value. The same entry with `"verbatim": { "tr": "demo kurulsun" }` · installs.
- I9, the entry's date (verdict 2027-01-01). The fixture's entry under the id `demo-evet`, with `date` `2026-12-31`; without `date`; with `date` `1 January 2027` · each exit 1, `E_LEDGER`, naming the id and `2027-01-01`; the live folder unchanged. `2027-01-01` · installs (I1). `2027-01-02` · installs.
- I10, the date is the local one. Step 7's `verdict` at 2027-01-01T22:30:00Z, it and `install` with `TZ=Europe/Istanbul` (there 01:30 on 2027-01-02): I9's entry dated `2027-01-01` · exit 1, `E_LEDGER`, naming `2027-01-02`. Dated `2027-01-02` · installs.

## 9. Acceptance on the real evidence

**The figures.** The first loop's transcripts, read only. With `D=~/.claude/projects/-home-dxb-DxB-Global-OS/6c385860-df16-4fb4-8253-dd104d9c0710/subagents`, `node loop.mjs measure --transcript $D/agent-<id>.jsonl`, with the door's own `prices.json`, must print these figures. They were counted on 2026-12-24 by two separate scripts, neither of them this tool. "Own / with children" where the two differ.

| run | id | responses | input | write5m | read | output | starting load | actions | refusals | minutes | dollars | cold dollars |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| old 1 | `ab657b397a09b7fd8` | 48 | 102 | 247,711 | 7,127,853 | 46,898 | 36,369 | 72 | 2 | 13.97 | 5.779417 | 5.779417 |
| old 2 | `abbacbf07aea50894` | 33 | 66 | 226,081 | 4,194,273 | 42,802 | 36,369 | 68 | 3 | 11.75 | 4.812273 | 4.812273 |
| old 3 | `a7d907026d98ff239` | 32 | 66 | 203,224 | 4,670,644 | 45,567 | 36,369 | 59 / 104 | 2 / 4 | 10.89 | 4.789577 / 5.719200 | 5.145973 / 6.075597 |
| its child | `adabcc621a729cf73` | 14 | 28 | 200,933 | 1,696,046 | 25,763 | 22,066 | 45 | 2 | 3.18 | 0.929623 | 0.929623 |
| new 1 | `ab74c605ee3daf827` | 16 | 34 | 174,965 | 1,607,540 | 29,840 | 36,342 | 36 | 0 | 8.52 | 3.265030 | 3.265030 |
| new 2 | `af7c0c581d98a03d3` | 19 | 40 | 140,380 | 2,038,450 | 30,686 | 36,342 | 38 | 0 | 8.42 | 3.039250 | 3.518774 |
| new 3 | `a570c3d9974936a33` | 15 | 32 | 141,246 | 1,473,894 | 37,273 | 36,342 | 41 | 0 | 9.33 | 3.198415 | 3.677939 |

A last digit may differ by one where a total adds two rounded figures. In all of them `write1h` and `searches` are 0, `finished` is true, `models` is `["claude-fable-5-2"]` and `efforts` `["high"]` (the child: `["claude-sonnet-5-6"]`, `["medium"]`), and `markers` is false: that loop used other markers. For the same reason `result` on any of them must exit 1 with `E_MARKER`. `actions` on old 3 must end with `ACTIONS	59	104` and `REFUSALS	2	4`, with the child's 45 calls under the call that opened it. The two judges, `aafb819b3a6029cc4` and `aed250b1df80ea652`: 0.380287 and 0.362586 dollars, 8 and 7 actions.

**The time of filing.** Against the real projects folder, `measure --loop` must end within 10 seconds, because every command that files does this first. A throw-away loop shows it; its briefs come in pairs, so it has six, the smallest number not below five. The three old runs that `round` asks for are written by hand into a projects folder of the trial's own; the measuring then looks through the real folder, which is only read:

```bash
N="/home/dxb/DxB Global OS/.claude/skills/dxb-skill-loop/loop.mjs"; A=$(mktemp -d)
export DXB_SKILL_LOOP_ROOT="$A/loops" DXB_SKILLS_DIR="$A/skills" DXB_PROJECTS_DIR="$A/projects"
S="$A/projects/p/s/subagents"; mkdir -p "$A/skills/demo" "$S"
printf -- '---\nname: demo\ndescription: Use when a demo is wanted.\n---\n\n# Demo\n' > "$A/skills/demo/SKILL.md"
L=$(node "$N" init --skill demo --model claude-fable-5-2 --effort high | sed -n 's/^LOOP //p')
for j in seen unseen; do echo "Do the $j job." > "$L/jobs/$j/job.md"
  printf '# Measure\n\n## true · weight 1\n\nNothing wrong.\n' > "$L/jobs/$j/criteria.md"; done
node "$N" lock --loop "$L"; P=$(node "$N" brief --loop "$L" | cut -f5); O=$(ls -d "$L"/sides/*)
M='"effort":"high","message":{"model":"claude-fable-5-2","usage":{}'
for i in 1 2 3; do { printf '{"type":"user","timestamp":"2027-01-01T09:00:00Z","message":{"content":"%s"}}\n' "$P"
  printf '{"type":"assistant","timestamp":"2027-01-01T09:01:00Z",%s,"id":"a","stop_reason":"tool_use","content":[{"type":"tool_use","id":"t","name":"Read","input":{"file_path":"%s/SKILL.md"}}]}}\n' "$M" "$O"
  printf '{"type":"assistant","timestamp":"2027-01-01T09:05:00Z",%s,"id":"b","stop_reason":"end_turn","content":[{"type":"text","text":"=== RESULT ===\\nx\\n=== RUN NOTES ===\\nnone"}]}}\n' "$M"
  } > "$S/agent-run$i.jsonl"; done
for n in 1 2; do C=$(node "$N" round --loop "$L" | sed -n 's/^COPY //p'); echo "Line $n." >> "$C/SKILL.md"
  node "$N" brief --loop "$L"; echo '{}' > "$L/rounds/$n/verdict.json"; done
ls "$L/briefs" | wc -l; ls ~/.claude/projects/*/*/subagents/agent-*.jsonl | wc -l
time node "$N" measure --loop "$L" --projects ~/.claude/projects
```

After what `lock` and the two `brief` print, it must print `6`, then the number of transcripts searched (776 on 2026-12-24), then nothing from `measure` (no agent of the real folder was given these briefs), exit 0, and a `real` time under 10 seconds.

## 10. Not in this piece

A results page or dashboard (a surface for his eye is designed first, through `dxb-surface`). A schedule that starts loops by itself. Tuning a skill's description. Measuring the spend of judges run through another client. Any edit to `skill-creator` or to another skill. Not measured by the tool, and said in every report: the session's own reading and writing in the loop, and the tokens a web search spends inside the search tool (the transcript does not carry them; only the search fee is counted). Not enforced by the tool: where a correcting hand or a run may read and write on the machine; the tool cannot wall in an agent that the session starts. Nor does it see a judge that reaches the loop's folder without its path standing in the call (from `~`, a variable set elsewhere, a search).

## 11. Amendment after the audit, 2026-12-24

The rules stand in their sections above; this table says where, and which cases they touch. A case named here as changed keeps its id. `install` (§5.10) is a piece of its own and is not amended.

| decision no. | sections changed | cases changed | cases new | cases withdrawn |
|---|---|---|---|---|
| 1, the measure before the first run | 5.2, 5.6, 5.7, 7 | B6, L2, L3, V17, V18 | B15 | |
| 2, what the judges saw | 4.4, 5.2, 5.6, 5.7 | S1, P1 | V43, V44, V45, V46 | |
| 3, a judge sees one job | 2, 4.4, 4.6, 4.7, 4.8, 5.3, 5.6, 5.7, 6, 7 | F11, N5, P1, P2, P3, V1, V15, V20, V21, V25, V35, V37, V38 | V59 | |
| 4, `looked` | 5.3, 10 | | F15 | |
| 5, `result` on the unseen job | 5.4, 5.5, 10 | | A5, R5 | |
| 6, a run counts once | 3, 5.3, 5.4 | M12 | M14, F12, F13, F14, V47 | |
| 7, exactly the criteria | 4.7 | | V58 | |
| 8, exact limits | 3, 6, 7 | | M15, V48, V49, V50, V51 | |
| 9, `unopened` | 5.3, 7 | F1 | F16 | |
| 10, the copy is the folder that will stand | 4.4, 5.1, 5.2, 5.3 | F8 | S7, B13, B14 | I2 |
| 11, marks reached and reworded | 5.9 | K1, K2, K5 | K8, K9, K10, K11 | |
| 12, cheaper over both jobs | 4.8, 5.7, 6 | V28, V33 | V52, V53 | |
| 13, what the session needs | 4.3, 5.1, 5.2, 5.6, 5.7, 6 | S1, V1 | X5, S8, B16, B17, N7 | |
| 14, the seam for `install` | 1, 4.8, 4.9, 5.7 | V1, V36 | X5, V54, V55, V56, V57 | |
| 15, the cap holds runs, never judges | 5.1, 5.2, 5.6, 6 | | P12 | |
| 16, a leak caught while the page can be corrected | 5.2, 5.6 | P4 | L5, B18 | |
| 17, a fixed old run that no longer counts | 5.2, 5.6, 5.7 | | B19, P13, V60 | |
| the corrected fixture: a result does not name its side | 7 | F1, P1, V15 | | |

Every file of `tools/tests/skill-loop/` changes:

| file | cases |
|---|---|
| `workspace.ts`, `fixtures.ts`, `verdict-helpers.ts` | the fixtures of §7: `lock` in step 1; a run's first call; results that name no side; four judges and their closings; `rawRiseWarns` in `rules`. `round` files under `runs/` from round 0 too, `verdict --check` never does. A folder with links must be compared without following them |
| `calling.test.ts` | X5 |
| `snapshot.test.ts` | S1, S7, S8 |
| `brief.test.ts` | B6, B13, B14, B15, B16, B17, B18, B19 |
| `measure.test.ts` | M12, M14, M15 |
| `filing.test.ts` | F1, F8, F11, F12, F13, F14, F15, F16; in F2, F4, F6, F7 the runs whose calls the test sets must open their skill first |
| `actions.test.ts` | A5; in A3 the first line of a loop's run is now the Read of its `SKILL.md` |
| `result.test.ts` | R5 |
| `lock.test.ts` | L2, L3, L5 |
| `rounds.test.ts` | N5, N7 |
| `pairs.test.ts` | P1, P2, P3, P4, P12, P13 |
| `verdict.test.ts` | V15, V17, V18, V20, V21, V25, V35, V36, V37, V38, V43, V44, V45, V46, V47, V54, V55, V56, V57, V58, V59, V60; V16 with V15's new quotation |
| `verdict-cost.test.ts` | V1, V28, V33, V48, V49, V50, V51, V52, V53 |
| `marks.test.ts` | K1, K2, K5, K8, K9, K10, K11; K3, K4 and K6 compare a `marks.json` that now also has `unreached` and `reworded`, both `[]` there |
| `install.test.ts` | I2 |
