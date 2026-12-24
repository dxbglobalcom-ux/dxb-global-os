# What DIRECT.md was measured with

Probes, not tests. They expect to lie in `/tmp/fhd-work` (paths in them say so) and run behind the wall of `../walled.sh`, on a desktop whose
`hidden.sh` starts the shell without `--no-x11` (our own windows need Xwayland). `prototype.diff` is the guard of DIRECT.md §2 and the told line of
§3 as tried, on a copy of the tool of commit `fc0ff899f`; `FH_TOOL=<that copy>` makes a probe use it. It is a sketch: 29 of the 524 standing tests fail
on it (sorted out in DIRECT.md §2.4), and it is not to be copied as it is.

| File | Shows |
|---|---|
| `living.py`, `forms.py`, `hazards.py` | the lines on a screen that lives; those that must be refused |
| `chat-run.py`, `first.py` | the message sent from a chat box; what the real brain writes first, told and not told which window is in front |
| `windows-of-ours.py`, `question.py`, `keys.py` | our box, sign and question; stop and start by a GNOME key |
| `real-brain.py` | the 2048 page and a form with the real brain |
| `voice-bench.py`, `voice-language.py` | the speech engines; languages, silence |
