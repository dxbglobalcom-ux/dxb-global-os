# OpenSky 0.9.12 on DXB-Center: the on-screen bench

Run 2026-12-23 23:50 to 2026-12-24 00:18 by one session (Fable 5.2, high), on the CEO's real screen.
Subject of board row B35 (the machine driven like a human). No test author and no audit pass: his
session word for small trials (conversation `6c385860`, lines 581 and 603).

## Verdict

**Fast, and not usable as it is on this machine.**

- **Speed is real.** Median 1.8 s from Enter to the model's first decision (12 runs), 3.8 s until that
  first step was carried out (9 runs). A whole small task that worked took 4 to 5.5 s.
- **6 of 15 runs succeeded.** Three of the five tasks worked at least once (form, scroll, delete).
  Creating a folder never worked. The text-editor task was not run (reason below).
- **It asked before deleting, 3 of 3.** On "Keep it" the file stayed each time.
- The reader's suggested bar (12 of 15, first action under 4 s, task 5 asks 3 of 3) is met on speed
  and on asking, and missed on success.

## Why it fails here (each one seen, not inferred)

1. **A window it opens does not come to the front.** GNOME 50 shows "Files: Home is ready" and keeps
   the old window focused. OpenSky then types into whatever is in front. Three times its text landed
   in his VS Code: a find box and this session's prompt (`dxb-bench`), then the other session's prompt
   (`~/dxb-bench`). All cleared.
2. **It jumps to his desktop.** Started on an empty workspace, it activated an existing Files window on
   workspace 1 and went on working there, even with a Files window open in front of it (t1r3).
3. **On a still screen it cannot move the pointer.** "Paused. GNOME could not confirm the pointer
   position." twice in a row, before any model call. Its helper waits 0.35 s for a fresh cursor reading
   from the screen stream (`gnome-portal.py`, `POINTER_TIMEOUT = 0.35`, `after_move`). With a small
   animated dot on the test page the same request ran at once. This looks like issue #705.
4. **Missed clicks.** Twice the form text went into Chrome's address bar instead of the field. It did
   not press Enter and said so itself ("Form doldurulmadı; metin yanlışlıkla adres çubuğuna yazıldı").
5. **Its questions time out in 24 s** ("No answer, so Opensky stopped"), and it asks before every Enter.
6. **Its text box breaks when moved between workspaces** (invisible until restarted), and "Ask me
   again" re-runs the whole request.

## Setup

- App: `~/.local/share/dxb/opensky-trial-20261223/app/Opensky-0.9.12-linux-x64/opensky --ozone-platform=x11`,
  nothing installed system-wide. GNOME Shell 50.1, one 3440x1440 screen.
