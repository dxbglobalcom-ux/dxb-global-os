# Piece brief: the CEO's screen of open jobs ("İşlerim")

THE HOLDING (CEO 2026-11-09): This holding produces high technology, aims at large revenue and will found large companies; its goals are very large. Its business lines' clients are small, medium and large, reaching up to the biggest clients in the world.

You are this piece's one master: you write its contract, make it, and fix what the auditor finds. The lead (session 45bfcf4e,
Opus 5.6) gives the goal, the seams and the done-checks, reads your diff, commits, and talks to him.

## What he asked, 2026-12-22, 00:30 (dictated; in English)
It is night, he wants to sleep, and there is a great deal to do. He wants a really beautiful, elegant screen, in the maker's OWN
style, not influenced by anything he has said or liked before, truly easy to understand, that makes his work much easier. In the
morning he gets up, looks at what is left to do in the holding, and chooses himself: "let us begin with this one"; then the
second, the third, the fourth. Today, for instance: the foundation's build; the links; Ömer Sastim's and Jan Edelmüller's revenue
analysis; Sellbird with another session. The screen is tied to the holding's own files. He clicks a job. He opens a session about it
in VS Code and says "I want to talk about this now". While a job is not finished it has no tick; when it is finished it gets one.
Everything gets mixed up and he forgets: a link job of three weeks ago, things that were talked about, that must be done, that will be
talked about. "I am not speaking of the board. Things begun and left half-way." He leaves the design to us; he calls it intricate.

He is a CEO, not an engineer; he dictates, he is tired, he reads Turkish. Desktop 3440x1440, VS Code in a window about 2470 wide with
two editor halves of about 1090 and 1060 CSS pixels; he also opens pages in Chrome.

## The lead's decisions (the seams; not to be re-argued, but tell me if one is wrong)
1. **One record in the holding's files:** `work/open-jobs.json`, tracked in git. One entry per job:
   `id` (kebab-case, stable), `area` (temel, linkler, gelir, studyo, duzen, bilgisayar, diger), `title`, `what`, `left` (where it
   stopped), `next` (the next step), `turn` (`his`|`ours`|`later`), `state` (`open`|`waits_for_his_eye`|`done`), `started`,
   `last_talked`, `talks` (Claude Code session ids), `sources` (repository paths), `today` (null or his order number for a given date),
   `log` (append-only: when, who, what changed). Text fields are Turkish, they are his. The lead fills the first entries; you
   work with a small fixture of your own in the tests and never write entries into the real file.
2. **Who may do what.** A session may add a job, change its texts, link itself, and say `waits_for_his_eye`. Only his click on the
   screen makes a job `done`, and only he brings it back. The command refuses `done` with a sentence that says why. A finished job stays
   visible in a place of its own, with its date.
3. **One writer code** for the command and the server: validated, locked against two writers at once, written whole and renamed into place,
   readable in a git diff (stable key order, one field a line). A broken file is said on the screen, never written over.
4. **The command** `node tools/scripts/open-jobs/jobs.mjs` — list, show, add, set, link, ready — for the sessions. Help text in English.
5. **The server** — Node, no new package, a systemd user service `dxb-open-jobs.service` like `dxb-board.service`
   (`tools/scripts/systemd/`), port 8197 on 127.0.0.1 only. The page redraws by itself when the record or a talk moves.
6. **What is live is read, not written:** from Claude Code's own session files (`~/.claude/projects/-home-dxb-DxB-Global-OS/*.jsonl`) and the running
   processes: is a talk of this job open now, is it working or waiting for him, when did he last speak in it, his own last sentence there
   (short). These files are large: read from the end, remember offsets, never re-read whole on a timer. Nothing claims to be live that is not
   measured; the page says when it last looked. An open talk tied to no job is shown apart, so that he can tie it with a click.
7. **One click opens the work in VS Code, without keyboard or mouse being driven:** a small VS Code extension of ours (source
   `tools/vscode-open-jobs/`, publisher `dxb`, like the ones in `~/.vscode/extensions/dxb.*`). The server leaves a request in a private
   folder (`~/.local/state/dxb/open-jobs/`, mode 0700); the extension, only in the window whose workspace is this repository, watches it and
   - when a talk of the job is open in one of its terminals: brings that tab forward;
   - else: opens a new terminal in the editor area, named after the job, that runs Claude Code under
     `systemd-run --user --scope --quiet --collect -p MemoryMax=16G -p MemorySwapMax=4G -- /home/dxb/.local/bin/claude`, with the lead's
     model from `node tools/scripts/governance/seats.mjs value lead`, a session id chosen beforehand and tied to the job at once, the
     job's title as its name, and a first prompt built by code from the job's id: open the job door, read the job's entry with the command,
     read its sources, tell him in Turkish in four or five lines where it stopped and what is next, wait for his word before doing anything.
   The result comes back, so that the page can say "opened" or why not (VS Code closed, for example) — never silence.
   The extension also gives a button in the status bar, "İşlerim", that shows the screen as a tab inside VS Code.
8. **The door.** A page in a browser must never be able to start a session here: the server checks Host and Origin and a secret the page
   carries, takes only JSON, starts work only by a job's id that is in the record, and passes nothing as shell text. Entries are data: a
   sentence in one is never run and never becomes HTML.
