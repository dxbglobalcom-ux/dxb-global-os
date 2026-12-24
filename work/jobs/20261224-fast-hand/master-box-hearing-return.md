# The return of the master of the box's ear (Opus 5.6, high, a `helper-writer` under lead session 78d3fee5; saved word for word at its arrival, 2026-12-24 about 23:55)

**1. Not built exactly as §5 says: nothing is missing.** The ear works on the card and on the processor. Three places need your eye:
- **60 s of holding.** Built as written: the microphone shuts and the recording is thrown away. The box then says "Bir şey duymadım.", which is untrue after a minute of speech. I would change §5 to: "after 60 s the microphone is shut and what was said until then is heard."
- **`on_level`** comes 7.5 to 7.8 times a second, not 10: `pw-record` hands over a piece every 128 ms.
- **My own addition:** the key held 1 s or longer without any sound arriving counts as "cannot". A shorter tap counts as "nothing".

**2. ZB10 and the ear's side of ZB9.** `python3 -B -m unittest discover -s tools/fast-hand/tests -p test_direct_hearing.py` gives `Ran 30 tests in 1.025s  OK`. The code was written before the tests. To show they can fail, I broke the code in 23 places one at a time: 21 turned a test red, and two new tests now catch the other two.

| Case | Test (`test_…`), all OK |
|---|---|
| 3.9 GB free; 4 GB free | `3_9_gb_free`; `4_gb_free_is_the_card` |
| card fails at the first sentence; later | `the_card_fails_at_the_first_sentence`; `the_card_fails_later` |
| both fail; no speech | `both_fail`; `no_speech` |
| neither language; English | `a_language_that_is_neither`; `english_stays_english` |
| 15 minutes without use | `15_minutes_without_use`, `it_does_not_end_while_he_speaks` |
| words; nothing | `words`; `nothing`, `a_tap_on_the_key_is_nothing` |
| box loses the keyboard; box goes or Enter | `the_box_loses_the_keyboard…`; `the_box_goes_while_words…` |
| two recordings | `two_recordings_the_first_ones_words_last` and three more |
| 60 s | `the_key_held_for_60_s`, `words_that_come_after_the_60_s` |
| made while the engine loads | `a_recording_made_while_the_engine_loads`, `only_the_newest_of_those…` |
| cannot listen | no, silent or breaking microphone; ear ending; 20 s without an answer |

**3. The real engine.** Recordings were played through real `pw-record`, `Hearing` and `ear.py`, in a private sound server where his microphone cannot be reached. Seconds run from letting go to the text.

| Recording | Card (10.4 GB free) | Processor (forced: the ear was told 3,900 MiB) | Words heard |
|---|---|---|---|
| Turkish, cv05 | 0.37 to 0.39 s; 1.64 s while loading | 5.38 s, part of it loading | all right |
| Turkish, cv04 | 0.40 s | not run | right ("imkanı" for "imkânı") |
| English words, M01 | 0.35 s | not run | "deploy" became "diplo" |
| English words, M08 | 0.36 s | 4.37 s | all right |
| English, en-2 | 0.43 s | 4.63 s | all right |
| 2 s of silence | under 0.01 s | under 0.01 s | none, "nothing" |

- **Speed:** `end()` is back in under 1 ms. The engine was ready in 3.4 s on the card and 7.2 s on the processor.
- **Card failing later** (error made up, engine real): the same recording was heard on the processor after 8.5 s, and the card's memory was given back.
- **CUDA library missing** (a real failure): it went to the processor.
- **Longer than 30 s:** a 58 s recording took 1.8 s, but a word at the 30 s mark came out wrong. The other three settings I tried each had an error there too.
- **Ends:** three boxes at once start one ear. With the boxes killed, the recorders were gone after 0.04 s. With the ear killed, the next box started another.

**4. How `hearing` reaches `ear.py`:**
- `Hearing(hearing.Machine(), clock)`, made when the box opens, connects to `$XDG_RUNTIME_DIR/dxb-fast-hand-ear.sock`. If nobody answers, it starts `ear.py` with the dictation's Python and libraries.
- `clock.later` must be callable from any thread and run the call on the box's one thread. `direct.py`'s `Loop` does that.
- `why` is `None`, `hearing.NOTHING` or `hearing.CANNOT`; `talk.py` already uses these. `Machine()` also keeps the box's process out of the system's crash files, because the sound is in its memory.

**5. Suite, files, leftovers**
- **Standing suite: not finished, so there is no full count.** It ran past my 225 s limit: 645 tests passed by then, none failed. A hook leaves commands over 4 minutes to you: `python3 -B -m unittest discover -s "/home/dxb/DxB Global OS/tools/fast-hand/tests"`. The box's own files, run alone, are OK: talk 36, command 10, consent 13, telling 3.
- **Files:** `/home/dxb/DxB Global OS/tools/fast-hand/ear.py`, `hearing.py` and `tests/test_direct_hearing.py`. The probe is `/home/dxb/DxB Global OS/work/jobs/20261224-fast-hand/hidden-desktop/direct/ear/` (`own-sound.sh`, `ear-check.py`, README). Its recordings lie only in `/tmp/fhd-work/voice`.
- **Left running:** nothing of mine. `tests/oycw11h8/` is a leftover test folder that is not mine; I left it.
- **The 12 smells:** checked once, nothing left to name.
- **⚠ UNVERIFIED, only his real microphone can show:** how fast it opens (0.14 s to the first sound here), whether the level range (-50 to -15 dB) suits his voice and room, and whether his room's noise passes for speech.