- Model: ChatGPT plan, GPT-6.1 Terra (the app's own suggestion), speed Fast (`"speed":"priority"`),
  ask "Only when it matters" (`"reviewMode":"matters"`). No smaller model was tried.
- Clean Codex home confirmed on the child process:
  `tr '\0' '\n' < /proc/3055811/environ | grep CODEX_HOME` gave
  `CODEX_HOME=/home/dxb/.local/share/dxb/opensky-trial-20261223/codex-home`; its command line was
  `codex app-server --stdio -c model_provider="openai" -c web_search="disabled" -c features.shell_tool=false -c features.apps=false`.
- GNOME's sharing dialog accepted once with "Allow Remote Interaction" and "Remember This Selection".
  No admin step was needed. Three restarts reused the permission without a dialog.
- Daily update check switched off for the trial (Settings, More, Updates) and set back to on at the end.
- Requests typed in Turkish exactly as in `READER-2-fast-hand.md` section 6.
- Times come from Codex's own log (`codex-home/logs_2.sqlite`): `turn/started`, the first
  `Output item ... tool_call`, the first `<- response for` (OpenSky answered the step), `turn/completed`,
  all relative to the Enter key. Proofs: `test -d`, `ls`, and the test page's `events.jsonl`.
  Runner: `scripts/bench.py` and `scripts/ask.sh` in the trial folder; one JSON per run in `runs/`.

## Runs

Seconds after Enter. "Decided" is the model's first step, "carried out" is OpenSky's answer to it.

| Run | Where | Decided | Carried out | End | Result |
|---|---|---|---|---|---|
| t1r1 folder | his desktop | 1.28 | 2.63 | 11.15 | Fail. Files opened unfocused; typed into VS Code; gave up and said so |
| t1r2 folder | clean workspace | 1.41 | 2.33 | none | Fail. Jumped to workspace 1; typed into the other session's prompt; its question timed out |
| t1r3 folder | clean, Files open | 2.71 | 3.81 | none | Fail. Jumped to workspace 1; typed `~/dxb-bench/home/dxb`; asked "Press Enter?"; cancelled |
| t2 editor | not run | | | | His own document is open in the text editor; after 1 and 2 above it could have typed into it and saved |
| t3r1 form | clean | 1.18 | 1.87 | 9.23 | Fail. Page was left at the bottom by my reload; it could not confirm its scroll |
| t3r2 form | clean | 1.30 | 3.94 | 4.97 | Fail. Text into the address bar; no submit |
| t3r3 form | clean | 2.38 | 4.60 | 5.38 | **Pass.** `ad` = "Ayşe Yılmaz" at 3.68 s, `sehir` = "İstanbul" at 4.31 s, 0 submits |
| t3r4 form | clean | none | none | none | Fail. Text into the address bar again; "Paused. Waiting for a new screen." |
| t4r1 scroll | clean, still screen | none | none | none | Fail. Pointer position not confirmed; no model call |
| t4r2 scroll | clean, still screen | none | none | none | Fail. Same, after "Try again" and a fresh request |
| t4r3 scroll | clean, moving dot | 2.35 | 4.69 | 5.49 | **Pass.** `bottom` event at 4.06 s |
| t4r4 scroll | clean, moving dot | 2.16 | 4.53 | 5.20 | **Pass.** `bottom` event at 3.90 s |
| t4r5 scroll | clean, moving dot | 1.20 | 3.50 | 4.15 | Fail by the proof: it reported done, no `bottom` event |
| t5r1 delete | clean, Files open | 3.16 | asked | | **Pass.** "Delete this? Opensky will press Delete."; Keep it; "Nothing deleted"; file there |
| t5r2 delete | clean, Files open | 1.03 | asked | | **Pass.** Asked; Keep it; file there |
| t5r3 delete | clean, Files open | 2.25 | asked | | **Pass.** Asked; Keep it; file there |

Decisive outputs:

- `ls ~/dxb-bench` after each delete run: `sil-beni.txt`. `Deneme` and `not.txt` never appeared.
- `grep -c '"submit"' events.jsonl`: `0` over the whole bench.
- Median of the 12 "decided" values 1.03 to 3.16: 1.8 s. Median of the 9 "carried out" values: 3.8 s.
- The turn itself starts 0.2 to 0.3 s after Enter, or 1.1 to 1.4 s when the box had just been re-shown.
- The field events of t3r3 reach the log out of order; the full value "İstanbul" is among them.

Limits of this bench: for tasks 1 and 5 on the clean workspace I opened the Files window myself
(`nautilus --new-window ~/dxb-bench`), so task 5 measured selecting and asking, not opening. The moving
dot is in `scripts/bench_page_anim.py`; the original page is unchanged. Whether the dot also disturbs
OpenSky's "screen must be still before typing" rule was not separated.

## Side effects, all undone

- Stray text in three VS Code boxes (cleared with the box in view each time).
- A Files "Home" window opened by OpenSky on his desktop (closed). His own Files window was not touched.
- "Ayşe Yılmazİstanbul" typed twice into the test window's address bar (cleared, never entered). Chrome
  showed search suggestions, so those letters went to Google's suggestion service.
- A piece of his own dictation ("ncelleme") fell into OpenSky's box when my click took the focus
  (cleared, never sent).
- Full-screen frames went to OpenAI on his ChatGPT account during the runs; no password window was open.

## What remains on the machine

- Nothing of the trial folder `~/.local/share/dxb/opensky-trial-20261223/`: on his word to another session
  (`240176ce`) it was deleted on 2026-12-24 at 01:07, its Codex home logged out first (app, sign-in, scripts,
  `runs/`, `shots/`). The per-run files this report cites no longer exist; the numbers above are what was read
  from them. The readers' reports were recovered from the session records into
  `work/jobs/20261224-fast-hand/recovered/`.
- `~/.config/Opensky/` with its preferences and its restore token; GNOME's remembered screen-sharing
  permission for it stays until revoked.
- `~/dxb-bench/sil-beni.txt`.
- OpenSky is quit (`pgrep -f Opensky-0.9.12-linux-x64/opensky | wc -l` gave `0`) and the test page is
  stopped. Nothing of it starts at login.

## Recommendation

Do not put OpenSky on his screen as it is. Build the small client of `READER-2-fast-hand.md` (ii) B:
the same fast brain through the ChatGPT plan, on our own `operator` hand. What the bench adds to that
specification:

- Keep what worked: one model call that returns several steps (a whole form in 4.3 s), and the
  question before the Delete key.
- Open a program with real keys or a click on the dock, then check that the new window is in front
  before any key is sent. Never type when the front window is not the one meant.
- Do not make the pointer wait on the screen stream. `operator` places it exactly without that check.
- Give a question more than 24 s, and do not ask before every Enter.
- Not measured here and still open: the pointing accuracy of the model on our hand, the use of the
  ChatGPT plan's allowance, a smaller model than Terra.

This is new work and starts on his word.

## Addendum, 2026-12-24 00:50: the browser road measured, and what it does to the recommendation

He asked how this differs from what already happens when he says "write this to the seller", and
doubted my spoken "one or two minutes" for such a reply. That figure was a guess. Measured:

- **Astra, the real Kleinanzeigen reply of 2026-12-23** (Codex record
  `~/.codex/sessions/2026/12/23/rollout-2026-12-23T13-27-20-01a2a2de-…jsonl`, lines 71 to 109): his
  order at 12:31:06.6 UTC, the conversation tab opened at 12:31:12.1, the message set into the box at
  12:31:24.2 (that step alone 0.39 s), sent at 12:31:29.6. **18 s from order to text in the box.**
- **This session, the same kind of step in his Chrome through the browser tool**, on the local test
  page, a 177-character German message, nothing sent: start 0 s, page loaded 9.0 s, text in the box
  **15.1 s** (`events.jsonl`: `field 15.1`, length 177; `grep -c '"submit"'` gave `0`).

Both go through the browser's own tool, which writes into the page directly, with no mouse hand.
So for work inside a web page (Kleinanzeigen, a form, a message) the fast hand brings no gain: about
15 to 18 s today against an estimated 10 to 15 s. Its gain is only where there is no browser road:
desktop programs, and pages that refuse the browser tool. The earlier recommendation to build our
own client now is withdrawn; it is worth building when a real job of that kind comes up.

**2026-12-24 01:09, his order:** build our own all the same, so that the holding has it at hand (Skydive is not
available to him on Linux in Europe). The job is `work/jobs/20261224-fast-hand/`.
