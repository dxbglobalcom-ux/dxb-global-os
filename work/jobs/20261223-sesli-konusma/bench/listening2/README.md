# The second listening round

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
| the caller | `callers.sh` |
| the agent's takes | `say.py CANDIDATE... [--only SCRIPT...]` |
| what a recogniser hears in them, and their faults | `hear.py CANDIDATE...`, through `bin/asr.sh` of the bench |
| the clips and `round2/key.json` | `assemble.py [CANDIDATE...]` |
| every clip checked | `check.py` |
| the machine ear | `ear.py known`, then `pairs` and `faults` |
| the rulers' own tests | `pytest test_listening2.py` |

`round2/clips/SCRIPT/NAME.wav` is in full band; `SCRIPT-line/NAME.wav` has the agent on the line of the Live 3 recording
(a small speaker's band and the call's codec). All at -20 LUFS. `live3-call.sh VOICE` records a Live 3 call with a man's
voice once the bench agent takes public sessions again.

**Second line, later.** The services wait. `services.py` speaks the same lines through ElevenLabs and Rime. Files made by
hand go to `round2/turns/NAME/tr/a1.mp3` ... with an `about.json` (`engine`, `version`, `settings`, `licence`, `ran`,
`references` by language), then `arrived.sh NAME`.
