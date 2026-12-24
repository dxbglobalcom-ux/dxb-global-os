# Contract: `install`, the step that puts a corrected skill in the place of a live one

2026-12-24, corrected the same day after its blind reading. Amended on 2026-12-24 after the audit of its build by three: section K says what changed and which cases that touched. This page replaces §5.10 of [CONTRACT.md](CONTRACT.md) and the cases I1 to I10 of its §8, and adds one refusal to the commands that write (C2). A `§` with a number (§4.9, §5.7) is a section of that page; the sections of this one are A to K. A test author needs this page and the sections it names, never the code.

Contents: A what it is for · B words · C refusals before anything is written · D the ledger entry · E the install · F when something goes wrong after the claim, and `--restore` · G what stays open · H fixtures · I cases · J what changes in the main contract · K what the audit changed.

## A. What it is for

`install --loop <dir> --ledger-id <id>` · `install --loop <dir> --restore`

1. A loop has ended in an offer: a corrected copy of a live skill, measured and judged against the skill as it stood.
2. He was told, and said yes to that offer. His yes stands in the approvals ledger and names the offer by its id.
3. `install` proves anew that the offer is what the records say, that the yes is to this offer, and that the live skill is still the one the copy was measured against.
4. Then it puts the copy's files in place, all of them or none, and closes the loop.
5. Every other state is refused by name with no file changed. An install that fails on the way puts the live skill back and says so. One that was cut off, that could not put everything back, or in which a step of the way back failed, leaves its claim standing; `--restore` is the one way out of a standing claim (for what no command ends, G11).

**What it does not defend against**: a ledger entry whose words are not a yes although it carries the offer's id (code cannot read assent); `key.json`, the copy and `verdict.json` forged together; a writer that does not use the tool, in the instant between a file's last comparison and its switch or its putting back (G1). The small things that stay open besides are in G.

## B. Words

