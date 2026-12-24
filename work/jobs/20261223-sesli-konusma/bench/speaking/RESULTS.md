# The speaking bench — results, 2026-12-24

Measured on this machine's RTX 5060 Ti (16,311 MiB, driver 595.112.07), one engine on the card at a time, one caller,
through each engine's own local HTTP server. Contract and terms: `CONTRACT.md`. Numbers: `results/*.json`.
Nobody has listened to a voice yet: how they sound is **⚠ UNVERIFIED — requires human-eye confirmation** (his ear).

## The answer

- **Main voice: VoxCPM2 on nanovllm-voxcpm.** First sound in 43–45 ms where the plan allows 150–200, 5.4 times faster
  than speech, 7.0 GB, and it stops 17 ms after a hang-up. All its weights measure alike, so his ear chooses.
  - Trendyol and Kızagan are one man's voice each. Given a woman's reference clip both still spoke as the man (median
    pitch 118 and 114 Hz, against 113 and 111 with their own clips).
  - The base weights follow the reference: the woman's clip gave a woman (217 Hz).
  - One base with a switchable Turkish adapter works, chosen per request: 57 ms with it, 43–48 without. With and without
    it, one sentence each in English, German, Arabic and Turkish came back from the recogniser word for word
    (`languages.py`, `results/languages.json`).
- **Fallback and instant lane: EMA Lightning**, on the processor alone: 48 ms, 21 times faster than speech, no card memory.
- **The 1.3 s ceiling is not endangered by the voice.** It takes about 0.1 s less than its budget. Hearing, the turn
  decision and the thinking model were not measured here, so the whole is still open.
- **English terms miss the 90 % line, narrowly, for every VoxCPM2 voice but the adapter** (82–89 %; adapter 93 %).
  Two thirds of what is lost is four words: Claude, response, backend, uptime.

### Settings it must be served with

`close-on-hang-up.patch` applied · prefix cache off · 10 diffusion steps · CFG 2.0 · a fixed reference clip of about 8 s ·
2 sequences, model length 1024, 8 KV blocks (this is what holds it at 7.0 GB). All are in `engines.py`, `voxcpm()`.

### What must still be true for it to carry the conversation

1. His ear accepts a voice.
2. It keeps these times with the hearing model resident and working on the same card. Not measured.
3. The conversation core closes the engine's stream itself when it hangs up (the defect below).
4. The English words that fail are respelled before they reach the voice, or accepted as they are.
5. More than one caller at a time was not measured.

## Against the pass lines

