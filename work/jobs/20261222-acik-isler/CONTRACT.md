# Contract: the CEO's screen of open jobs ("İşlerim")

For the maker of the tests (`tools/tests/open-jobs/*.test.ts`, vitest, run by `pnpm tools:test`). Everything a test needs is here. The page's look
is not in this list. All code is ESM on Node 22 with no package, in `tools/scripts/open-jobs/`; the extension is CommonJS, in `tools/vscode-open-jobs/`.
Tests use their own folders under the system's temporary folder; never the real record, `~/.claude`, port 8197 or a real session.
Times: a *time* is an ISO string (`2026-12-21T23:30:00.000Z`); a *day* is `YYYY-MM-DD`. A day, and every hour shown to him, is local time of the
process (`TZ`; his is `Europe/Berlin`).

## 1. The record — `record.mjs` (everything synchronous)
The file: `{"version": 1, "jobs": [ job, … ]}`. A job has exactly these keys, in this order:

| key | value |
|---|---|
| `id` | `^[a-z0-9]+(-[a-z0-9]+)*$`, at most 80 characters, unique in the file |
| `area` | `temel` `linkler` `gelir` `studyo` `duzen` `bilgisayar` `diger` |
| `title` | 1 to 300 characters |
| `what` `left` `next` | string, may be empty, at most 4000 characters each |
| `turn` | `his` `ours` `later` |
| `state` | `open` `waits_for_his_eye` `done` |
| `started` `last_talked` | a day or a time |
| `talks` | session ids (lower-case UUIDs), no repeats |
| `sources` | paths relative to the repository: not empty, no leading `/`, no `..` part |
| `today` | `null` or `{"date": day, "order": whole number from 1}` |
| `log` | entries `{"at": time, "who": "ceo" or "session" or a session id, "change": word, …}`; append-only |