- **`<skills>`**: the place "live skills" of §1, as this call gives it, absolute. **`<live>`**: `<skills>/<skill>`, written as one plain path (Node's `path.join`), `<skill>` being `skill` in `loop.json`. It is never a path read from a file (C4).
- **`<old>`**: `<loop>/sides/<token>` of the old side. **`<copy>`**: the same of the current round's copy. Under a standing claim it is the last sealed copy of the loop. That is the claim's own: a copy is sealed by `brief` alone, and the guard refuses `brief` while the claim stands; a straggling `round` (G4) opens a side that is not sealed. **The old manifest**, **the copy's manifest**: their `files` in `key.json` (§4.4).
- **`<offer>`**: the offer's id (§4.9), 16 characters, as derived in this very call (C7).
- **Files to write**: every path of the copy's manifest that the old manifest lacks (a *new file*) or holds with another sha256 or another `x` (a *replaced file*), in the order of JavaScript's `sort()`: `SKILL.md`, `extra/more.md`, `more.md`, `pages/a.md`, `tool.sh`. They are numbered from 1 in that order.
- **What a file of a skill is, and what `changed`, `added` and `removed` mean, is §4.4 and nothing else, at every depth.** This page adds no meaning of its own, but for one thing §4.4 leaves unsaid (the lead's ruling, 2026-12-24): what stands at a path no manifest holds and is neither a regular file, a folder nor a link (a pipe, a socket, a device) is *added*, like a link there, and is never opened. A path is a manifest's when it is that manifest's own key, whatever its name: `constructor` and `toString` are names like any other, and every lookup of a path asks for the own key. A file *is the old side's* (*the copy's*) when it is a regular file with the sha256 and the `x` of that manifest at its path.
- **A look**: the live folder is compared with a manifest. The kind of `<skills>`, of `<live>`, of every folder between and of everything below is taken without following a link, and only a regular file is opened. A look finds the links and the differences. When `<live>` is not there, every path of the manifest is removed.
- **The claim folder**, `<claim>`: `.skill-loop-install-<last part of <live>>` in the folder that holds `<live>`, so `<skills>/.skill-loop-install-demo`. All that an install writes before it is switched into place stands there: beside the live folder, on the same filesystem, so that a switch is one rename; and outside it, so that a skill's folder never holds a name that is not the skill's, and no name has to be reserved. Nothing in it is ever called `SKILL.md`, so nothing takes it for a skill.
- **The claim stands** when anything but an empty folder is at `<claim>`. In it stand *records*, `claim-<k>.json`, `k` = 1, 2, 3 … (E1); the one with the highest number says how it stands. The claim is *unreadable* when there is no record, when that record is not a JSON object with every field of E1, or when what is at `<claim>` is not a real folder. A claim that goes while it is being read is none.
- **At work**, or **cut off**: whether the process a record names still lives. The claim is cut off only when one of these is seen: the machine's `/proc/sys/kernel/random/boot_id` is not the record's `boot`; `/proc/<pid>/stat` is not there; its 22nd field is not the record's `started`; its state is `Z` or `X`. In every other case it is at work. So it is, too, when the system answers anything else as `boot_id` or `stat` is read (no file handle left, no memory): that is said as `at work`, never as a stack trace.

## C. Refusals before anything is written

The first that applies, in this order. Exit 1, stdout empty, the first line of stderr `skill-loop: <CODE>: <detail>` (§1). Wrong usage, exit 2, comes before all of these: `install` takes exactly one of `--ledger-id <id>` and `--restore`, and `--restore` takes no value.

| no. | code | when | the detail names |
|---|---|---|---|
| C1 | `E_NO_LOOP` | as for every command (§5.1), so also when `loop.json` or `key.json` is not a JSON object or cannot be read | as there; for these the file, and `unreadable` |
| C2 | `E_INSTALLING` | a claim stands on this skill (*the guard*, below) | below |
| C3 | `E_CLOSED` | §5.1 | as there |
| C4 | `E_LIVE_ELSEWHERE` | `live` in `loop.json` is not, character by character, `<live>`; or `<live>` does not lie below `<skills>` | both paths; for the second `<live>` and `<skills>` |
| C5 | `E_NO_ROUND` | round 0 | |
| C6 | `E_NO_OFFER` | the current round has no `verdict.json`; or it is there and is not a JSON object, or the system does not let it be read | `none`; `unreadable` |
| C7 | those of `verdict --check` (§5.7) | the verdict is derived again from the records, exactly as `verdict --check` does it and with nothing written, not under `runs/` either. Whatever that refuses with, `install` refuses with: the same code, order and detail, so also `E_SIDE_CHANGED`, `E_MARKS` and `E_VERDICT_DIFFERS` | as there |
| C8 | `E_NO_OFFER` | the verdict, stored and derived alike, is not an offer | `no gain` or `lost` |
| C9 | `E_COPY_LACKS` | a path of the old manifest is not in the copy's: the live skill would keep a file that was not measured, and `install` deletes none | each path |
| C10 | `E_SYMLINK` | a look finds a link, at any depth, of any name, wherever it points | each path; for `<skills>`, `<live>` or a folder between them its absolute path |
| C11 | `E_LIVE_CHANGED` | the look finds a difference from the old manifest | each difference, as `changed <path>`, `added <path>`, `removed <path>` |
| C12 | `E_LEDGER` | no yes to this offer: section D | the id given, and the cause |

**Where the three files are read.** `loop.json` and `key.json` when the loop is opened (C1), the round's `verdict.json` at C6 and not before: the guard (C2) stands before anything of the round is opened, so a claim is named whatever became of the verdict.

When the system refuses something in C9 to C12 (a live file that cannot be read), the code is `E_NOT_INSTALLED`, naming the path and the system's error code.

After C7 the id in the stored verdict and the derived one are the same: `offer` is one of the fields compared. A copy of the loop's folder elsewhere carries the same id, because §4.9 takes the folder's name; but no run was given a brief of that folder, so C7 refuses it.

**The guard.** While a claim stands, `E_INSTALLING` refuses:

- `install` with `--ledger-id`, and `init` for that skill, whichever loop the claim is of;
- `brief`, `measure --loop`, `round`, `lock`, `pairs`, `verdict`, `marks` and `close`, when the claim is of their loop, or unreadable.

It stands directly after `E_NO_LOOP`, so before `E_CLOSED`: a loop that is closed while its claim still stands has to be finished, and `E_CLOSED` would not say so. In `init` it stands directly after `E_NO_SKILL`, before anything in the live folder is looked at; `init`'s order is `E_NO_SKILL`, `E_INSTALLING`, `E_SYMLINK`, `E_EXISTS`, `E_PRICE_UNKNOWN`. Commands that write nothing (`verdict --check`, `actions`, `result`, `measure --agent` and `--transcript`) are not refused. `install` looks at `<claim>`, `init` at the same place for its `--skill`, the other commands beside `live` of their `loop.json`. It is one function of this piece, called by all.

The detail names the claim folder's absolute path, the phase (`staging`, `switching`, `committed`), the loop the claim is of, the `pid` with `at work` or `cut off`, and the command `install --loop <that loop> --restore`. Of an unreadable claim it names the path and holds the word `unreadable`.

**Nothing is written before C12 has been passed**, not even for a moment. A test knows it by *untouched* (section H).

## D. The ledger entry

His yes is an entry of its own in the ledger (`--ledger`, §1), written when he has said it:

```json
"skill-loop-install-demo-2027-01-01": {
  "date": "2027-01-01",
  "what": "The corrected copy of the skill demo replaces the live one.",
  "verbatim": "Evet, kurulsun.",
  "installs": "demo 3f2a9c0d1e4b5a67"
}
```

`E_LEDGER`, the first cause that applies:

- **D1, the file and the entry.** The ledger is not a regular file (its kind is taken without following a link, so a link to a ledger is refused), cannot be read, or is not a JSON object: names its path. `<id>` begins with `_`, is not one of the ledger's own keys, or its value is not an object (an array is none).
- **D2, the offer.** The entry's own field `installs` is not the string `<skill> <offer>`: the skill's name, one space, the 16 characters, compared character by character and nothing before or after. No other field counts, whatever it says, and no array or object. The detail names the skill and `<offer>`, and holds the words `a yes to this offer, in an entry of its own`: an older entry is not completed with the id.
- **D3, his words.** `verbatim` is not a string with something other than white space in it. Names `verbatim`.
- **D4, the day.** `date` is missing, is not a string of the form `YYYY-MM-DD`, is no real day of the calendar (`2026-02-30`), or is later than the local date of the clock. Names `date` and the clock's local date. It is not compared with the verdict's day: `installs` holds the offer's id, which nobody can know before the offer exists, so a comparison could only refuse a good yes after `verdict` was run again on a later day.
- **D5, one yes.** Another own key of the ledger, whatever its name, one that begins with `_` included, holds an object whose own field `installs` is the same string. Names every id that carries it. Two entries for one offer mean that one of them was not written for it.

Because the id changes with the skill, the loop, the round, the copy and every judged record (§4.9), an entry for an earlier loop, an earlier round or the same round before a change is refused by D2 and needs no rule of its own.

The ledger's checker (`pnpm verify:ledger`, `tools/scripts/governance/ledger-truth.mjs`) asks only that a named entry exists. A field of its own passes it (tried on 2026-12-24 with the entry above).

Two that pass, for the skill `demo`, the offer `3f2a9c0d1e4b5a67`, and a clock of 2027-01-02:

1. the entry above;
2. `{ "date": "2027-01-02", "what": "Kurulum.", "verbatim": "tamam", "conditions": null, "installs": "demo 3f2a9c0d1e4b5a67" }`

Five that do not:

1. `{ "date": "2027-01-01", "what": "Do not install demo.", "verbatim": "Hayır, kurmayın." }`: no `installs` (D2).
2. `{ "date": "2027-01-01", "what": "The corrected demo is installed.", "verbatim": "evet", "installs": "demo 9b1c22d0e8f74a35" }`: his yes to another offer of the same skill (D2).
3. `{ "date": "2027-01-01", "what": "Offer 3f2a9c0d1e4b5a67 of demo is installed.", "verbatim": "evet" }`: the id stands in another field (D2).
4. `{ "date": "2027-01-01", "what": "The corrected demo is installed.", "verbatim": null, "installs": "demo 3f2a9c0d1e4b5a67" }`: nobody wrote down his words (D3).
5. `{ "date": "2027-01-01", "what": "The corrected copy of the skill demo replaces the live one.", "verbatim": "Evet, kurulsun." }`: it fits in every other way and lacks `installs` (D2).

## E. The install

These steps follow each other in the main thread, by synchronous calls, with nothing else between them. The bytes of `loop.json`, `key.json` and the round's `verdict.json` that the checks of C were made on are kept; they are *the loop's three files* below.

- **E1, the claim.** It comes into being in one act. A folder `<claim>.<8 hex digits, drawn at random>` is made, with the record `claim-1.json` in it, both are synced, and the folder is renamed to `<claim>`; the system refuses that when anything but an empty folder is there. The record:

  ```json
  { "phase": "staging", "at": "<ISO, the clock>", "loop": "<loop>", "offer": "<offer>", "ledgerId": "<id>",
    "process": { "pid": 4242, "started": "<field 22 of /proc/<pid>/stat>", "boot": "<boot_id>" },
    "files": [ { "path": "SKILL.md", "mode": "0644" }, { "path": "extra/deep/more.md", "mode": null } ],
    "folders": [ "extra", "extra/deep" ] }
  ```

  `files` are the files to write in their order, `mode` the permission bits the look of C10 saw at the live file, `null` for a new file. `folders` are the folders this install will have to make in the live folder, each by its path in it, sorted; `[]` when none.

  **Who is refused the name has no claim**: `E_INSTALLING`, as C2 (the word `gone` in place of the claim's facts when none stands any more). It takes away the folder it had prepared and touches nothing else. This is a refusal and has no last line (F).

  **Every later record** is a new file with the next number: written under another name, synced, and given its own name by `link(2)`, which fails when that name is there. So a record is whole or not there, and of two that want the same number one gets it.
- **E2, staging.** For each file to write, number `n`, in order: `new-<n>` in the claim folder with the bytes of the copy's file; for a replaced file also `old-<n>` with the bytes of the old side's file. The bytes of a side are compared, as they are read, with that side's manifest: another sha256 is `E_SIDE_CHANGED`, naming the token and the path. Each file is made new, whole, with its permission bits, and synced. The live folder is not touched.
- **E3, the pass.** The record `claim-2.json`, the same as the last with `"phase": "switching"`. Then the loop's three files are compared with the bytes kept: another content is a failure that names the file. Then one look at the whole live folder against the old manifest: `E_SYMLINK`, then `E_LIVE_CHANGED`, as C10 and C11.
- **E4, the switches.** For each file to write, in order, directly before its own switch: the process still holds the claim, seen as before each record (the folder it was given is still `<claim>`, and the next record's number is free); `new-<n>` is still the copy's file; every folder from `<skills>` down to its place is a real one; at its place stands the old side's file, or, for a new file, nothing. Then the folders it lacks are made; when one had to be made, the file's place is looked at once more, in the folder now open, and nothing may stand there. Then `new-<n>` is renamed onto its place. A process that no longer holds the claim ends as in E1 and touches nothing more: no file is switched without the claim. Whatever else does not hold is a failure that names the path. Its own code, which counts when nothing has been switched yet (F1): a link is `E_SYMLINK`; anything else in the live folder that is not as it has to be, `E_LIVE_CHANGED` (`added <path>` for what stands at a new file's place); a staged file that is not the copy's has none.
- **E5, the proof.** The folders in which something was made or switched are synced. Then one look at the whole live folder against the copy's manifest: a link or a difference is a failure. Then the loop's three files are compared once more. So after exit 0 the live files are the measured copy's: path for path, content for content, executable bit for bit. Only what §4.4 never compares (`__pycache__`, `.pyc`) may stand beside them, as it stood before.
- **E6, committed.** The record `claim-3.json`, the same as the last with `"phase": "committed"`. From here on nothing is put back; the install is only finished.
- **E7, the closing.** `<loop>/loop.json.installing` is written: `loop.json` as it stands, with `closed` as below. One that stands there is of the install this claim is of, and is replaced. It is synced and renamed onto `loop.json`. When `closed` already names this offer (a `--restore` after the closing), nothing is written. In either case the loop's folder is synced before E8 begins.
- **E8, the clearing.** The staged files are taken away. Then the claim folder is renamed to `<claim>.<8 hex digits, drawn at random>`: with this act no claim stands any more, and the folder that held it is synced. Then the records and the renamed folder are taken away, and the folder that held them is synced again. What cannot be taken away or synced after the rename is no failure: no claim stands any more (G6), and one that a power cut brings back is ended by `--restore` (G5).

A phase is durable before what it allows begins: no live file is switched before `switching` is on the disk, and the loop is not closed before `committed` is. Whoever finds the number of its next record taken no longer holds the claim: it ends as in E1 and touches nothing more.

**A process takes away only what it made itself in this run**, and `--restore` besides what the claim that it has taken over holds and names. No claim, and nothing of one, is ever taken over, replaced or cleared by an `install` without `--restore`.

**No link is ever written through, and nothing is written but in `<live>`, in `<claim>` and the folders `<claim>.<8 hex digits>`, and `loop.json` and `loop.json.installing` in `<loop>`.** For each file the folders from `<skills>` down to its place are opened anew, each by its bare name in the open one above it, refusing a link (`O_DIRECTORY | O_NOFOLLOW`); the checks of E4, the making of folders, the switch and the putting back of that file work by bare name in that open folder (in Node: `/proc/self/fd/<n>/<name>`), never by a path from the root. What stands above `<skills>` is the caller's word. Another name of a replaced file (a hard link) keeps its old content, because a switch is a rename.

**Permission bits.** `old-<n>` gets the `mode` of the claim. `new-<n>` of a replaced file gets the same; where the copy's `x` differs from the old one, the three executable bits are set or cleared together. A new file gets the bits the system gives a file made with `0666`, the three executable bits set when its `x` is true.

**Signals.** From E1 to the end, `SIGINT`, `SIGTERM` and `SIGHUP` do not stop it: it ends, installed or put back, as if none had come, with the same exit code.

**Stdout** of an install that took place, exit 0:

```
WROTE <absolute path of the live file>     one line for each file to write, in their order
INSTALLED
```

**`loop.json` afterwards**: as before but for `closed`, which is `{ "at": "<ISO, the clock>", "why": "installed", "ledgerId": "<id>", "offer": "<offer>" }`. A second `install` of the loop is refused by C3. No other file of the loop, no transcript and not the ledger is changed. `install` deletes no file of the live skill, never commits, and never runs the mirror script.

What no case here can see, and has to be read in the code: the syncs, among them that of the loop's folder when the closing was already written (E7) and those of the clearing (E8, F1); that a process whose `stat` or `boot_id` cannot be read counts as at work (B); the second look at a new file's place in a folder just made (E4); and that the checks of E4 and the switch work in the same open folder.

## F. When something goes wrong after the claim

This holds for anything that goes wrong from E1 on, an unforeseen error included; only `E_INSTALLING` of E1 is no failure but a refusal. Exit 1, stdout empty.

**The way back**, one routine for an `install` that failed after its first switch and for `--restore`:

1. For each file to write, the last one first: when what stands at its place is the copy's file, a replaced file gets `old-<n>` renamed onto it, and a new file is taken away. **Anything else at that place is left as it stands**: these are not bytes the install wrote. `old-<n>` is looked at directly before: when it is not the old side's file, it is written anew from `<old>`, whose bytes have to be the old manifest's; when they are not, this file cannot be put back.
2. Folders are taken away when they are empty, the deepest first: an `install` takes those it made itself in this run, `--restore` those the claim names in `folders`. (The two differ only for an empty folder that someone else made between the look of C10 and the switch: it is empty, and `--restore` takes it too.) One that is not empty is left, and that is no trouble.
3. Each folder is synced on its own, and one look compares the live folder with the old manifest.
4. No link, no difference, and no step that failed: the claim is cleared, as E8. Otherwise the claim stays whole.

A step that fails does not stop the others: a file that cannot be looked at or put back, an empty folder that cannot be taken away, a sync. Each is named in the detail by its path, with the system's error code. It is said, and the claim stays, also when the look finds the live folder to be the old side's; `--restore` then goes the whole way back again, and clears.

**How it ends:**

| | what had happened | what is done | code | claim |
|---|---|---|---|---|
| F1 | nothing had been switched | the folders it made are taken away when they are empty, and the folders that held them are synced; then its own things and the claim are cleared, as E8 | the cause's own (`E_SIDE_CHANGED`, `E_SYMLINK`, `E_LIVE_CHANGED`), else `E_NOT_INSTALLED` | gone |
| F2 | at least one switch, and after the way back the live folder is the old side's | the claim is cleared, unless a step of the way back failed | `E_NOT_INSTALLED`, whatever the cause was | gone; stays when a step of the way back failed |
| F3 | at least one switch, and after the way back a link or a difference is left | | `E_LIVE_MIXED` | stays, always |
| F4 | `committed` stood; the closing or the clearing failed | nothing is put back, nothing more is cleared | `E_NOT_CLOSED` | stays |

When the clearing of F1 or F2 fails (in F1 the folders it made belong to it), or a step of the way back of F2 did, the code is the same, the detail names that besides the cause, and the claim stays. In F1 to F3 `loop.json` is not written.

**The detail** names what failed: the path within the skill, or `loop.json`, `key.json`, `verdict.json`, or the claim folder; and the system's error code when there is one. For E3 to E5 it names each link or difference found. `E_LIVE_MIXED` then names each path that is not as the old manifest has it, with its state, as `<path>: <state>`, and last the folder `<old>`. States: `copy` (the copy's file, which could not be put back), `missing`, `other` (all else: a link, someone's later work).

**The last line of stderr**, of every failure of this section and of `--restore`:

```
skill-loop: the live skill is <old|copy|mixed>; next: install --loop <loop> <--ledger-id <id> | --restore>
```

The word is found by a look at that moment: `old` when the live folder is exactly the old side's, `copy` when it is exactly the copy's, `mixed` for everything else, also when it cannot be looked at. The next command is `--restore` when the claim stands, else the same install again (which refuses by name until what the first line names is put right).

### `install --loop <dir> --restore`

The only way out of a standing claim. Refusals, in this order, each *untouched* and without the last line above:

| | code | when | the detail names |
|---|---|---|---|
| R1 | `E_NO_LOOP` | §5.1, so also when `loop.json` or `key.json` is not a JSON object or cannot be read. A closed loop is not refused | as there; for these the file, and `unreadable` |
| R2 | `E_LIVE_ELSEWHERE` | as C4 | as C4 |
| R3 | `E_NO_CLAIM` | no claim stands on this skill | the claim folder's path |
| R4 | `E_INSTALLING` | the claim is unreadable; or of another loop; or at work | as C2 |

Then it takes the claim over: the next record, the same as the last but for `at` and `process`. It is prepared in a folder of its own beside the claim, as in E1, and linked into the very folder that was read (held open since). Who does not get that number, or finds afterwards that this folder no longer is `<claim>`, holds nothing and ends as in E1. Then, by the phase:

- **`staging`**: the claim is cleared. The live folder was not touched by that install and is not looked at.
- **`switching`**: the way back, for all files to write. Cleared: done. The live folder is the old side's, but a step of the way back failed: `E_NOT_INSTALLED`, the detail names each such step, the last line is `old, --restore`, and the claim stays. Otherwise `E_LIVE_MIXED`, file by file, and the claim stays: what is named `other` or `missing` is someone's later work; it is moved away, the old side's file put in its place, and `--restore` is run again.
- **`committed`**: it is finished forward. E7, with the claim's `ledgerId` and `offer` (nothing is written when `closed` in `loop.json` already names this offer); then E8.

Stdout, exit 0: after `staging` and `switching` the one line `RESTORED`. After `committed` the lines of the install, `WROTE …` and `INSTALLED`; directly before `INSTALLED`, one line `SINCE <changed|added|removed> <path>` for each difference the live folder now has from the copy's manifest: what was changed after the proof is somebody's work, it is told and left.

When it fails itself: `E_NOT_INSTALLED` when after `staging` the clearing failed, or after `switching` the clearing or a step of the way back, the live folder being the old side's; `E_LIVE_MIXED`, `E_NOT_CLOSED`, as in the table; the claim stays, and `--restore` can be run again. Killed at any instant, it leaves a claim that the next `--restore` takes over in the same way.

After `RESTORED` the loop is open as before, and the same yes still opens its `install`, which makes every check of C anew.

## G. What stays open

1. **The window.** What a writer outside the tool puts into a file between that file's last comparison and its switch (E4), or its putting back (F), is overwritten. It is as long as one file's comparison and rename, and not closed: no call makes the two one act. What is written after the switch, or into a file that is not switched, is found by E5. The same window is open for what is exchanged in a folder while a look walks it: a look goes down by path, and `O_NOFOLLOW` guards the last name only, so a folder exchanged for a link to an identical one in the instant of the E5 proof is not seen.
2. **A process killed outright** between the first switch and the last leaves files of both sides, and says nothing. The claim stands, every later step of that skill refuses and names `--restore`. Nothing is repaired by itself.
3. A session that opens the skill between the first switch and the last can read files of both sides.
4. **A command of the tool that had passed the guard before the claim stood** is not stopped by it. What it writes into the loop's three files before E5 is found there. A `round` or a `close` that writes `loop.json` after that can undo the closing, and an `init` that is copying just then can seal files of both sides. This costs a loop its record, never a live file: neither loop can install, because its old side is not what stands live (C11).
5. After a power cut the filesystem may still show an earlier entry of a folder, although it was synced; a switch lost that way after `committed` is told by `SINCE`. A claim that comes back that way after it was cleared is cut off (the boot is another), and `--restore` ends it.
6. A claim damaged by hand is not repaired: it is unreadable, and the session looks, as `telling.md` says (G11). A process killed before its claim stood, or in the last act of the clearing, leaves a folder `<claim>.<8 hex digits>`; that is no claim, stops nothing, and no command takes it away.
7. Whether an install is at work is read from the machine's processes as this process sees them. In a sandbox that has its own list of processes, an install at work outside it looks cut off. Measured on 2026-12-24: the shells of the Claude Code sessions on this machine share one list (the same `readlink /proc/self/ns/pid`); a boxed shell has its own.
8. Of a replaced file the permission bits are carried over; its owner and access list are those the system gives a file made in `<skills>`.
9. The way back knows a file the install wrote by its bytes. A file that someone else put at that place with exactly the copy's bytes is taken for the install's: it is put back or taken away with the rest. Those bytes are in `<copy>`.
10. The checks of C are made once. A run's or a judge's transcript that is changed after C7 and before the end is not seen by this install (the loop's three files are); while the loop is open, the next `verdict --check` sees it.
11. A loop's folder that is gone, moved or cannot be read while its claim stands, and a claim that nobody can read: no command ends these. The session ends them by hand, by the skill's page `telling.md` and the one it names for this, `when-install-stops.md`.

## H. Fixtures, beyond §7

- **YES.** After step 7 of BASE the test adds to `T/ledger.json` the entry `skill-loop-install-demo-2027-01-01` of section D, its `installs` being `demo` and the `offer` of `verdict.json`. §7's entry `demo-yes-2027-01-01` stays beside it and opens nothing. `YES(offer)` is the same entry for another id.
- **The clock** of `install` is 2027-01-01T14:00:00Z unless a case says otherwise. `install` below means `install --loop <loop> --ledger-id skill-loop-install-demo-2027-01-01`, `--restore` means `install --loop <loop> --restore`.
- **THREE.** BASE, but in step 3 the copy gets three changes: the new last line `See more.md.` in `SKILL.md`; a new page `more.md`, `More.`; `tool.sh` as in BASE. Files to write: 1 `SKILL.md`, 2 `more.md`, 3 `tool.sh`.
- **PAGES.** BASE, but the live skill has before `init` also `pages/a.md`, `Old a.`, and `pages/b.md`, `Old b.`; in step 3 the copy gets `New a.`, `New b.` and `tool.sh` as in BASE. Files to write: 1 `pages/a.md`, 2 `pages/b.md`, 3 `tool.sh`.
- **REPO.** `T/repo` is a Git repository with one commit. It holds `.claude/skills/demo` (the skill of §7), `.claude/skills/dxb-skill-loop` (a copy of the tool's whole folder: this copy is the one that is run), `.agents/skills/demo/SKILL.md` with the text `mirror`, and `tools/scripts/governance/sync-codex-mirror.sh`, executable, which makes the file `T/repo/mirror-ran`. The place of live skills is `T/repo/.claude/skills`, all else as in §7.
- **Untouched.** Before and after the command the test takes, for everything under `T` but `T/run`, without following links: kind, permission bits, size, inode, time of writing in nanoseconds, sha256 or the link's target; for folders the time of writing too, because a file made and taken away again shows there: in the live folder, in the loop's folder, and in the folders that hold them. All equal.
- **Restored.** The same comparison without the folders' times, and without inode and time of the files that had been switched. All else equal: so neither `<claim>` nor a folder whose name begins with it is left, nor any other file or folder of the install, `loop.json` is the same, and a live file that was not switched was not written.
- **Standing in the middle.** No `strace`, no waiting, no race: the command itself has *points*, which a tests-only environment variable makes use of, as the clock does. `DXB_SKILL_LOOP_FAULT` is one or more `<point>=<kind>`, joined by commas: `before-3=fail,back-1=fail`. Only `install` reads it, with and without `--restore`. It is wrong usage (exit 2, untouched) when `DXB_SKILL_LOOP_NOW` is not set beside it, so that it cannot act in a real call, and when a point or kind is not one of these:

| point | where |
|---|---|
| `claim` | directly before this process gets the claim: before the prepared folder is renamed to `<claim>`; in `--restore` before the record that takes it over gets its name |
| `claimed` | directly after E1; in `--restore` directly after the claim is taken over |
| `staged-<n>` | directly after what E2 writes for file `n` stands |
| `before-<n>` | directly before the checks of E4 for file `n`; `before-1` is so directly after the pass |
| `after-<n>` | directly after the switch of file `n` |
| `back-<n>` | on the way back, directly before file `n` is looked at |
| `closing` | `loop.json.installing` is written; directly before it is renamed |
| `clearing` | directly before the claim is cleared (E8), at whatever end |

| kind | what happens there |
|---|---|
| `fail` | the next step is not done and fails as if the system had answered `EIO`. The detail holds `EIO` and names, for a point with a number, the path of file `n`; for `closing` `loop.json`; for the others the claim folder |
| `kill` | the process ends itself at once with `SIGKILL`. Nothing is cleaned, nothing is said |
| `run:<absolute path>` | the program there is run without arguments and its end is waited for; then the command goes on. The program has the command's environment without this variable; its output and exit code are passed over |

  A point the command does not come to has no effect, so every case shows by its outcome that the point was reached. The programs of `run` are shell scripts the test writes into `T/run/` beforehand; what a program wants to tell the test it writes there too. In the cases `run` stands for `run:` and the path of the case's program.
- **The claim, cut off.** "Killed at `<point>`" means: `install` was run with `<point>=kill` and ended by `SIGKILL`. The state it leaves is the given of the case.

## I. Cases

Each starts from BASE through step 7 with YES, unless it says otherwise, and runs `install`; states parted by a semicolon are each a run of their own. *Refused `CODE`* means: exit 1, stdout empty, that code on the first line of stderr, the detail with the names given, and **untouched**. *Fails `CODE`* means: exit 1, stdout empty, that code on the first line of stderr, the detail with the names given, and the last line of stderr exactly as section F gives it, here shortened to its word and its command: `old, --ledger-id`. *Installs* means: exit 0, stdout as in section E, the live folder's files those of the copy's manifest (sha256 and `x` taken by the test), neither `<claim>` nor a folder whose name begins with it. The third column ends with the rules the case guards. *Kept*, *changed*, *new*: against this page before its blind reading. *Changed (audit)*, *new (audit)*: against this page as it was built, before its audit by three; in a *changed (audit)* row the states that were there stay as they were unless K says otherwise. The numbers of the rules are this page's.

| id | given | expected |
|---|---|---|
| I1 *changed* | REPO; the copy also has a new page `more.md` | installs; stdout is exactly the lines `WROTE <live>/more.md`, `WROTE <live>/tool.sh`, `INSTALLED`; the live `tool.sh` prints `new` and is executable; `SKILL.md` has the inode and time it had; `closed` is `{ at 2027-01-01T14:00:00.000Z, why "installed", ledgerId, offer }` and nothing else in `loop.json` changed; every other file under `<loop>`, `runs/` included, the transcripts and the ledger untouched. Nothing was committed: `git rev-parse HEAD`, `git rev-list --count --all` and `git ls-files -s` as before, `git status --porcelain` names the two paths and nothing else. The mirror was not run: no `T/repo/mirror-ran`, `T/repo/.agents` untouched. `install` again · refused `E_CLOSED`. [C3, E4 to E8, stdout] |
| I2 *withdrawn* | | 2026-12-24: B13 refuses such a copy at its seal; the forged state is I18 |
| I3 *kept* | `--ledger-id` `nothing-2027`; `_doc`; `toString` | each refused `E_LEDGER`, naming the id. [D1] |
| I4 *kept* | the live `SKILL.md` changed after `init`; a file added to the live folder; `tool.sh` removed; the executable bit of `tool.sh` cleared | each refused `E_LIVE_CHANGED`, naming the file with `changed`, `added`, `removed`, `changed`. A `__pycache__/z.pyc` added · installs, and it still stands. [C11] |
| I5 *kept* | outcome `no gain` (V2); `lost` (V8's second); `lost` (V36); an offer in round 1 followed by `round` | each refused `E_NO_OFFER`, naming `no gain`, `lost`, `lost`, `none`; V2 also with a file added to the live folder · still `E_NO_OFFER`. The offer `better, same cost` (V30's second) with its own YES · installs. [C6, C8] |
| I6 *kept* | a line changed in the copy after the verdict; the same in the old side's folder | each refused `E_SIDE_CHANGED`, naming that side's token and the file. [C7] |
| I7 *changed* | neither `--ledger-id` nor `--restore`; both; `--restore yes` | each exit 2, stdout empty, untouched. [C] |
| I8 *changed* | the five entries of section D that do not pass, this loop's id standing wherever they have `3f2a9c0d1e4b5a67`; §7's `demo-yes-2027-01-01` | each refused `E_LEDGER`, naming the entry's id; all but the fourth also `demo`, the offer's id and `a yes to this offer, in an entry of its own`; the fourth `verbatim`. The second entry that passes, with this id and `date` 2027-01-01 · installs. [D2, D3] |
| I9 *changed (audit)* | `date` in YES left out; `1 January 2027`; the number 20270101; `2027-01-02`, a day the clock has not reached; `2026-02-30`; `2026-13-01`; `2026-00-10`; `2026-12-31`, the day before the verdict; `2027-01-01` | the first seven refused `E_LEDGER`, naming the entry's id, `date` and `2027-01-01`; the last two each install: the verdict's day is not looked at. [D4] |
| I10 *changed (audit)* | the clock's day is the local one. `install` at 2027-01-01T22:30:00Z, YES dated `2027-01-02`; the same hour, YES dated `2027-01-03` | with `TZ=Europe/Istanbul` (there 01:30 on 2027-01-02) · installs; with `TZ=UTC` · refused `E_LEDGER`, naming `2027-01-01`. The second with `TZ=Europe/Istanbul` · refused `E_LEDGER`, naming `date` and `2027-01-02`: the clock's day there, which is not the verdict's. [D4] |
| I11 *kept* | the form of `installs`, `X` being the offer's id: `X`; `demo`; `other X`; `demo` and the first 15 characters; `demo X` in capitals; `demo X` with a space after it; with two spaces between; `demo X, demo 9b1c22d0e8f74a35`; the array `["demo X"]`; the object `{ "skill": "demo", "offer": "X" }`; the key `Installs`; `installs` inside an object `conditions`; the whole entry inside an array | each refused `E_LEDGER`, naming the entry's id; all but the last also the offer's id. [D1, D2] |
| I12 *kept* | a yes to an earlier state. YES stands; judge 2's reasons for p1 become `Other words.` and `verdict` runs again (V55) | refused `E_LEDGER`, naming the new id. With `YES(new id)` beside it, under another entry id, given as `--ledger-id` · installs. [D2] |
| I13 *kept* | two loops of one skill (V55's), an offer each, a yes to each | the second loop with the first one's entry · refused `E_LEDGER`, naming the second's id. The first with its own · installs. Then the second with its own · refused `E_LIVE_CHANGED`, naming `tool.sh`. [D2, C11] |
| I14 *kept* | `verbatim` left out; `""`; three spaces; `{ "tr": "evet" }` | each refused `E_LEDGER`, naming `verbatim`. [D3] |
| I15 *kept* | the ledger is missing; is `{ "a": `; is `[]`; is a folder; is a link to a file with the right entry; is a pipe (`mkfifo`) | each refused `E_LEDGER`, naming the ledger's path, within 60 seconds. [D1] |
| I16 *changed* | the offer is derived, not read. Each alone: `gain` in `verdict.json` set to `probable`; BASE to step 6 and, by hand, a `verdict.json` `{ "outcome": "offer", "offer": "0123456789abcdef", "at": "2027-01-01T13:00:00.000Z" }` with `YES(0123456789abcdef)`; judge 2's reasons changed as in I12, no new `verdict`; V43's change; a seen new run added, unfinished, last timestamp 13:55:00; the output price of `m-run` in `T/prices.json` set to 101; the transcripts' folder taken away | each refused, with `E_VERDICT_DIFFERS`, `E_VERDICT_DIFFERS`, `E_VERDICT_DIFFERS`, `E_JUDGED_CHANGED`, `E_RUNNING`, `E_VERDICT_DIFFERS`, `E_JUDGED_CHANGED`; the first line of stderr is each time, letter for letter, that of `verdict --check` at the same clock. [C7] |
| I17 *kept* | the yes outlives a new verdict of the same offer. V54's fourth old run added | refused `E_VERDICT_DIFFERS`, naming `loopCost`. `verdict` again at 2027-01-02T09:00:00Z, `install` at 09:10 with the same YES, dated `2027-01-01` · installs. [C7, D4] |
| I18 *kept* | a copy that lacks a file, forged. The live skill has `extra.txt` before `init`; after step 6 it is taken out of the copy's folder and out of the copy's `files` in `key.json`; then `verdict`, YES; a link `link.md` in the live folder besides | refused `E_COPY_LACKS`, naming `extra.txt`. [C9, before C10] |
| I19 *changed (audit)* | states before an offer, and a verdict that cannot be used. An empty folder as `--loop`; BASE to step 2; BASE to step 6; `verdict.json` cut in the middle; holding `[]`; at mode 000; its `at` `soon`; its `at` left out | in turn refused `E_NO_LOOP`; `E_NO_ROUND`; `E_NO_OFFER`, naming `none`; `E_NO_OFFER`, naming `unreadable`, three times; the last two, with YES, each install: `at` decides nothing. [C1, C5, C6, D4] |
| I20 *changed* | links. The live `tool.sh` moved to `T/outside.sh` and a link to it in its place; PAGES with `pages` moved to `T/outside` and a link in its place; the live folder moved to `T/moved` and a link in its place; `T/skills` moved to `T/real` and a link in its place; a link `gone.md` to nothing; a link `x.pyc` | each refused `E_SYMLINK`, naming `tool.sh`, `pages`, `<live>`, `<skills>`, `gone.md`, `x.pyc`. (Untouched holds for the places outside too: they are under `T`.) [C10] |
| I21 *changed* | what a file is, §4.4 says. In the place of the live `tool.sh` a folder `tool.sh`; a pipe `tool.sh` (`mkfifo`); a page `deep/er/w.md` added; a pipe `deep/note` added (`mkfifo`); the live folder taken away; the live `SKILL.md` with mode 000 | refused `E_LIVE_CHANGED`, naming `changed tool.sh`; `changed tool.sh`; `added deep/er/w.md`; `added deep/note`; `removed SKILL.md` and `removed tool.sh`; the last refused `E_NOT_INSTALLED`, naming `SKILL.md` and `EACCES`; each within 60 seconds. `deep/er/y.pyc` and `deep/er/__pycache__/z.txt` added · installs, and both still stand. [B, C11] |
| I22 *changed (audit)* | a claim stands. THREE killed at `claimed`; at `after-1`; at `closing`; at `clearing`; at `closing`, and then the round's `verdict.json` at mode 000 | each refused `E_INSTALLING`, naming `<claim>`, the phase (`staging`, `switching`, and three times `committed`), `<loop>`, the `pid` of its record, `cut off` and `install --loop <loop> --restore`; the fourth although the loop is closed, the fifth although its verdict cannot be read. The same with `--ledger-id nothing-2027`. [C2, before C3, C6 and C12] |
| I23 *changed* | the order. Killed at `claimed`; then, at once: `live` in `loop.json` set to `T/skills/demo-twin`, `gain` in `verdict.json` altered, a link `link.md` in the live folder, a line added to the live `SKILL.md`, `--ledger-id nothing-2027`. After each refusal its cause is put right, the claim by taking `<claim>` away by hand | in turn refused `E_INSTALLING`, `E_LIVE_ELSEWHERE`, `E_VERDICT_DIFFERS`, `E_SYMLINK`, `E_LIVE_CHANGED`, `E_LEDGER`; then installs. [C, the order] |
| I24 *changed* | bits and folders, umask 022. Live before `init`: `SKILL.md` 640, `tool.sh` 744, `run.sh` 755. The copy: a line more in `SKILL.md`; `tool.sh` as in BASE; `run.sh` with the same content, not executable; new `pages/deep/x.md`, and new `new.sh`, executable | installs, five `WROTE` lines; bits: `SKILL.md` 640, `tool.sh` 744, `run.sh` 644, `pages/deep/x.md` 644, `new.sh` 755. Instead killed at `after-5`, then `--restore` · `RESTORED`; restored; bits 640, 744, 755; no `pages`. [E2, E5, bits, F] |
| I25 *kept* | the live `tool.sh` has a second name, a hard link `T/elsewhere.sh` | installs; `T/elsewhere.sh` still prints `old`. [E4: renamed, not written into] |
| I26 *changed* | a change before the first switch. THREE with `staged-1=run`, the program each alone: adds a line to the live `tool.sh`; adds `note.txt` to the live folder; takes the live `tool.sh` away; puts a link to a file outside with its content in its place | fails `E_LIVE_CHANGED` (three times), `E_SYMLINK`, naming the file; `mixed, --ledger-id`; restored but for the program's own change, which stands; no other live file has another inode or time. [E3, F1] |
| I27 *changed* | the copy touched while it is staged. THREE with `staged-1=run`, the program adds a line to `<copy>/tool.sh`; to `<old>/tool.sh` | fails `E_SIDE_CHANGED`, naming that side's token and `tool.sh`; `old, --ledger-id`; restored but for that line. [E2, F1] |
| I28 *changed* | a folder exchanged for a link in the middle. `T/outside` holds `a.md` and `b.md` as the live `pages` does. PAGES; the program moves `<live>/pages` to `T/moved` and puts a link to `T/outside` in its place, with `staged-1=run`; with `after-1=run` | the first fails `E_SYMLINK`, naming `pages`; `mixed, --ledger-id`; no claim folder; `T/moved` as `pages` was. The second fails `E_LIVE_MIXED`, the detail with `pages: other`; `mixed, --restore`; the claim stands; `T/moved` holds `a.md` with `New a.` and `b.md` with `Old b.`; `tool.sh` is the old one. In both `T/outside` is untouched, its own time of writing included, and `loop.json` as before. Then, after the second, the link taken away and `T/moved` moved back · `--restore` · `RESTORED`; restored. [no link written through, F3] |
| I29 *changed* | nothing switched yet. PAGES with the live `pages` at mode 555; THREE with the live folder itself at 555; THREE with `T/skills` at 555; THREE with `claimed=fail`; with `staged-2=fail` | fails `E_NOT_INSTALLED`, the detail with `pages/a.md` and `EACCES`; `SKILL.md` and `EACCES`; `<claim>` and `EACCES`; `<claim>` and `EIO`; `more.md` and `EIO`; `old, --ledger-id`; restored, and no live file has another inode or time. [E1, E2, F1] |
| I30 *changed* | half-way. THREE with `before-2=fail`; `before-3=fail`; `after-3=fail`; THREE with an empty folder `more.md` in the live folder; PAGES whose copy has also a line more in `SKILL.md`, the live `pages` at mode 555 | each fails `E_NOT_INSTALLED`, the detail with `more.md` and `EIO`; `tool.sh` and `EIO`; `tool.sh` and `EIO`; `more.md`; `pages/a.md` and `EACCES`; `old, --ledger-id`; restored, no new page left, the folder the test made still there; the loop open. Then the cause put right and `install` · installs, with the same YES. [E4, E5, F2] |
| I31 *changed* | THREE with the new page `extra/more.md` in place of `more.md`: with `before-3=fail`; the same when an empty folder `extra` stood in the live folder before; killed at `after-2`, then `--restore` | the first two fail as in I30, the third prints `RESTORED`; restored; no folder `extra`, but in the second it still stands, empty. [F, step 2] |
| I32 *changed* | the way back fails too. THREE with `before-3=fail,back-1=fail` | fails `E_LIVE_MIXED`, the detail with `tool.sh`, `EIO`, `SKILL.md: copy` and `<old>`, and no `more.md:`; `mixed, --restore`; `SKILL.md` is the copy's, `more.md` gone, `tool.sh` the old one; the claim stands, `switching`; the loop open. `install` and `init --loop T/loops/second` · each refused `E_INSTALLING`. `--restore` · `RESTORED`; restored. `install` · installs. [F3, C2] |
| I33 *changed* | someone writes after the switch. THREE with `after-3=run`, the program each alone: adds `note.txt` to the live folder; overwrites the live `tool.sh` with `mine` | each fails `E_LIVE_MIXED`, the detail with `note.txt: other`; `tool.sh: other`; `mixed, --restore`; `SKILL.md` is the old one and `more.md` gone; in the first `tool.sh` is the old one and `note.txt` stands; in the second `tool.sh` still says `mine`; the claim stands; the loop open. `note.txt` moved away; `<old>/tool.sh` copied over it, bits kept · `--restore` · `RESTORED`. [E5, F3: bytes the install did not write are left] |
| I34 *changed (audit)* | signals. THREE with `after-2=run`, the program sends its parent `SIGTERM`; `SIGINT`; `SIGHUP`. THREE killed at `after-1`; then `--restore` with `back-1=run`, the program sends its parent `SIGTERM` | the first three each install, exit 0. The last · exit 0, stdout exactly `RESTORED`; restored. [signals] |
| I35 *changed* | killed while switching. THREE killed at `before-1`; `after-1`; `after-2`; `after-3` | the live folder has none; `SKILL.md`; `SKILL.md` and `more.md`; all three of the copy's files, the rest is the old side's; `claim-2.json` is the highest record, its `phase` `switching`; the loop open. `install` · refused `E_INSTALLING`. `--restore` · exit 0, stdout exactly `RESTORED`; restored. `install` · installs, with the same YES. [E3, E4, F, `--restore`] |
| I36 *changed (audit)* | one at a time. (a) I13's two loops, each with its yes; the first installs with `after-1=run`, the program runs the second loop's `install`, the first loop's `install` again, and `--restore` of each loop. (b) The same two; the first with `claim=run`, the program runs the second loop's `install` killed at `claimed`. (c) BASE with `claim=run`, the program runs the whole `install` of the same loop. (d) BASE, eight `install` started together, each with `claim=run` and a program of its own. The program writes a file of its own into `T/run`, waits until the eight files stand there (30 seconds at most), writes down how many it saw, and ends: so all eight are held directly before the claim and let go together | (a) all four exit 1, `E_INSTALLING`, stdout empty, naming `<claim>`, the first loop, `switching` and `at work`; the first installs. (b) exit 1, `E_INSTALLING`, naming the second loop, `staging`, `cut off`; the claim folder and the live folder byte for byte as the program left them, and no other folder beside them. (c) fails `E_NOT_INSTALLED`, naming `loop.json`; `copy, --ledger-id`; the live folder and `loop.json` as the inner install left them; no claim folder. (d) each program saw eight; one installs; seven exit 1, each with `E_INSTALLING`, or with `E_NOT_INSTALLED`, naming `loop.json`, and `copy, --ledger-id` (the checks of C lie behind all eight, so no refusal of C can come any more); after all have ended the live files are the copy's, the loop is closed, and neither `<claim>` nor a folder whose name begins with it is left. [E1, E3, who has no claim touches nothing] |
| I37 *changed (audit)* | the end fails. THREE with `closing=fail`; with `clearing=fail`; with `before-3=fail,clearing=fail`; with `staged-2=fail,clearing=fail` | the first two fail `E_NOT_CLOSED`, the detail with `EIO` and `loop.json`; `EIO` and `<claim>`; `copy, --restore`; the three live files are the copy's; the claim stands, `committed`; the loop is open; closed as in I1. `--restore` · as I50. The third fails `E_NOT_INSTALLED`, the detail with `tool.sh`, `EIO` and `<claim>`; `old, --restore`; the live files are the old ones, the claim stands. `--restore` · `RESTORED`; restored. The fourth fails `E_NOT_INSTALLED`, the detail with `more.md`, `EIO` and `<claim>`; `old, --restore`; no live file has another inode or time; the claim stands, `staging`. `--restore` · `RESTORED`; restored. [F4, F2, F1] |
| I38 *changed* | `init` while a claim stands. THREE killed at `claimed`; `after-1`; `closing`; `clearing` · `init --loop T/loops/second`; `init` on the next day into its default folder | each refused `E_INSTALLING`, naming `<claim>`, the phase, `<loop>` and `install --loop <loop> --restore`; no workspace made. After `--restore` · passes, exit 0. The first state, the claim folder renamed to `.skill-loop-install-demo-2`: another skill's · passes. [C2] |
| I39 *changed* | its place in the order. Killed at `claimed`, and at once: `SKILL.md` taken out of the live folder, a link `link.md` beside it, a workspace already at `--loop`, `--model m-none` · `init`. After each refusal its cause is put right, the claim by `--restore` | in turn refused `E_NO_SKILL`, `E_INSTALLING`, `E_SYMLINK`, `E_EXISTS`, `E_PRICE_UNKNOWN`; then passes. [C2, the order of `init`] |
| I40 *new* | the yes to round 1 when the loop has gone on. BASE through step 7 with YES, not installed; 13:05 `round`; a third line, `echo third`, in the copy's `tool.sh`; 13:10 `brief`; the new side's runs of step 4, each three hours later (seen `k` 7 to 9, unseen 5 and 6); 14:40 `pairs`; four judges as in step 6, start 15:00 to 15:03; 16:00 `verdict`: an offer again · `install` at 16:10 | refused `E_LEDGER`, naming the entry's id, `demo` and the id of round 2's offer, which is not that of YES. With `YES(round 2's id)` beside it, under another entry id, given as `--ledger-id` · installs; the live `tool.sh` prints `new` and `third`; `closed` names round 2's offer. [D2] |
| I41 *new* | one yes, one entry. Beside YES the same entry again, under `second-yes-2027`; beside YES the key `_note` with an object that holds only the same `installs` | the first refused `E_LEDGER`, naming both ids, whichever of the two is given; the second refused `E_LEDGER`, naming the entry's id and `_note`. A second entry whose `installs` names another offer · installs. [D5] |
| I42 *new* | the destination. `T/skills/demo-twin` and `T/other/demo`, copies of the live skill, bits kept. `live` in `loop.json` set to `T/skills/demo-twin`; `--skills T/other`; `skill` set to `../away/demo` and `live` to `T/away/demo`, a copy too. The first two once more, with `--restore` in place of `--ledger-id` | each refused `E_LIVE_ELSEWHERE`, naming `T/skills/demo-twin` and `<live>`; `T/skills/demo` and `T/other/demo`; `T/away/demo` and `<skills>`. A closed loop with `--skills T/other` · refused `E_CLOSED`. [C4, after C3, R2] |
| I43 *new* | the loop's three files change under the claim. THREE; the program sets `cap` in `loop.json` to 5; adds a newline to `key.json`; to `rounds/1/verdict.json`; each with `staged-1=run` and with `after-3=run` | each fails `E_NOT_INSTALLED`, naming that file; `old, --ledger-id`; restored but for the program's change, which stands; with `staged-1` no live file has another inode or time. [E3, E5] |
| I44 *changed (audit)* | a change between the pass and the file's own switch. THREE with `before-1=run`, the program adds a line to the live `tool.sh`; with `before-2=run`, it makes `more.md` with `mine`; with `before-1=run`, it adds a line to the live `SKILL.md`; with `before-1=run`, it moves the live `SKILL.md` to `T/moved.md` and puts a link to it in its place | the first two fail `E_LIVE_MIXED`, the detail with `tool.sh: other`; `more.md: other`; `mixed, --restore`; the program's bytes stand, `SKILL.md` is the old one, the claim stands. The third fails `E_LIVE_CHANGED`, naming `SKILL.md`; `mixed, --ledger-id`; no claim folder; the line stands. The fourth fails `E_SYMLINK`, naming `SKILL.md`; `mixed, --ledger-id`; no claim folder; the link stands, and `T/moved.md` is as it was moved. [E4, F1, F3] |
| I45 *changed (audit)* | a staged file touched. THREE with `before-1=run`, the program adds a line to `<claim>/new-3`; clears its executable bits; takes it away | each fails `E_NOT_INSTALLED`, naming `tool.sh`; `old, --ledger-id`; restored: those bytes never stood live. `tool.sh` has the inode and time it had: it was never switched. [E4] |
| I46 *changed (audit)* | the way back touched. THREE with `before-1=run,after-3=fail`, the program adds a line to `<claim>/old-1`; to `<claim>/old-1` and to `<old>/SKILL.md` | the first fails `E_NOT_INSTALLED`; `old, --ledger-id`; restored, `SKILL.md` byte for byte the old one; and what the program wrote into `T/run` after its change shows that the line stood in `<claim>/old-1` before the way back began. The second fails `E_LIVE_MIXED`, the detail with `SKILL.md: copy`; `mixed, --restore`; `more.md` gone, `tool.sh` the old one. The line taken out of `<old>/SKILL.md` again · `--restore` · `RESTORED`; restored. [F, step 1] |
| I47 *new* | someone writes while it is put back. THREE with `after-3=fail,back-1=run`, the program overwrites the live `SKILL.md` with `mine` | fails `E_LIVE_MIXED`, the detail with `SKILL.md: other`; `SKILL.md` still says `mine`, `more.md` gone, `tool.sh` the old one; the claim stands. [F: looked at directly before] |
| I48 *new* | killed while staging, umask 022. THREE killed at `claimed`; at `staged-2` | no live file has another inode or time; `claim-1.json` is the only record and holds exactly the fields of E1: `phase` `staging`, `at` 2027-01-01T14:00:00.000Z, `files` `SKILL.md` 0644, `more.md` null, `tool.sh` 0755, `folders` `[]`; the loop open. `--restore` · `RESTORED`; restored. The same with a line added to the live `tool.sh` before `--restore` · `RESTORED`, and the line stands. [E1, E2, `staging`] |
| I49 *new* | someone's work in the way of `--restore`. THREE killed at `after-2`; then `more.md` overwritten with `mine` and `note.txt` added to the live folder · `--restore`, twice | each time fails `E_LIVE_MIXED`, the detail with `more.md: other`, `note.txt: other` and `<old>`, and no `SKILL.md:`; `mixed, --restore`; `SKILL.md` is the old one, `mine` and `note.txt` stand, the claim stands. Both moved away · `RESTORED`; restored. [`switching`, F3] |
| I50 *new* | finished forward. THREE killed at `closing`; at `clearing` · `--restore` at 15:00 | exit 0, stdout the four lines of the install; the live folder untouched; no claim folder, no `loop.json.installing`; `closed` with the ledger id, the offer and `at` 15:00; in the second `loop.json` byte for byte as before, `at` 14:00. A line added to the live `SKILL.md` before `--restore` · exit 0, the line `SINCE changed SKILL.md` directly before `INSTALLED`, and the line in `SKILL.md` stands. `install` after it · refused `E_CLOSED`. [`committed`, E7, E8] |
| I51 *new* | `--restore` itself is cut off or fails. THREE killed at `after-3`; then `--restore` with `back-2=kill`; `back-1=fail`; `clearing=fail`; `claimed=kill`. THREE killed at `closing`; then `--restore` with `closing=kill`; `closing=fail` | after the first `tool.sh` is the old one, `more.md` and `SKILL.md` are the copy's; the second fails `E_LIVE_MIXED`, `SKILL.md: copy`, `mixed, --restore`; the third fails `E_NOT_INSTALLED`, naming `<claim>`, `old, --restore`; the sixth fails `E_NOT_CLOSED`, `copy, --restore`. The claim stands each time, and its phase is the one it had. `--restore` again · `RESTORED` and restored in the first four, the install's four lines in the last two. [`--restore`] |
| I52 *changed (audit)* | who is at work. BASE killed at `after-1`; in `claim-2.json` the test sets `process` to itself (its `pid`, field 22 of its `/proc/<pid>/stat`, the machine's `boot_id`); the same with `started` `1`; the same with a `boot` of zeros; `process` set to one that has ended and that its parent has not waited for (state `Z`), with its true `started` and the machine's `boot_id`: `sh -c 'true & echo $!; exec sleep 60'` leaves one and prints its `pid`, and the test waits until its state is `Z` | the first · `--restore` · refused `E_INSTALLING`, naming the test's `pid` and `at work`; the second and the third · `RESTORED`: another process has that number now; the fourth · `RESTORED`: it has ended. [B, R4] |
| I53 *new* | two at once. BASE killed at `after-1`; `--restore` with `claim=run`, the program runs `--restore`; the same, the program runs `--restore` killed at `claimed` | the outer one exits 1, `E_INSTALLING`, stdout empty, in the first with `gone`, in the second with `cut off`; the live folder and the claim are as the inner one left them: put back and no claim folder; `tool.sh` the copy's and the claim standing. [one holder] |
| I54 *new* | nothing to restore. BASE; an installed loop; an empty folder at `<claim>`; BASE killed at `claim` · `--restore` | each refused `E_NO_CLAIM`, naming `<claim>`. In the third `install` · installs. In the last one folder `<claim>.<8 hex digits>` stands; `install` · the copy stands live, exit 0, no `<claim>`, and that folder is untouched. An empty folder as `--loop` · `E_NO_LOOP`. [R1, R3, E1, G6] |
| I55 *new* | a claim nobody can read. At `<claim>` a file; a link to an empty folder; a folder that holds only a file `stray`; a folder with a `claim-1.json` holding `{`; with one holding `{ "phase": "staging" }` | `install`, `--restore`, `init --loop T/loops/second` and `marks` · each refused `E_INSTALLING`, naming `<claim>` and `unreadable`. [C2, R4] |
| I56 *changed (audit)* | the guard. V55's two loops, the first killed at `after-1` · on the first `brief`, `measure --loop`, `round`, `lock`, `pairs`, `verdict`, `marks`, `close --why x` | each refused `E_INSTALLING`, naming `<claim>`, `switching` and `install --loop <loop> --restore`; `runs/` untouched too. `verdict --check` · `SAME <offer>`; `actions` and `result` of the first seen old run · as always. On the second loop `marks` · passes; its `install` and its `--restore` · each refused `E_INSTALLING`, naming `<claim>` and the first loop. After `--restore` `marks` passes on the first too. Killed at `clearing`: `close --why x` · `E_INSTALLING`, after `--restore` · `E_CLOSED`. [C2] |
| I57 *new* | the variable itself. `DXB_SKILL_LOOP_FAULT` `after-1=fail` without `DXB_SKILL_LOOP_NOW`; with it, `middle=fail`; `after-0=fail`; `after-1=stop`; `after-1`; `run` without a path | each exit 2, stderr begins `skill-loop: usage:`, stdout empty, untouched. `marks` with `middle=fail` · passes. [H] |
| I58 *new* | a copy of the loop. `<loop>` copied, bits kept, to `T/elsewhere/demo-20270101`, which has the same id · `install` with `--loop` that folder | refused `E_JUDGED_CHANGED`, the first line of stderr that of `verdict --check` there. [C7] |
| I59 *changed (audit)* | the claim lost on the way. THREE; the program puts a copy of the highest record into the claim folder under the next number, with `staged-1=run`; with `after-3=run`; with `after-1=run` | each exits 1, `E_INSTALLING`, stdout empty, naming `<claim>`; nothing more is touched: in the first no live file has another inode or time, in the second the three live files are the copy's, in the third `SKILL.md` is the copy's, `more.md` is not there and `tool.sh` is the old one; the claim folder as the program left it, but for what was staged after it in the first; the loop open. `--restore` · `RESTORED`; restored. [E: whose number is taken holds nothing, E4] |
| I60 *new (audit)* | the way back has a trouble, and the live folder is the old side's all the same. THREE killed at `before-1`, then `--restore` with `back-1=fail`; THREE with `before-2=fail,back-3=fail` | the first fails `E_NOT_INSTALLED`, the detail with `SKILL.md` and `EIO`; `old, --restore`; no live file has another inode or time; the claim stands, `switching`; the loop open. `--restore` again · `RESTORED`; restored. The second fails `E_NOT_INSTALLED`, the detail with `more.md`, `tool.sh` and `EIO`; `old, --restore`; `SKILL.md` is the old one, there is no `more.md`, `tool.sh` has the inode and time it had; the claim stands, `switching`; the loop open. `install` · refused `E_INSTALLING`. `--restore` · `RESTORED`; restored. `install` · installs. [F, the way back, F2, `switching`] |
| I61 *new (audit)* | a loop nobody can read. `loop.json` cut in the middle; `loop.json` holding `[]`; `key.json` cut in the middle; `key.json` holding `[]` · `install`, `--restore` and `marks`. THREE killed at `after-1`, then `key.json` cut in the middle · `--restore` | each refused `E_NO_LOOP`, naming that file and `unreadable`; in the last the claim stands as it stood. [C1, R1, §5.1] |
| I62 *new (audit)* | names every JavaScript object has. BASE, but the live skill has before `init` also `toString`, `Old.`; in step 3 the copy gets `toString` `New.`, a new page `constructor`, `More.`, and `tool.sh` as in BASE. Files to write: 1 `constructor`, 2 `toString`, 3 `tool.sh`. The same, and a file `valueOf` added to the live folder before `install` | the first installs, the three `WROTE` lines in that order; the second refused `E_LIVE_CHANGED`, naming `added valueOf`. [B: a manifest's own key] |

## J. What changes in the main contract

To be put there by the lead; this page does not edit it. What is marked *(audit)* stands there since the audit.

- **§1, codes**: new are `E_INSTALLING`, `E_LIVE_ELSEWHERE`, `E_NOT_INSTALLED`, `E_LIVE_MIXED`, `E_NOT_CLOSED`, `E_NO_CLAIM`. No code is dropped.
- **§1, calling**: `--restore` is a second flag that takes no value. The places get a row for `DXB_SKILL_LOOP_FAULT` (tests only, `install` alone, section H).
- **§1, exit codes**: "A command that exits 1 or 2 … changes no file" gets a third exception: `install` once its claim stands (section F), whose last line of stderr says which version stands live.
- **§5.1**: `init` gets `E_INSTALLING` after `E_NO_SKILL` and before `E_SYMLINK`. The commands of the guard (C2) get it directly after `E_NO_LOOP`: it is the one check that comes before `E_CLOSED`.
- **§5.1** *(audit)*: `E_NO_LOOP` also when `loop.json` or `key.json` is not a JSON object or cannot be read. The sentence on the guard says what C2 says: `install --ledger-id` is refused whichever loop the claim is of, the other commands when it is of their loop or unreadable, and `--restore` has refusals of its own, `E_CLOSED` not among them.
- **§8, V55** *(audit; it stands there since the build)*: the clause "the same results and judges' replies; each loop's prompts name its own folder", the lead's ruling on the test author's question.
- **§4.3**: `closed` after an install also holds `"offer"`. `live` is `<skills>/<skill>` written as one plain path, links unresolved (C4 compares it so).
- **§4.4**: the one thing section B adds: at a path no manifest holds, what is neither a regular file, a folder nor a link is *added*.
- **§5.10** and the cases I1 to I10: a pointer to this page. X3 stays as it is.
- Gone from §5.10: the `LEFT` lines (C9 refuses where they came from) and the rule that any string naming the skill makes an entry a yes.

## K. What the audit changed

2026-12-24. Three auditors read the build blind; the lead weighed what they found and ruled. Each ruling stands above at the rule it changes. A case not named here did not change. In this section R1 to R13 are the rulings; everywhere else on this page R1 to R4 are the refusals of `--restore`.

| ruling | sections | cases changed | cases new |
|---|---|---|---|
| R1, a trouble of the way back is said, and the claim stays | A5, F (the way back, F2, `--restore`) | | I60 |
| R2, the loop's folder is synced also when the closing was already written | E7, F (`committed`) | none can see it | |
| R3, the clearing is synced | E8, F1, G5 | none can see it | |
| R4, the guard before anything of the round; a loop that cannot be read is refused by name | C1, C2, C6, F (R1 of `--restore`), §5.1 | I19, I22 | I61 |
| R5, at work unless it is shown otherwise | B | I52 | |
| R6, no switch without the claim | E4 | I59 | |
| R7, a new file's place is looked at again in a folder just made | E4 | none can see it | |
| R8, a path is looked up as the manifest's own key | B | | I62 |
| R9, the day is a day | D4 | I9, I10 | |
| R10, which folders the way back takes away; which copy a claim is of | B, F (the way back, 2) | | |
| R11, what stays open, said | G1, G6, G7, G9, G10, G11 | | |
| R12, V55's clause registered; the guard's sentence as C2 has it | J, §5.1 | | |
| R13, cases that can go red | I | I34, I36 (d), I37, I44, I45, I46, I56 | |

In I36 (d) the outcome is narrower than it was: `E_LIVE_CHANGED` and `E_CLOSED` are no longer among the seven's codes. In every other *changed (audit)* row the earlier states and their outcomes are as they were.