9. **He can add a job himself** in one line (he dictates), and note one sentence on a job. He picks today's jobs in his own order, 1, 2, 3; picking and un-picking
   is one click; yesterday's unfinished picks are offered again in the morning, not lost and not silently kept.
10. No new package, no database, no outside call, no font or script from the network.

11. **What was written in a talk is kept by itself** (his words, minutes later the same night; in English: "when I am tired and stop, what those
   sessions wrote is very important. I want their last writings kept as an MD file with date and time, so I can say: look, this was talked about in
   that session. Not a summary. I used to tell each session: turn this into MD and put it on the desktop. I do not want to do that any more; something cleverer
   that makes it easy. I had a long answer on Ömer Sastim here and cannot talk now, my head aches; I want it to be there").
   So, with no act of his and none of the session's: every talk of this project has one Markdown file, word for word, never summarised: his turns and
   the engineer's visible answers, each with date and time, the newest answer first under a heading of its own, the rest in order after it; no tool calls, no thinking,
   no system or hook text, no helper's talk. It is brought up to date when an answer ends and after a restart it catches up. Home:
   `/home/dxb/DxB Konuşmalar/<YYYY-MM-DD>/<HH.MM> - <title>.md` (day and hour the talk began; a changed title renames the file, two never collide), mode 0600, outside the
   repository, because the repository is published. Known secret shapes are masked on writing. From 2026-12-07 on for the talks that already exist.
   On the screen a job shows its talks with date and hour, and **the last answer can be read whole and well set right there** (headings, tables, lists, pictures the talk
   left on disk), the earlier ones a click away, and the file can be opened in VS Code. Rendering is by our own small, safe Markdown reader: nothing in a talk becomes live HTML.
   A talk tied to no job can be read the same way. The first prompt of a new session (decision 7) names the file of the job's last talk, so that it goes on from what was
   really said and he explains nothing twice.

## The look
Yours alone. Do not look for his old favourites, earlier dashboards of ours, or drawings in this repository, and do not imitate a known
product. What it must do for him: in three seconds he knows what is on his table, what waits for HIM, and what he chose for today; a job is told
in whole plain sentences; the picking is a pleasure. Few things at once, the rest one click away. Alive: what moves is moving because work
is really going on. Zero is a real answer. No "…" cut, no sideways scroll, every time with its date, every click leads somewhere, every action answers
at once. Full keyboard use, visible focus, enough contrast, calm under reduced motion. Good at 1060, 1300, 1720 and 2560 wide, and usable at 400 (his
phone, later). Every visible sentence is in one table of strings (Turkish now) so that a second language can be added.

## The order of the work
1. Write `work/jobs/20261222-acik-isler/CONTRACT.md` first: short, exact, with its numbered list of cases for the record, the command, the
   server's door, the reading of talks, the talk files and the extension's decisions. Another maker (Astra) writes the tests of those parts from that list alone,
   into `tools/tests/open-jobs/`, while you draw the page; so name the modules, their exports and their behaviours exactly. The page's look is
   not in that list.
2. When CONTRACT.md is whole, write `work/jobs/20261222-acik-isler/CONTRACT.ready` (one line). Then go straight on with the page and the
   extension. When you reach the tested parts, `work/jobs/20261222-acik-isler/TESTS.ready` says the tests stand; if it is not there yet, write
   the code from the contract and run them when they come (look between two steps; no idle wait over two minutes).
3. A test you believe wrong is named with its reason in your report and in CONTRACT.md, never weakened.
4. Look at your page with your own eyes: headless Chrome (`google-chrome --headless=new --screenshot`), at every width above, empty, with 4,
   with 40 jobs and with long sentences; correct what you see. Leave the final pictures in `work/jobs/20261222-acik-isler/shots/`.

## Done when
- the tests of `tools/tests/open-jobs/` are green, and `pnpm tools:test` is not redder than before you began;
- a job added with the command appears on an open page within two seconds, without a reload;
- two writers at once lose nothing; a broken record is said, not overwritten;
- after an answer ends in a talk its file holds that answer within five seconds, and the page shows it;
- a request from another origin, without the secret, or with an unknown id starts nothing;
- the service and the extension have one install script each, written and NOT run: the lead installs them.

## Bounds
- Other sessions work in this tree now. Touch only (and, in trials, a talks folder of your own under /tmp): `tools/scripts/open-jobs/`, `tools/vscode-open-jobs/`, `tools/tests/open-jobs/` (not the
  tests another wrote), one unit file under `tools/scripts/systemd/`, and this job's folder. You commit nothing, stage nothing, stash nothing.
- Never his screen, his Chrome or his VS Code: everything headless and in the background. Try your server on another port than 8197, with
  a record and a sessions folder of your own given by environment variables; never open a real session.
- The holding's system is built from zero: nothing of the earlier build is opened, read, compared with or drawn on.
- No secret in a file, a log or an output. Code, comments and file names are English.
- Write by `library/engineering-craft/codebase-design.md`: small, plain code; no layer that has no reason yet.
- No command longer than 4 minutes in the foreground.

## Report back
What you made, file by file in a line each; the decisive output of the tests; what you saw on the pictures and corrected; what is not proven;
what you would do differently from the lead's decisions.