| | trendyol | kizagan | base-woman | adapter | ema | voicestudio | voicebox-chatterbox | voicebox-omnivoice | yazgi |
|---|---|---|---|---|---|---|---|---|---|
| First sound, clause (ms): median / P90 / worst | 43 / 44 / 44 | 43 / 43 / 44 | 43 / 44 / 45 | 57 / 58 / 68 | 48 / 66 / 70 | 1533 / 1803 / 1838 | 1409 / 1892 / 2503 | 944 / 1014 / 1018 | 478 / 500 / 540 |
| the same after 4 s of quiet | 43 / 43 / 44 | 43 / 43 / 43 | 44 / 53 / 60 | 59 / 61 / 62 | 53 / 70 / 132 | 1542 / 1733 / 1780 | 1562 / 2098 / 2579 | 940 / 1007 / 1011 | 493 / 506 / 513 |
| the same, full sentence | 44 / 45 / 46 | 44 / 45 / 45 | 45 / 45 / 103 | 58 / 60 / 66 | 49 / 52 / 53 | 2427 / 2837 / 2994 | 2001 / 2301 / 2673 | 1092 / 1200 / 1218 | 482 / 502 / 506 |
| Heard, clause (ms): median / P90 / worst | 88 / 123 / 153 | 73 / 113 / 133 | 74 / 103 / 134 | 97 / 151 / 176 | 62 / 86 / 106 | 1635 / 1870 / 2023 | 1430 / 1912 / 2533 | 1091 / 1168 / 1287 | 585 / 613 / 640 |
| Cold: ready (s) / very first sound (ms) | 10.9 / 169 | 11.4 / 172 | 14.7 / 181 | 13.7 / 209 | 15.3 / 55 | 2.5 / 15656 | 2.8 / 11741 | 2.8 / 4069 | 2.3 / 503 |
| Speed (× real time): median / slowest | 5.43 / 5.37 | 5.42 / 5.38 | 5.37 / 5.32 | 4.06 / 4.0 | 21.09 / 18.6 | 1.65 / 1.55 | 2.01 / 1.68 | 3.81 / 2.82 | 2.58 / 2.4 |
| Starved runs (of 60) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 41 |
| Card memory, warm (MiB) | 7000 | 7000 | 7000 | 7274 | 0 | 6360 | 3624 | 2142 | 0 |
| RAM, warm (MiB) | 3621 | 3616 | 3482 | 4050 | 920 | 4484 | 3023 | 2079 | 1139 |
| Growth over the hang-ups, card / RAM (MiB) | +0 / +2 | +2 / +1 | +2 / +1 | +0 / +1 | +0 / +23 | -72 / -301 | not measured | +16 / +13 | +0 / +244 |
| Runaways | 0 of 300 | 0 of 300 | 0 of 300 | 0 of 300 | 0 of 300 | 24 of 30 | not measured | 30 of 30 | 300 of 300 |
| Free after a hang-up (ms): median / P90 / worst | 17 / 28 / 31 | 17 / 28 / 32 | 17 / 28 / 32 | 22 / 37 / 40 | 70 / 150 / 194 | 232 / 600 / 600 | not measured | – / – / – | – / – / – |
| Next first sound after a hang-up (ms) | 60 / 69 / 72 | 57 / 68 / 74 | 60 / 70 / 74 | 73 / 89 / 99 | 125 / 188 / 227 | 14674 / 15599 / 15599 | not measured | 2549 / 3327 / 3327 | 1624 / 2397 / 3836 |
| Babbled answers | 0 of 100 | 0 of 100 | 0 of 100 | 0 of 100 | 0 of 100 | 0 of 10 | not measured | 0 of 10 | 0 of 100 |
| English terms understood (proxy) | 92/108 = 85.2 % | 89/108 = 82.4 % | 96/108 = 88.9 % | 100/108 = 92.6 % | 81/108 = 75.0 % | 85/108 = 78.7 % | 93/108 = 86.1 % | 96/108 = 88.9 % | 94/108 = 87.0 % |
| Turkish words misunderstood (proxy) | 0/552 | 2/552 | 4/552 | 0/552 | 1/552 | 1/552 | 35/552 | 27/552 | 0/552 |

Runs: every first-sound row is 30 requests; speed is 30 sentences; hang-ups are 300 watched and 100 followed (Voice Studio
and Voicebox 30 and 10); the proxy is 40 sentences, three takes each. "Free after a hang-up" counts only the hang-ups that
were free within 0.7 s. Card memory is what the engine holds between answers. VoxCPM2's engine never gives any back, so for
it that is also the peak: it moved by 20 MiB at most. For the two studios a peak inside an answer was not caught.

| Pass line | Trendyol | Kızagan | Base, woman | Adapter | EMA | Voice Studio | Voicebox |
|---|---|---|---|---|---|---|---|
| First sound ≤ 200 ms | pass | pass | pass | pass | pass | **fail** | **fail** |
| Card ≤ 8 GB | pass | pass | pass | pass | pass (0) | pass | pass |
| No runaway in 300 | pass, patched | pass, patched | pass, patched | pass, patched | pass | **fail** (30 tried) | **fail** (30 tried) |
| English ≥ 90 % | **fail**, 85 | **fail**, 82 | **fail**, 89 | pass, 93 | **fail**, 75 | **fail**, 79 | **fail**, 86 and 89 |

### Variants

