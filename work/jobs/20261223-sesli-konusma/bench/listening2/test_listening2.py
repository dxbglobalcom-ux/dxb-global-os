"""pytest test_listening2.py : the round's own rulers, held against signals and sentences whose truth is known."""
import numpy as np
import pytest
import soundfile as sf
from assemble import LUFS, RATE, at_loudness, evened, on_the_line, placed, rms, track
from listening import loudness
from exchanges import banked, load, without
from takes import chosen, faults, match, plain


def tone(seconds, level=0.3, hz=220):
    return (level * np.sin(2 * np.pi * hz * np.arange(int(seconds * RATE)) / RATE)).astype("f4")


def silence(seconds):
    return np.zeros(int(seconds * RATE), "f4")


def test_a_listening_sound_falls_into_the_callers_pause():
    turns = [{"id": "c1"}, {"id": "a1", "after": "c1", "gap": 0.2}, {"id": "c2", "after": "c1", "gap": 1.2},
             {"id": "a2", "after": "c2", "gap": 0.45}]
    assert placed(turns, {"c1": 4.0, "a1": 0.6, "c2": 1.5, "a2": 7.0}) == pytest.approx({"c1": 0, "a1": 4.2, "c2": 5.2, "a2": 7.15})


def test_the_swap_keeps_the_recorded_times():
    assert placed([{"id": "a1", "at": 5.66}, {"id": "a2", "at": 6.98}], {"a1": 3.0, "a2": 1.0}) == {"a1": 5.66, "a2": 6.98}


def test_two_overlapping_pieces_are_both_heard():
    whole = track({"a": np.full(RATE, 0.25, "f4"), "b": np.full(RATE, 0.5, "f4")}, {"a": 0.0, "b": 0.5}, 1.5)
    assert [float(whole[int(s * RATE)]) for s in (0.25, 0.75, 1.25)] == [0.25, 0.75, 0.5]


def test_every_exchange_can_be_placed_in_its_order():
    for exchange in load().values():
        ids = [turn["id"] for turn in exchange["turns"]]
        assert list(placed(exchange["turns"], dict.fromkeys(ids, 1.0))) == ids


def test_the_bank_breaks_a_line_into_pieces_that_follow_each_other():
    turns = [{"id": "c1", "who": "caller", "text": "?"},
             {"id": "a1", "who": "agent", "after": "c1", "gap": 0.4, "text": "Hmm, yes.", "pieces": ["Hmm.", "{breath}", "Yes."]},
             {"id": "c2", "who": "caller", "after": "a1", "gap": 0.3, "text": "Good."}]
    seconds = {"c1": 1.0, "a1.1": 0.5, "a1.2": 0.3, "a1.3": 1.0, "c2": 1.0}
    starts = placed(banked({"turns": turns})["turns"], seconds)
    assert starts == pytest.approx({"c1": 0, "a1.1": 1.4, "a1.2": 2.08, "a1.3": 2.56, "c2": 3.86})
    breathless = placed(without(banked({"turns": turns})["turns"], {"a1.2"}), seconds)
    assert breathless == pytest.approx({"c1": 0, "a1.1": 1.4, "a1.3": 2.08, "c2": 3.38})


def test_the_bank_says_the_same_words_as_the_line():
    for script, exchange in load().items():
        for turn in exchange["turns"]:
            if "pieces" in turn:
                code = exchange["code"]
                assert plain(" ".join(turn["pieces"]).replace("{breath}", ""), code) == plain(turn["text"], code), (script, turn["id"])


def test_a_hole_inside_a_turn_is_found():
    assert faults(np.concatenate([tone(1), silence(1), tone(1)]), RATE, 3.0)["faults"] == ["hole of 1.00 s"]


def test_silence_around_a_turn_is_no_hole():
    found = faults(np.concatenate([silence(1.5), tone(1), silence(2)]), RATE, 2.5)
    assert found["faults"] == [] and (found["from_s"], found["to_s"]) == pytest.approx((1.5, 2.5), abs=0.02)


