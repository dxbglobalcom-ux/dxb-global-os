# The speaking bench — contract

Which engine becomes the voice of the holding's spoken conversation, measured on the card it will run on
(RTX 5060 Ti, 16 GB). Owner of the plan: `../../PLAN.md`, step 1. The hearing half is another piece.

## What a caller gets

`python bench.py ENGINE CASE...` measures one running engine through its own local streaming server and merges
the numbers into `results/ENGINE.json`. `RESULTS.md` is written from those files after each engine.

## Cases

| Case | How | Reported |
|---|---|---|
| cold | unit start to the first answer, once | ready, first sound |
| clause | 30 short first clauses, 0.2 s apart, after 5 unmeasured ones | first sound: median, P90, worst |
| sentence | 30 full sentences, the same way | the same, and speed and starvation |
| rested | 30 short clauses, each after 4 s of quiet, as in a real talk (the card clocks down) | the same |
| memory | resident after warm-up and at the end, per process, with the highest value seen | card and RAM |
| interrupt | 300 long answers hung up at a random 100–1500 ms and watched, 100 more followed at once by the next sentence | runaways, time to free, next first sound, babble, memory |
| interrupt_few | the same with 30 and 10, only for an engine that finishes its work after a hang-up | the same |
| audio | the 40 sentences, three takes of each, saved | files for the proxy and the ear |

Terms:

- **First sound**: request leaves the caller → arrival of the first chunk holding a 10 ms window at or above −45 dBFS.
- **Heard**: first sound plus the silence a player that began at the first sample still has to play.
- **Starved**: a chunk arrived after a player that began at the first sample had run dry.
- **Runaway**: the engine's processes still work 500 ms after the caller hung up. Read from outside, as processor time
  of the engine's own systemd unit; every tenth drop also reads the card's load 1.2 s later.
- **Babble**: audio longer than 2 s + 0.15 s per character.
- **English terms**: `proxy.py`; Whisper large-v3 writes down each mixed sentence and the listed terms that come back
  as that English word are counted. A machine's understanding, not a judgement of the sound.

## Pass lines (the plan's proposal)

First sound ≤ 200 ms median, one warm stream · resident card memory ≤ 8 GB · 0 runaways in 300 · English terms ≥ 90 %.

## The harness proves itself

`selfcheck.py` against fakes whose truth is known: a voice that speaks at 250 ms behind 80 ms of silence is reported
within ±15 ms; an engine that runs on after the hang-up is flagged and one that stops is not. `--sabotage ear` and
`--sabotage watch` break the harness on purpose and must turn it red. Output: `results/selfcheck.txt`.

## Limits

One engine on the card at a time. Audio, weights, environments and logs stay in
`~/.local/share/dxb/voice-bench-20261224/`. Nothing plays aloud.