| | trendyol | trendyol-16 | kizagan-16 | trendyol-woman | kizagan-woman | trendyol-long | trendyol-long-cache | kizagan-long-cache | trendyol-stock-server |
|---|---|---|---|---|---|---|---|---|---|
| First sound, clause (ms): median / P90 / worst | 43 / 44 / 44 | 53 / 54 / 54 | 53 / 53 / 53 | 44 / 45 / 45 | 49 / 57 / 61 | 100 / 101 / 102 | 59 / 60 / 60 | 57 / 58 / 59 | not measured |
| the same after 4 s of quiet | 43 / 43 / 44 | 53 / 54 / 54 | 53 / 53 / 54 | not measured | not measured | not measured | not measured | not measured | not measured |
| the same, full sentence | 44 / 45 / 46 | 55 / 56 / 56 | 54 / 55 / 55 | not measured | not measured | not measured | not measured | not measured | not measured |
| Heard, clause (ms): median / P90 / worst | 88 / 123 / 153 | 89 / 143 / 153 | 83 / 133 / 143 | 93 / 135 / 144 | 87 / 130 / 136 | 149 / 190 / 192 | 99 / 140 / 149 | 107 / 137 / 147 | not measured |
| Cold: ready (s) / very first sound (ms) | 10.9 / 169 | 12.2 / 184 | 11.9 / 183 | 11.7 / 172 | 19.7 / 249 | 14.0 / 209 | 14.5 / 216 | 13.5 / 212 | not measured |
| Speed (× real time): median / slowest | 5.43 / 5.37 | 4.03 / 4.01 | 4.03 / 4.0 | not measured | not measured | not measured | not measured | not measured | not measured |
| Starved runs (of 60) | 0 | 0 | 0 | not measured | not measured | not measured | not measured | not measured | not measured |
| Card memory, warm (MiB) | 7000 | 7020 | 7020 | not measured | not measured | 7000 | 7000 | 7000 | not measured |
| RAM, warm (MiB) | 3621 | 3686 | 3658 | not measured | not measured | 3583 | 3500 | 3604 | not measured |
| Growth over the hang-ups, card / RAM (MiB) | +0 / +2 | not measured | not measured | not measured | not measured | +0 / -4 | +0 / -1 | +0 / -5 | +20 / +3 |
| Runaways | 0 of 300 | not measured | not measured | not measured | not measured | 0 of 300 | 0 of 300 | 0 of 300 | 4 of 300 |
| Free after a hang-up (ms): median / P90 / worst | 17 / 28 / 31 | not measured | not measured | not measured | not measured | 16 / 28 / 50 | 17 / 28 / 32 | 17 / 28 / 32 | 15 / 26 / 31 |
| Next first sound after a hang-up (ms) | 60 / 69 / 72 | not measured | not measured | not measured | not measured | 114 / 127 / 143 | 73 / 83 / 88 | 66 / 81 / 86 | 56 / 69 / 98 |
| Babbled answers | 0 of 100 | not measured | not measured | not measured | not measured | 0 of 100 | 0 of 100 | 0 of 100 | 0 of 100 |
| English terms understood (proxy) | 92/108 = 85.2 % | 94/108 = 87.0 % | 91/108 = 84.3 % | 95/108 = 88.0 % | 94/108 = 87.0 % | not measured | not measured | not measured | not measured |
| Turkish words misunderstood (proxy) | 0/552 | 1/552 | 0/552 | 0/552 | 2/552 | not measured | not measured | not measured | not measured |

- **16 steps instead of 10** (both Turkish cards recommend 16): 10 ms later, 4.0 instead of 5.4 times real time, no gain the
  proxy can see. Whether the ear hears one is open.
- **`-woman`**: the Turkish weights with the woman's clip as reference.
- **`-long`**: a 62 s reference, the only kind long enough for the prefix cache (blocks of 256 steps) to be used at all.

## The defects

1. **Runaways after a hang-up: 4 of 300 with nanovllm's own HTTP server, prefix cache off.** When the caller goes, its
   `stream_pcm` leaves the loop without closing the engine's stream; the stream then lives until Python's garbage
   collector finds it, and the engine speaks on to nobody. Seen twice under instrumentation (`results/hang-up-hunt.txt`): the
   suspended generator was still alive, and the engine fell quiet with a forced collection. `close-on-hang-up.patch` closes
   it at once: 0 runaways in all seven patched runs of 300. A core that calls the engine directly must do the same (`await stream.aclose()`).
2. **nanovllm issue 91 (prefix cache: babble without end) did not appear here.** 400 hang-ups each on Trendyol and
   Kızagan with the cache on and used: 0 runaways, 0 of 100 answers babbled. The issue saw it with four callers at once;
   that was not tried. The cache saves 41 ms on a 62 s reference and nothing on an 8 s one, so it stays off.
3. **Voice Studio and Voicebox do not stream within a sentence.** Voice Studio's native stream exists only in its Apple
   engine; elsewhere it finishes a sentence, then sends it. Voicebox's `/generate/stream` finishes the whole answer first.
   - Voice Studio stops an interrupted sentence by killing the model's process; the next sentence then waits for the
     reload: 14.7 s in the median.
   - Voicebox does not stop: 30 of 30 went on to the end of the answer (OmniVoice engine). With its Chatterbox engine the
     test could not be finished: hung-up answers pile up, the server's memory climbed from 3.2 GB to the bench's 13 GB
     ceiling and the kernel ended it; a second try was stopped at 8.6 GB and rising. Three answers failed with a
     TypeError because the hung-up one was still being made on the same model.