def test_babble_after_the_last_word_is_found():
    assert faults(tone(5), RATE, 3.0)["faults"] == ["2.00 s of sound after the last word"]


def test_clipping_is_found():
    assert faults(np.clip(tone(1, level=1.4), -1, 1), RATE, 1.0)["faults"][0].endswith("clipped samples")


@pytest.mark.parametrize(("text", "language", "words"), [
    ("Mm-hmm.", "en", []),
    ("{breath}", "de", []),
    ("Hmm, let me check. {laugh} Yeah.", "en", ["let", "me", "check", "yeah"]),
    ("it's the 9th of March", "en", ["its", "the", "ninth", "of", "march"]),
    ("Hı hı. Peki.", "tr", ["peki"]),
    ("IŞIK İyi", "tr", ["ışık", "iyi"]),
    ("Er hat es", "de", ["er", "hat", "es"]),
    ("Mhm. Äh, ja.", "de", ["ja"]),
    ("حسنًا، أها.", "ar", ["حسنا"]),
    ("هل هذا مناسب لهم", "ar", ["هل", "هذا", "مناسب", "لهم"]),
])
def test_small_sounds_are_not_counted_as_words(text, language, words):
    assert plain(text, language) == words


def test_a_line_that_is_only_a_sound_is_held_against_the_sound():
    assert match("Hı hı.", "Hı hı.", "tr") == 1
    assert match("Hı hı.", "Hı hı.", "tr") > match("Hı hı.", "He he.", "tr") > match("Hı hı.", "Allah razı olsun.", "tr")


def test_a_dropped_word_costs_and_a_dropped_hesitation_does_not():
    line = "Hmm, let me check the price."
    assert match(line, "Let me check the price.", "en") == 1 > match(line, "Hmm. Let me check the", "en")


def take(match=1.0, seconds=2.0, faults=()):
    return {"match": match, "from_s": 0.0, "to_s": seconds, "faults": list(faults)}


def test_the_take_without_a_fault_wins_then_the_words_then_the_length():
    assert chosen({1: take(faults=["hole"]), 2: take(match=0.8), 3: take()}) == 3
    assert chosen({1: take(seconds=5), 2: take(seconds=3.4)}, wanted_s=3.5) == 2
    assert chosen({2: take(), 1: take()}) == 1


@pytest.mark.parametrize("level", [0.02, 0.9])
def test_a_quiet_and_a_loud_voice_end_at_one_loudness_without_clipping(tmp_path, level):
    voice = tone(4, level) * np.repeat([1, 0.05, 1, 0.3], RATE)
    file = tmp_path / "x.wav"
    sf.write(file, at_loudness(voice, file), RATE)
    measured, peak = loudness(file)
    assert measured == pytest.approx(LUFS, abs=0.5) and peak < -1


def test_a_spiky_voice_is_held_under_the_peak(tmp_path):
    voice = tone(4, 0.02)
    voice[:: RATE // 5] = 0.9
    file = tmp_path / "x.wav"
    sf.write(file, at_loudness(voice, file), RATE)
    assert loudness(file)[1] < -0.5


def test_lines_are_brought_to_one_level_and_a_sound_follows_them(tmp_path):
    level = evened({"a": tone(3, 0.05), "b": tone(3, 0.4), "sound": tone(0.4, 0.1)}, tmp_path / "x.wav")
    assert rms(level["a"]) == pytest.approx(rms(level["b"]), rel=0.05)
    assert len(level["sound"]) == int(0.4 * RATE) and rms(level["sound"]) > 0


def test_the_line_takes_the_high_sound_and_leaves_the_voice():
    kept, taken = on_the_line(tone(2, hz=1000)), on_the_line(tone(2, hz=7000))
    middle = slice(RATE // 2, RATE)
    assert len(kept) == 2 * RATE
    assert np.sqrt((kept[middle] ** 2).mean()) == pytest.approx(0.3 / np.sqrt(2), rel=0.15)
    assert np.sqrt((taken[middle] ** 2).mean()) < 0.003
