# The listening rounds, from the second on

**Which round.** `LISTENING_ROUND=NAME` in front of a command. Without it the second round is meant. `round2` and `round3`
are over: everything in them can be read, `check.py` prints its report on them, and nothing writes there any more. Any new
name is a round of its own, opened on its first use (`python paths.py` opens it and prints its folder); a folder this harness
did not open is refused. What a rerun replaces (clips, `key.json`, `references.json`, the results) goes to `before/` beside it.

**What is spoken now.** English and Turkish: `CURRENT` in `exchanges.py`. German and Arabic are controls, spoken only when
`--only` names them. The callers are the recordings of 2026-12-24, pinned in `callers.sha256`; no command makes or changes one.

**What is compared.** One answer at a time: `clips/SCRIPT.LINE/NAME.wav` is the caller's recorded words and the answer behind
them. Caller and start of the answer are the same for every candidate, the answer takes the time it takes. `assemble.py --whole`
makes whole talks for listening, where the caller's later words move with his answers; these are not compared.
Clips of the third round whose name has no `.LINE` were made before this and carry a bed of his room's noise between his
lines; clips made now carry nothing there.

**The machine ear's gate is closed.** It failed his verdict twice (`results/round3/`). `pairs`, `rank` and `against` refuse
until a verdict of the round itself passes with file 5, the Turkish minute he refused, among its controls (`ear.py`).

## The bench of the second round

Every candidate speaks the same exchanges, as the agent and as a man; the caller's audio is the same for all.
Texts: `exchanges.json`. Audio, engines, logs: `~/.local/share/dxb/voice-bench-20261224/round2/` (below: `round2/`).

**Agent lines.** In `exchanges.json`, each turn with `"who": "agent"` is one entry: `text` is exactly what is spoken,
`sound` names the small sound meant in it. `{laugh}` and `{breath}` stand for a short laugh and a breath; every engine
writes them its own way (`candidates.py`), or as letters in its `-written` variant. `swap` is the Live 3 recording with
the agent's own words: English only.

**The bank.** `pieces` is the same line cut so that its small sounds are takes of their own. `en-bank`, `de-bank`,
`tr-bank` and `ar-bank` are the exchanges put together from such pieces (`exchanges.py`), as our own line will do it.

**Run it**, one engine on the card at a time:

| Step | Command |
|---|---|
| the human voices to clone, two per language | `references.py` |
| are the callers the recordings that were heard? | `callers.sh` |
| the agent's takes | `say.py CANDIDATE... [--only SCRIPT...]` |
| what a recogniser hears in them, and their faults | `hear.py CANDIDATE...`, through `bin/asr.sh` of the bench |
| the clips and `key.json` | `assemble.py [CANDIDATE...] [--whole]` |
| every clip checked | `check.py` |
| the machine ear | `ear.py heard`; `faults` and `staged` name places to listen to, they are no score |
| the rulers' own tests | `pytest test_listening2.py` |

`round2/clips/SCRIPT/NAME.wav` is in full band; `SCRIPT-line/NAME.wav` has the agent on the line of the Live 3 recording
(a small speaker's band and the call's codec). All at -20 LUFS. `live3-call.sh VOICE` records a Live 3 call with a man's
voice once the bench agent takes public sessions again.

**Second line, later.** The services wait. `services.py` speaks the same lines through ElevenLabs and Rime. Files made by
hand go to `turns/NAME/tr/a1.mp3` ... of a round opened with `paths.py`, with an `about.json` (`engine`, `version`, `settings`, `licence`, `ran`,
`references` by language), then `arrived.sh NAME`.