4. **yazgı-tts-1** runs on after every hang-up (300 of 300, over 0.5 s) and its first chunk is too short: playback starved
   in 41 of 60 runs, by up to 0.21 s.
5. The adapter's first use on a machine compiles its kernels: 0.98 s for the very first sentence and one more of 0.80 s.
   Later starts found them compiled (0.21 s). Warm it up after an installation.

## English inside Turkish (a proxy, not a judgement of the sound)

Whisper large-v3 wrote down the 20 mixed sentences, three takes each: 36 terms, 108 chances. Two rounds on the same voice
differed by up to 15 points (adapter 78 % on 36, then 93 % on 108), so differences between the VoxCPM2 voices are noise.

- "Claude" came back as "Cloud" from nearly every voice: probably the recogniser. "response" came back as "respons",
  which is close to right. "backend" ("Baken") and "uptime" ("Optima") are really misread.
- Writing nine words the Turkish way first (`respellings.json`, a first guess): Trendyol 85 → 88 %, Kızagan 82 → 85 %,
  yazgı 87 → 89 %, EMA unchanged. It repaired "uptime"; "backend" needs a better spelling.
- Plain Turkish was understood almost without error: at most 4 wrong words in 552, with times, dates and euros written in
  digits. Only Voicebox's two engines failed there, 35 and 27 of 552, nearly all in the sentences with digits.

## A second ear before his (the lead's addition; `astra_ear.py`, `results/astra-ear-*.json`)

GPT-6.3 Astra, effort low, heard 96 clips, each alone in a fresh session, told neither the voice nor the text: seven
voices on twelve sentences, and the two respelled Turkish voices on six. A machine's ear, one session per clip.

- **It hears.** 82 of 96 sessions heard their clip (14 answered that they could not). Their transcripts match the text
  the engine was given at 0.985–1.0 without having seen it. In the trial before the run, the one clip known to be bad
  (Chatterbox, the date sentence) came back garbled and scored 5 and 6 against 9 and 8.
- **It does not rank the voices.** Naturalness 8.0–8.3 of 10 and Turkish 8.9–9.1 for all seven: inside the noise. The
  listening set is not narrowed by it; his ear chooses.
- **English words, by voice** (said the English way / read the Turkish way / wrong): base with the woman's clip
  12 / 2 / 0 · Kızagan 11 / 2 / 3 · Trendyol 8 / 2 / 0 · adapter 9 / 3 / 0 · EMA 8 / 8 / 0.
  - "Claude" was said right ("Klod") by every voice heard: the proxy's loss there is the recogniser's.
  - "backend" was misread by every voice heard ("baken", "bakent"); respelled "bekend" it was heard right (one clip).
  - "uptime" was read by its letters; respelled "aptaym" it was heard right (one clip).
- **A price is misread by every VoxCPM2 voice**: "1.250 euro" (P04, take 1, given to the engines in digits) came back
  garbled from all six ("bin i bin", "birmik", "bin iki iki", "birin pin", "bir bin", "binimin iki yüz elli"); only EMA
  said "bin iki yüz elli". "312" and "15 Mart 2027" came back right from all seven. One session per clip. The first
  writing of this line ("clean from the others") was the lead's error, found by the audit.
- **16 steps instead of 10**: no gain this ear hears (8.0 and 8.1 against 8.2 and 8.2).

## After the audit (`../../SOL.md`; GPT-6.2 Sol, blind, one pass over 3c6729d4b)

Both tables stand: 288 cells recomputed from the JSON files, 0 differ; the self-check's sabotages stand. What does not
stand as written, and is to be fixed and measured again by the piece's master before any of it carries a decision:

- **First sound and "heard"** credit the chunk in which the first loud 10 ms window begins, and reads within 2 ms are
  merged: at a chunk border the figure can be early. The 43–45 ms are the harness's figure until measured again.
- **"0 runaways" and "free after 17 ms"** are read from the processor time of the engine's unit; work that goes on on the
  card alone would not be seen. The counts stand as counts of that watch.
- **A hang-up** is stamped before the socket is closed, and an answer that ended first is drawn again (EMA: 1,250
  times), so EMA's hang-ups are early ones only.