Exports:
- `readRecord(path)` → the parsed `{version, jobs}`. No file: `{version: 1, jobs: []}`. Not JSON, an unknown or missing key, a wrong value, an id twice: throws
  `RecordError` with `code: "broken"` and a message that names what is wrong (the job's id and the key, when known).
- `changeRecord(path, change, {who, now, wait})` → the changed job as it now stands (`drop`: as it stood). `wait`: seconds to wait for another writer, default 20, then `busy`. `who`: `"ceo"`, `"session"` or a session id. `now`: a `Date`, default the clock.
  `change` is one of the kinds below. Throws `RecordError` with `code` `"broken"` (file unreadable: it is left byte for byte), `"unknown"` (no such job),
  `"refused"` (this writer may not do this) or `"invalid"` (a wrong value, an unknown kind or key). After any throw the file is unchanged.
- `RecordError` (`.name`, `.code`, `.message`), `AREAS`, `TURNS`, `STATES` (arrays).

| kind | keys | who | what it does | log `change` |
|---|---|---|---|---|
| `add` | `title`; optional `id area what left next turn started last_talked sources`; the ceo also `today` (a day) | both | new job, last in the file. Defaults: `id` made from the title, `area` `diger`, texts empty, `turn` `later`, `state` `open`, `started` the day of `now`, `last_talked` `now`, `talks` `[]`, `today` null, or with `today` picked as in `pick`. | `added` |
| `line` | `text`, optional `today`, `area` | ceo | his one dictated line becomes a job: at most 90 characters → the title. Longer → the title is the first sentence if that is at most 90 characters, else the words that fit 90; `what` is then the whole line. No word is lost. | `added` |
| `set` | `job`, `fields` (some of `area title what left next turn started last_talked sources state`) | session | changes them. `state` may be `open` or `waits_for_his_eye`. Nothing differs → nothing written. | `changed`, with `fields`: the changed names |
| `ready` | `job` | session | `state` `waits_for_his_eye`, `turn` `his` | `ready` |
| `link` | `job`, `talk` | both | ties the talk; other jobs keep it too (change B). Already there → nothing written. | `linked`, with `talk` |
| `unlink` | `job`, `talk` | ceo | | `unlinked`, with `talk` |
| `finish` | `job` | ceo | `state` `done`; nothing else changes | `finished`, with `from`: the state before |
| `reopen` | `job` | ceo | a done job gets back the state it had before `finish` | `reopened` |
| `pick` | `job`, `date` (a day), optional `order` | ceo | stands in that day's list: without `order` last, with it at that place; the others of that day keep their order and the numbers stay 1, 2, 3 … without a gap. Picking again moves it. A pick of another day is replaced. | `picked`, with `date` |
| `unpick` | `job` | ceo | `today` null, the gap closes | `unpicked` |
| `note` | `job`, `text` (1 to 1000 characters) | ceo | | `note`, with `text` |
| `drop` | `job` | ceo | the job is no longer in the record; the picks of its day close up | nothing is written |
| `return` | `whole` (a job as `drop` gave it back), `place` (its index before) | ceo | the job stands again as it was, in its place and in its place of its day | nothing is written |

Cases:
1. A session's `finish`, `reopen`, `pick`, `unpick`, `note`, `unlink`, `line`, `set` with `state: "done"`: `refused`; the message for `finish` and `state: "done"` says that only his click on the screen finishes a job.
2. `set` or `ready` by a session on a done job: `refused`. `link` on it is allowed. The ceo's `set` and `ready`: `refused`.
3. `finish` on a done job and `reopen` on a job not done: `invalid`.
4. `finish` then `reopen` returns `waits_for_his_eye` to a job that had it, and `today`, `turn` as they were.
5. Made ids: Turkish letters become plain (`ç ğ ı İ ö ş ü` → `c g i i o s u`), everything else `-`; at most 60 characters, cut at a word; taken → `-2`, `-3`. A title with no letter or digit → `is`. A given `id` that is taken → `invalid`.
6. Texts are trimmed; a title is also brought to one line. Text is otherwise kept exactly: `<script>`, quotes, line breaks, emoji.
7. The file is written whole to a temporary file beside it and renamed into place. The bytes are stable: the same record gives the same bytes, valid JSON, two-space steps,
   one key of a job a line, one log entry a line, a line break at the end; a changed text touches the lines of that key and one log line (and the comma of the line before it).
   No temporary or lock file is left beside it.
8. Two writers at once, in different processes, lose nothing: 20 processes adding one job each give 20 jobs. A writer that was killed blocks nobody.
9. A change with a missing file creates it (its folder exists). A symbolic link is not a case.
10. The log only grows: every change that writes appends exactly one entry to the job (but `drop` and `return`, case 71); renumbering other jobs' `today` writes no entry to them.

## 2. The command — `node tools/scripts/open-jobs/jobs.mjs`
The record's path is `$OPEN_JOBS_RECORD`, else `work/open-jobs.json` of the repository the script lies in (whatever the current folder). `who` is `$CLAUDE_CODE_SESSION_ID` when that is a UUID, else `session`.

| call | result |
|---|---|
| `list [--all] [--json]` | the jobs not done, or all; a line each with id, area, state, turn, title; `--json`: an array of jobs. None: says so in one line |
| `show <id> [--json]` | everything of one job, its log too |
| `add "<title>" [flags]` | prints the new id alone on stdout |
| `set <id> [flags]` | flags of `add` but `--id`, and `--title`, `--state` |
| `link <id> [<session id>]` | the session id's default is `$CLAUDE_CODE_SESSION_ID` |
| `ready <id>` | |
| `done <id>`, `set <id> --state done` | refused: one English sentence saying only his click finishes a job |
| `help`, `--help`, no word | the help, in English, exit 0 |

Flags: `--id --area --what --left --next --turn --started --last-talked` and `--source` (repeatable; in `set` the given ones replace the list).
Cases: 11. exit 0 when done, 1 when the record or a rule refuses, 2 on wrong usage (unknown word, unknown flag, missing id); the reason goes to stderr, one line, no stack.
12. `link` without an id and without the variable: exit 2. 13. A broken record: every word exits 1, the file stays byte for byte.
14. The change stands in the file when the command returns.

## 3. Talks — `talks.mjs`
Input: Claude Code's session files, `<folder>/<uuid>.jsonl`, one JSON object a line. Other names are not talks.
- `maskSecrets(text)` → text with secrets replaced by `[gizli]`.
- `class Talk`: `new Talk(path)`; `await talk.catchUp()` → `true` when something shown changed. It reads from where it stopped, only whole lines; a last line without its
  line break waits. A file that became shorter or is another file (inode) is read from the start. A file that is gone → `false`, and what was read stays.
  A line that is not JSON is skipped.
  - `talk.bytesRead`: all bytes read so far (a test measures with it that nothing is read twice).
  - `talk.id`; `talk.title`; `talk.began`, `talk.last` (time of the first and last entry, or null); `talk.helper` (boolean); `talk.entries`;
    `talk.lastAnswer` (`{at, text}` or null); `talk.hisLast` (`{at, text}` or null).

An *entry* is `{who, at, text}`, and for the engineer also `part`:

| row in the file | entry |
|---|---|
| `type: "user"`, `message.content` a string or `text` blocks, with `origin.kind` `"human"`, or no `origin` and `promptSource` `"typed"` or `"queued"` | `who: "ceo"`; `image` blocks → the line `(resim)` each, after the text |
| `type: "attachment"`, `attachment.type` `"queued_command"`, `commandMode` `"prompt"`, `origin.kind` `"human"`; the text is `attachment.prompt` (string or blocks) | `who: "ceo"` |
| the first `ceo` entry of a talk, when `Skill(` stands in its first 300 characters | `who: "opening"` instead: a hand-over text, not his words |
| `type: "assistant"`, each `text` block, `stop_reason` `"end_turn"` or `"stop_sequence"` | `who: "engineer", part: "answer"` |
| the same with any other `stop_reason` | `who: "engineer", part: "note"` |

Cases:
15. Never an entry: `isMeta`, `isSidechain`, `isCompactSummary`, `isApiErrorMessage` rows; tool calls and results; thinking; `system` rows; every other `type` (`api-request-blob` holds texts too); other origins (`task-notification`, `peer`); a text beginning with `<command-name>`, `<local-command-` or `[Request interrupted`; an empty text.
16. `<system-reminder>…</system-reminder>` parts are taken out of a text; if nothing is left, no entry.
17. A row whose `uuid` was already read is skipped.
18. `lastAnswer.text`: the last `answer` entry; when it follows an earlier `answer` with no `ceo` entry, no other origin and no `note` between, only hook feedback (a `user` row with `isMeta` whose text begins `Stop hook feedback`), or belongs to the same `message.id`, the earlier ones stand before it, joined by an empty line. `at` is the last one's. A `note` never is the last answer.
19. `hisLast` comes from the last `ceo` entry, never from `opening`; its text is the last sentence of it, whole; a last sentence under 25 characters brings the one before it. No `…` is added.
20. `title`: the last `custom-title` row (`customTitle`), else the last `agent-name` (`agentName`), else the last `ai-title` (`aiTitle`), else the first 60 characters at a word of the first `ceo` entry, else `Adsız konuşma`.
21. `helper` is true when the rows' `entrypoint` begins with `sdk-`.
22. Every text is masked: private-key blocks (`-----BEGIN … PRIVATE KEY-----` to its end), `sk-…`, `ghp_ gho_ ghs_ github_pat_`, `glpat-`, `hf_`, `AKIA…`, `AIza…`, `xoxb-` and its kin, `sk_live_ rk_live_`, `tskey-`, JWTs (`eyJ….….…`), `Bearer <token>`, `://user:password@` (only the password), and the value of `password=`, `passwd=`, `secret=`, `token=`, `api_key=` (also with `:`, also in capitals, also as the end of a longer name like `DB_PASSWORD=`) when that value is at least 8 characters without a space. Ordinary words (`token sayısı`, `sk-`, a path, a UUID, a commit hash) stay as they are.

- `class TalkShelf`: `new TalkShelf({sessionsDir})`; `await shelf.look(ids?)` catches up every session file, or only those named, and returns the `Talk`s that changed; `shelf.talks` a `Map` id → `Talk`, helpers left out.
  Case 23. `look()` opens no file whose size, inode and change time stayed the same.

### Who is open now — `live.mjs`
`openTalks({liveDir, procDir = "/proc", cwd})` (synchronous) → `Map` session id → `{pid, at, status}`; `status` `"working"` | `"waiting"` | `"open"`.
Each `<liveDir>/<pid>.json` holds `pid sessionId cwd procStart status entrypoint updatedAt`.
Cases: 24. counted only when `<procDir>/<pid>/stat` exists and its start time (field 22; the name in parentheses may itself hold spaces and parentheses) equals `procStart`, `cwd` is the same, and `entrypoint` does not begin with `sdk-`.
25. `status` `busy` → `working`; `idle` or `waiting` → `waiting`; anything else → `open`. A half-written file is skipped. A missing folder → empty map. Two files of one session: the one with the later `updatedAt`.

## 4. Talk files — `talk-file.mjs`
- `talkMarkdown(talk)` → string. `talk` needs only `id title began last entries lastAnswer`.
- `keepTalk(folder, talk)` (synchronous) → `{path, written}`.
- `keptTalks(folder)` → `Map` id → `{id, title, began, last, path}`, read from the files themselves.

The file:
```
# <title>

<!-- dxb-talk {"id":"…","title":"…","began":"…","last":"…"} -->

## Son cevap — 22 Aralık 2026 00:41

<text of lastAnswer>

## Konuşma

### Siz — 22 Aralık 2026 00:30

<text>

### Mühendis — 22 Aralık 2026 00:41

(Bu cevap yukarıda, en başta duruyor.)
```
Headings by entry: `Siz` (ceo), `Açılış yazısı` (opening), `Mühendis` (answer), `Mühendis, çalışırken` (note). Without a last answer the second heading is `## Son cevap` over `Henüz cevap yok.`
Cases: 26. every entry stands there word for word, once, in order; the entries that make up the last answer stand whole at the top and as the pointer line in their place.
27. Path: `<folder>/<YYYY-MM-DD>/<HH.MM> - <title>.md`, from `began` in local time. In the title `/ \ : * ? " < > |` and control characters become spaces, spaces run together, leading and trailing dots and spaces go; at most 120 characters, cut at a word; nothing left → `Adsız konuşma`.
28. Same path for two talks: the second gets ` (2)`, the next ` (3)`. Keeping a talk again keeps its path. A changed title renames the file; the old name is gone.
29. File mode 0600, folders made by it 0700. Written whole beside and renamed. The same content → `written: false` and the file untouched.
30. No entry in the talk → `{path: null, written: false}` and no file.
31. `keptTalks` ignores files without the `dxb-talk` line, and other files; a missing folder → empty map. A title holding `-->` does not break it.

## 5. The Markdown reader — `markdown.mjs` (also runs in the page)
`parseMarkdown(text)` → an array of blocks, plain objects; the page makes elements of them with text nodes only. Never throws, for any string.
Blocks: `{type:"heading", level, children}` · `{type:"paragraph", children}` · `{type:"list", ordered, start, items:[{checked: true|false|null, blocks}]}` ·
`{type:"table", align:["left"|"center"|"right"|null], head:[children], rows:[[children]]}` · `{type:"code", lang, text}` · `{type:"quote", blocks}` · `{type:"rule"}`.
Inline children: `{type:"text", text}` · `strong` `em` `strike` (`children`) · `{type:"code", text}` · `{type:"link", href, children}` · `{type:"picture", path, alt}` · `{type:"break"}`.
Cases: 32. raw HTML is text, character for character. 33. A link is made only of `http:`, `https:`, `mailto:` addresses, and of bare `http(s)://` addresses; `[x](javascript:…)`, `data:` and file paths give their `children` as text (a file path that is not the same as its words: words, then the path in ` (…)`).
34. `![alt](path)` with a local path, and a link or a code word whose whole target is a local path ending in `.png .jpg .jpeg .webp .gif`, give a `picture`; a remote picture gives a link.
35. An unclosed code fence runs to the end. Table rows shorter than the head are filled with empty cells, longer ones cut. `snake_case_names` and `2 * 3 * 4` have no emphasis. A single line break inside a paragraph is a `break`.
36. 200 KB of `*`, `[`, `` ` ``, `|` or `>` is read in under two seconds.
`picturePaths(blocks)` → the paths of all pictures, in order, no repeats.

## 6. Asking the editor — `editor.mjs`, and the extension's decisions — `tools/vscode-open-jobs/decisions.js`
`await askEditor(stateDir, request, {takeWithin = 3000, answerWithin = 10000})` → `{ok: true, result}` or `{ok: false, reason}`.
It writes `<stateDir>/requests/<request id>.json` (folders 0700, file 0600, renamed into place). The extension takes it by renaming it to `<request id>.taken` and answers with `<stateDir>/answers/<request id>.json`.
Cases: 37. not taken within `takeWithin`: the request is withdrawn (no file left) and `reason` is `closed`. 38. Taken, not answered: `reason` `silent`. 39. The answer's `{ok, result, reason}` comes back, and both files are gone.

`firstPrompt({job, talkFile})` → the first message of a new session: English, holds the job's id, the words `Skill("dxb-team3")` within its first 300 characters, the command `node tools/scripts/open-jobs/jobs.mjs show <id>`, the path of the job's last talk when there is one, and that it says in Turkish in four or five lines where the job stopped and what is next and does nothing before his word. It never holds a text of the entry.

A request: `{id: uuid, at: time, kind, …}`:
- `kind: "start"`: `session` uuid, `name` (the job's title), `model`, `effort`, `prompt`;
- `kind: "front"`: `pid` of the talk's process;
- `kind: "show"`: `path` (absolute).

`decisions.js` (CommonJS) exports:
- `readRequest(text, {now, roots})` → the request, or null when it is not JSON, not of the forms above, `at` is more than 15 seconds from `now`, `model` is not `^[a-z0-9][a-z0-9.\[\]-]*$`, `effort` is not `low medium high xhigh max`, or `path`, once `..` parts are resolved, does not lie in one of `roots`.
- `launch(request, {claude, folder})` → `{name, shellPath: "systemd-run", shellArgs, cwd: folder}`; `shellArgs` exactly: `--user --scope --quiet --collect -p MemoryMax=16G -p MemorySwapMax=4G -- <claude> --session-id <session> --model <model> --effort <effort> --name <name> <prompt>`, each its own element: nothing is a shell text.
  `name` for the tab and `--name`: one line, at most 80 characters cut at a word, never beginning with `-`.
- `terminalOf(pid, shells, parentOf)` → the index in `shells` (process ids of the terminals) of the terminal the process runs in, found by walking `parentOf(pid)` up; -1 when none; ends on a loop, 0 or null.
- `isOurWindow(folders, repository)` → true only when one of the window's folder paths is the repository itself.

## 7. The server's door — `server.mjs`
`await startServer(options)` → `{port, url, key, close()}`. Options, all with defaults for his machine: `port` (0: any free one), `recordPath`, `sessionsDir`, `liveDir`, `procDir`, `stateDir`, `talksDir`, `repository`, `keepFrom` (a day, default `2026-11-30`), `model` (`{model, effort}`; default asked from `seats.mjs value lead` at each start), `takeWithin`, `answerWithin`, and `desktopDir` with `runProgram` (§8; without `desktopDir` there is no view of a Desktop).
Run as a program it reads `OPEN_JOBS_PORT` (8197), `OPEN_JOBS_RECORD`, `OPEN_JOBS_SESSIONS`, `OPEN_JOBS_LIVE`, `OPEN_JOBS_STATE`, `OPEN_JOBS_TALKS`, `OPEN_JOBS_DESKTOP` (default `~/Desktop`). It listens on 127.0.0.1 only.
The key: 64 hex characters, kept in `<stateDir>/key` (0600), the same after a restart. The page `GET /` holds it in `<meta name="open-jobs-key" content="…">`. Every `/api/` call carries it in the header `X-Open-Jobs-Key`, or `?key=` for the stream and pictures.

| call | answer |
|---|---|
| `GET /` and the page's own files | 200; `Content-Security-Policy` without `unsafe-inline` or `unsafe-eval`, no outside address; `X-Content-Type-Options: nosniff`; `Cache-Control: no-store` |
| `GET /api/state` | the state, below |
| `GET /api/stream` | server-sent events; the first at once, then one at each change; each `data:` is the state |
| `GET /api/talk/<id>` | `{id, title, began, last, file, live, lastAnswer, entries}`; when Claude Code has deleted the session file but its Markdown file stands: `{id, title, began, last, file, live: null, markdown}` |
| `GET /api/talk/<id>/picture?path=…` | the picture, only when that very path stands in the talk's texts as a `picture` and the file (relative ones from the repository) is a PNG, JPEG, WebP or GIF by its first bytes; else 404 |
| `POST /api/change` | body: a change of §1, made as the ceo → `{job}` |
| `POST /api/open` | `{job}`, `{job, fresh: true}` or `{talk}` → `{ok, result, reason, session}` |
| `POST /api/show` | `{talk}` or `{job, source: <index>}` → the editor's answer for the talk's file or the job's source |
| `POST /api/desktop` | `{act, name}`, §8 → `{ok, reason}` |

The state: `{lookedAt, today (the day), record: {ok, detail}, jobs, talks, reading: {done, total}, dropped, desktop}`. `jobs`: as in the record. `dropped`, `desktop`: §8 and case 71. `talks`: `{id, title, began, last, live (null | working | waiting | open), hisLast, answered (time of lastAnswer or null), jobs (the ids of the jobs it is tied to), file (path or null), textMark (changes whenever a text shown of the talk changes)}`, the newest `last` first; an open one without a word yet is there too.

Cases:
40. `Host` other than `127.0.0.1:<port>` or `localhost:<port>`: 403, for every call. 41. An `Origin` that is not `http://` + such a host: 403; `Sec-Fetch-Site: cross-site` on `/api/`: 403. `Origin: null`: 403.
42. `/api/` without the key or with a wrong one: 403, and nothing happens. A `POST` whose `Content-Type` is not `application/json`: 415. A body over 64 KB: 413; not JSON: 400. A path that is not in the table: 404; another method: 405. No answer carries `Access-Control-Allow-…`.
43. Errors are `{error: code, detail}`: `unknown` 404, `invalid` 400, `refused` 409, `broken` 409.
44. `open` with an id that is not in the record: 404 and no request file. A body with other keys: 400 and no request file.
45. `open {job}` with one of its talks open: a `front` request with that talk's `pid`, `session` its id. With none open, or `fresh`: a `start` request with a new session id; after `ok` the talk is tied to the job in the record (`ok` with `starting`: case 74); after not-`ok` the record is unchanged. A done job: 409, no request.
46. `open {talk}` only for a talk that is open now, else 404.
47. Editor closed: 200 with `{ok: false, reason: "closed"}`.
48. A job added by the command is in the stream within two seconds. 49. A session file that gets an answer has it in its Markdown file and `answered` in the stream within five seconds. 50. At the start every talk with an entry on or after `keepFrom`, and every talk tied to a job, gets its file.
51. A broken record: `record.ok` false with the reason in `detail`, `jobs` the last good reading, else empty; changes get `broken`; when it is whole again the stream says so by itself.
52. `close()` ends open streams and resolves.

## Changes after CONTRACT.ready
**A. Spoken secrets (the lead, 2026-12-22; joins §3).** He dictates or types a sign-in password into a talk now and then, just before or just after the word for it.
`talks.mjs` also exports `spokenSecrets(text)` → the values found, in order, no repeats. A value is a word (outer quotes, brackets, and a closing comma, colon or question mark taken off; a closing full stop
or exclamation mark belongs to it) of 6 to 64 characters that holds a letter and a digit, stands within 120 characters of `şifre`, `sifre`, `parola`, `password`, `passwort` or the word `pin` (with any ending, any
capitals), and is not a date, an hour, a version (`v2.1`, `5.6`), a path or address, a UUID, a commit hash, a file name with a known ending, or a model's name (`gpt-…`, `claude-…`).
`new TalkShelf({sessionsDir, hiddenPath})`: values found in his entries are remembered in `hiddenPath` (0600) as a random salt and salted scrypt hashes, never as text, and every word of every
talk (his and the engineer's) that is one of them, with or without its closing full stop or exclamation mark, is shown as `[gizli]`: in `entries`, `lastAnswer`, `hisLast`, titles and so in the files and the state. A value learned later is hidden in the talks read
before it too: `look()` counts those as changed. Without `hiddenPath` it is remembered in memory alone. The server keeps it at `<stateDir>/hidden.json`.
Cases: 53. `Zorblat77. Bu şifreyi ona ver` and `şifre sorarsa gir "Zorblat77."` and `parolam zorblat77`: the value is hidden, the rest of the sentence stays. 54. The same value in another talk with no such word near it is hidden, whichever talk was read first; also
after a new shelf with the same `hiddenPath`. 55. Beside the word but kept: `22.12.2026`, `00:41`, `v2.1.354`, `Opus 5.6`, `B85`, `gpt-6.3-astra`, `work/jobs/20261222-x/a.md`, `rapor2.pdf`, a UUID, a commit hash, `şifre12` used as nothing but the word itself with an ending is no matter.
56. `hiddenPath` never holds a value, a part of one or its length.
**B. A talk may be tied to several jobs (the maker, 2026-12-22).** The lead's first entries tie 23 talks to more than one job, and they are right: one evening holds several jobs. So `link` takes nothing away from another
job, and a talk in the state has `jobs` (a list, empty when it is tied to none) in place of `job`. §1's table and case 10, and the state in §7, are corrected above.

**C. What was settled while making it (the maker, 2026-12-22).** Nothing above is changed by it.
- The editor's reasons for a no, besides `closed` and `silent`: `elsewhere` (the talk is open, but in no terminal of this window), `refused` (a request that is not fresh and whole), `failed`, `unknown` (the file is gone).
  Its good results: `opened`, `starting` (case 74), `front`, `shown`.
- `POST /api/open {job}` a second time within 20 seconds, while the session just started is not yet seen as open, answers `{ok: false, reason: "starting"}`: a double click must not start two sessions. `fresh: true` is not held back.
- The record's `busy` (another writer holds the lock; the server waits as case 63 says) is answered with 409.
- The state is sent again every 15 seconds with a new `lookedAt`, so that the page can say when it was last looked.
- A spoken password is hidden whatever its capitals; sizes (`3440x1440`) and amounts (`2026'da`, `10.000TL`) beside the word are not taken for one.

## 8. The second round (2026-12-22, after the two audits; the lead's `FIX-BRIEF.md`)
### What was found
57. **Nothing kept is lost.** `Talk` also has `rows`: for each entry the `uuid` of its row, or the row's time without one. `talkMarkdown` writes, when the talk has `rows`, a line `<!-- dxb-held {"entries":n,"print":"…"} -->` under the `dxb-talk` line.
   `keepTalk` finds in the talk's present file rows that the talk no longer begins with (the session file was cut, replaced or rewound, also while the server was down): the file is first kept beside as `<its name> (önceki hâli).md` (then ` 2`, ` 3` before the bracket closes), all its words in it, its mark
   `dxb-talk-earlier`, so that `keptTalks` passes it over. A present file without the held line is kept beside when its talk began at another time or ended later than the talk now does. A talk that only grew, or whose title or hidden words changed, leaves no second file. A session file emptied to no entry leaves the talk as it was kept, on the screen too.
   A session file rewritten in place, at any size, is read from the start: what stood just before the place where the reading stopped is compared first (not counted in `bytesRead`).
58. **Spoken secrets, wider** (`spokenSecrets`). (a) Digits alone, 4 to 12, at most three words away from the word for a password or pin (an ending with an apostrophe, `4812'yi`, is taken off). Not: 2020 to 2039, the years of every date; a number that counts something (`4000 TL`, `2048 bit`, `port 8197`); beside `şifreleme`, `şifreli`, `şifresiz`.
   (b) A value given directly: after the word, with any ending and at most one `bu`, `şu`, `is` between, stands `:` or `=` and then the value, or the value in quotes; also when it stands alone on the next line. 4 to 64 characters, letters alone too. Not: an ordinary answer (`yok`, `değişti`, `required`, …), a date, an hour, an address, a file name. `Pinterest` is not a pin.
   Ordinary talk stays: `şifre ekranı`, `parola istemeyen`, `şifre: yok`.
59. **A value learned later** is hidden, everywhere it was shown: `textMark` changes, so an open page fetches the text again; and every file in the talks folder is brought to it (text, title and file name), also the file of a talk whose session file is gone and an earlier file of case 57. After a restart the kept hashes do the same (letters alone and digits alone too; `hidden.json` then holds one byte of a second salted hash beside, to find the words worth comparing).
60. A row with `isMeta` is never an entry: the engineer's and a queued one's too. It still counts as hook feedback in case 18.
61. **A broken record opens nothing:** `open {job}` is 409 `broken`, with no request, also when one of its talks is open. The tie the server makes by itself after a good start stands in the log with the new session's id as `who`.
62. A writer that was killed leaves its temporary file only until the next writer: it clears such leftovers beside the record, under the lock. Leftovers in the talks folder are cleared when the server starts.
63. The server waits at most two seconds for the lock, then 409 `busy`.
64. The state folder, `requests` and `answers` are set to 0700 at every start of the server and of the extension, also when they stood open before.
65. Without `keepFrom` a talk last spoken in on 2026-11-30 is kept, one of 2026-11-29 is not.
66. `decisions.js` also exports `isAddress(link)`: true for `http:`, `https:` and `mailto:` addresses only; those are opened outside VS Code.

Seen, not tested: with the connection lost (or nothing heard for 40 seconds) no sign turns, nothing is said to be working, and the page says since when it could not look. Borders of buttons and fields reach 3:1.

### His Desktop — `desktop.mjs`
`new Desktop({folder, run})`: `folder` his Desktop; `run(program, args)` → a promise of what the program printed, rejected when it failed (default: the program itself, no shell, 20 seconds).
- `look()` → `{items, trashed}`, read anew, or null when the folder cannot be read. An item: `{name, title, note, kind, size, at}`, the newest `at` first. `name` as in the folder; `at` its change time; `size` in bytes, null for a folder and a program: a folder is never counted. Top level only; names beginning with `.` or ending in `~` left out.
- `kind`: `program` (a `.desktop` that he may execute, `Type=Application`), `page`, `film`, `picture`, `sound`, `document`, `folder`, `other`. A program's `title` and `note` are its `Name` and `Comment` (the Turkish ones when it has them); a `.desktop` he may not execute is `other` under its whole file name: a file from elsewhere cannot dress up as a program. Other titles: the file's name without the ending that its kind already tells.
- `open(name)`, `trash(name)`, `restore(name)` → true, false when it did not work, null when there is no such item (`restore`: when it was not put in the trash here).
- `trashed`: `{name, title}` of what was put in the trash here and not brought back, in memory only.
Cases:
67. The listing as above; a hidden file, a file inside a folder and a file that vanished between are not in it.
68. `open` runs exactly `systemd-run --user --wait --quiet --collect --description=dxb-open-jobs -p KillMode=process -p StandardOutput=null -p StandardError=null -- gio launch <path>` for a program, the same with `gio open <path>` for the rest: outside the server's own service, so that a restart of the server does not close his program, and without a name in the journal.
69. `trash` runs `gio trash <path>`, never a deletion; `restore` runs `gio trash --restore <address>` with the address `gio trash --list` tells for that very path and that was not there before. If something else stands at the place by now, nothing is overwritten: false.
70. `POST /api/desktop` `{act: "open"|"trash"|"restore", name}`: a name that is not in the listing read at that moment (`../x`, `a/b`, an absolute path, a hidden name): 404 and nothing runs; other keys or another `act`: 400. Not done: 200 with `{ok: false, reason: "not-opened"|"not-trashed"|"not-restored"}`. The door of §7 holds for it.
   The state's `desktop` is what `look()` gives, null without a Desktop; a new file on the Desktop is in the stream within five seconds. No name of an item goes into a log, the record or a file of ours.

### Taking a job off the list
71. `drop` and `return`: of a session both `refused` (`jobs.mjs drop <id>`: exit 1, one sentence). After `drop` nothing in the file tells of the job; `drop` then `return` gives the file back byte for byte. `return` of an id that stands there again: `invalid`.
   The page sends `{kind: "return", job}`; the server holds the dropped job in memory, puts `whole` and `place` in itself, and refuses a `whole` from outside (400); an id it does not hold: 404. The state's `dropped`: `{id, title}` of those held, so that "Geri al" stays while the page is open. After a restart of the server it is gone.

### From the second auditor (`audits/second.md`, what the lead took)
72. **Right beside the word** (the next word before or after it, or given directly as in 58b) a value with a letter and a digit is taken from 4 characters on, also with `@`, `/`, `\` in it, with its digits first (`1907fener`), as a hex-like word (`cafe2024`), and with the word itself in it (`Password1!`, `Parola12`; there the word must stand once more beside it:
   `şifre12` by itself is the word with an ending). Farther off, up to 120 characters, the narrower rule of change A stands. Still not: what case 55 and change C name, a mail address, an address on the web, a path (beginning with `/`, `~`, `.` or with two slashes), a size or amount with its unit.
   **The engineer's words teach too**, but only a value given directly with a digit in it (`Yeni şifreniz: Kq7mzP2x`): he writes about passwords all day. An ending after an apostrophe is not part of a value.
73. **The record is published, so it passes the same hiding.** `title`, `what`, `left`, `next` (also in `fields`) and `text` of every change are cleaned by `changeRecord` itself: key shapes and the spoken secrets of that very text, for every writer. Before that the server and the command also hide in them the words behind the kept hashes (`<state folder>/hidden.json`; the command: `$OPEN_JOBS_STATE`, else his own).
   What he says in his line or note is learned by the server like his words in a talk. An `id` made from a title is made from the cleaned one. `return` puts back what stood, unchanged.
74. **A started talk is tied when its session is seen open.** The extension answers `opened` when Claude Code's own file of that session stands in `~/.claude/sessions`, looked for during 7 seconds; when only the terminal stands by then, `starting`. After `starting` the server ties nothing; it ties the talk at the first look that sees it open, and forgets it when it has not come in 5 minutes.
   A start that fails for any reason, also when the model cannot be asked, leaves nothing behind: the next click starts anew and does not hear `starting`.
75. A talk's file name holds no backtick and no line break of any kind. `readRequest` gives null for a `prompt` beginning with `-`.
76. **Words of our own work are never learned**, nor hidden in the record: `dxb-…`, `localhost:…` and any word with a port, graphics cards, models, protocols and the like (`RTX4090`, `WPA2`, `base64`, `1Password`), short row names (`B85`, `LV001`), and the ids of the jobs.
77. Case 23 once more, able to go red: a file whose size, inode and change time stayed the same is not opened, even if it cannot be opened. Case 55's `şifre12`. Change C: `starting` and `fresh`, `busy`, the state again every 15 seconds, sizes and amounts, `elsewhere`. Case 50: an old talk tied to nothing gets no file.
78. **A row of an unexpected shape costs that row alone**: wrong types anywhere in it, no time, a title that is no text. The rows before and after it stand, and so do the other talks.
79. A refusal says why: besides `{error, detail}` an answer to a refused change may hold `reason`: `too-long`, `empty`, `finished-already`, `not-finished`, `not-tied`, `taken`. The page has a sentence of its own for each.

Seen, not tested: above an answer in a job's sheet stand the name of its talk and its date, and that the talk belongs to other jobs too, when it does; a job lit by a talk of several jobs names that talk; a failed fetch says so and offers to try again; his line and his note grow with what he says.
