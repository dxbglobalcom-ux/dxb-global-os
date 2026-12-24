# The ear, on the real engine

| File | Shows |
|---|---|
| `own-sound.sh <command>` | runs a command where neither the machine's sound devices nor his own PipeWire can be reached: a private PipeWire and WirePlumber (`own-sound.conf`, `wireplumber/`) with one made-up sink, whose monitor is the only microphone; all ends with the command |
| `ear-check.py card\|processor <recordings> [name ...]` | point 11 of DIRECT.md 7.3: recordings played into `Hearing`, `pw-record` and `ear.py`; the words, the seconds from letting go to the text, the levels, silence. Refuses to run outside `own-sound.sh` |

The recordings are those of `../voice-bench.py`: `/tmp/fhd-work/voice/*.wav`, their sentences in `set.json` beside them.