- **Card memory** is a reading at two moments, not a peak inside a request.
- **The English-terms proxy** joins words and matches a prefix ("commitment" passes for "commit"): whether the adapter
  really passes 90 % is open.
- **"The answer"** speaks for every VoxCPM2 setting from the base weights' warm figures and names a 150–200 ms share
  that is reader C's estimate, not the plan's. The engine choice and the 1.3 s question stay open until the fixes and
  the trial with the hearing model on the same card.
- **The second ear** cannot rule out by its command check that a session read the text elsewhere (the check also
  missed one log form); "heard" is the session's own statement. A silent clip and a clip that does not match its text
  are to be added as controls.

## Stability (120 files per voice; `stability.py`)

No clipping, no babble and no hole over 0.8 s in any VoxCPM2 or EMA file. At VoxCPM2's chunk joints the wave jumps no more
than in mid-chunk (1.05 against 1.08 over 2,226 joints): no clicks. Pitch from file to file, 5th to 95th percentile:
Trendyol 103–129 Hz, Kızagan 101–131, base with the woman's clip 177–259 (the least steady), EMA 219–265.
Holes were found in yazgı and Chatterbox; the files are named in their JSON under `stability.faults`.

## The candidates

| | Exact version | Licence | Weight files (size, SHA-256) |
|---|---|---|---|
| Trendyol | `Trendyol/Trendyol-TTS` 66a80184 | MIT (card) | `model.safetensors` 4,580,080,752 `70073e6d…c87f9a`; adapter 144,749,240 `d3cf875a…d7afa9` |
| Kızagan | `AlicanKiraz0/Kizagan-TTS-v1.0` a22aac87 | Apache-2.0 | `model.safetensors` 4,580,080,752 `780bea8f…6b4ba5` |
| Base | `openbmb/VoxCPM2` 7936080b | Apache-2.0 | `model.safetensors` 4,580,080,592 `f7f964cf…06891d` |
| (all three) | | | `audiovae.pth` 376,951,122 `94b5d51e…274bf1` |
| Serving engine | nanovllm-voxcpm b839543 + two patches; torch 2.8.0+cu128, flash-attn 2.8.3.post2, triton 3.4.0, transformers 4.57.6 | MIT | |
| EMA Lightning | 1.3.0, d4ea0b5; `canberkkkkkk/ema-lightning` 1ff38739 | Apache-2.0 | `ema.pt` 22,285,878 `95aec03d…c7dfe6`; `decoder.pt` 12,103,269 `9595819b…c7ad67` |
| Voice Studio | 0.5.8, 4ca7dc6, its VoxCPM2 engine (voxcpm 2.0.3, torch 2.11.0) on the Trendyol weights | AGPL-3.0 | as Trendyol |
| Voicebox | 3448b18e, 2026-12-16; Chatterbox Multilingual v2 and OmniVoice 3fc979d1 | MIT; MIT; CC-BY-NC | Chatterbox was on the disk; OmniVoice 3.27 GB |
| yazgı-tts-1 | 0.1.0, `erkamk/yazgi-tts-1` 744c2a51 | Apache-2.0 | `model.pt` `ba8acbd3…fd3041`; `codec.pt` `34bb58a6…87c70b` |

Full hashes: `~/.local/share/dxb/voice-bench-20261224/logs/sha256.txt`. How each is served: `python bench.py ENGINE start`
runs the command in `engines.py`; `run-unit.sh` makes it a unit of its own.

- **References**: `voices.py` encodes them. Every clip was made by the engines; no person was recorded.
- **Voice Studio's own OmniVoice engine was not used**: the app asks its user to accept a non-commercial licence first. It
  would add a second Turkish voice there; the same model was measured through Voicebox.
- **Added**: yazgı, because it has eight voices, its own streaming server and needs no card. **Left out**: higgs-tts-3 (9.3 GB
  of files, over the 8 GB line before it runs) and FireRedTTS3 (20.8 GB).
- The harness gained one change after the first hang-up runs (reads within 2 ms are one chunk). It touches the chunk count
  and the starvation figure, which were measured again; the self-checks were run again after it (`results/selfcheck.txt`).

## On the disk

About 49 GB, all in `~/.local/share/dxb/voice-bench-20261224/` but for OmniVoice (3.3 GB, model hub cache): weights 15,
environments 21, Voice Studio's data and engine 7.9, audio 0.7. Listening set: `listening/`, key: `listening-key.json`.
