"""pytest test_listening2.py : the round's own rulers, held against signals and sentences whose truth is known."""
import json
import os
import subprocess
import sys
from pathlib import Path
from types import ModuleType, SimpleNamespace

import numpy as np
import pytest
import soundfile as sf
from assemble import LUFS, RATE, at_loudness, evened, on_the_line, placed, rms, track
from candidates import candidate
from ear import enough
from listening import loudness
from exchanges import banked, load, without
from references import own_recordings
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


def test_the_noise_of_a_room_is_neither_babble_nor_does_it_hide_a_hole():
    room = np.random.default_rng(1).normal(0, 0.3 * 10 ** (-36 / 20), int(4.5 * RATE)).astype("f4")
    voice = np.concatenate([tone(1), silence(1), tone(1), silence(1.5)]) + room
    found = faults(voice, RATE, 3.0)
    assert found["faults"] == ["hole of 1.00 s"] and found["to_s"] == pytest.approx(3.0, abs=0.02)


def test_clipping_is_found():
    assert faults(np.clip(tone(1, level=1.4), -1, 1), RATE, 1.0)["faults"][0].endswith("clipped samples")


@pytest.mark.parametrize(("text", "language", "words"), [
    ("Mm-hmm.", "en", []),
    ("{breath}", "de", []),
    ("Hmm, let me check. {laugh} Yeah.", "en", ["let", "me", "check", "yeah"]),
    ("it's the 9th of March", "en", ["its", "the", "ninth", "of", "march"]),
    ("Hı hı. Peki.", "tr", ["peki"]),
    ("Ayın 15'inde, 1.250 euro.", "tr", ["ayın", "on", "beşinde", "bin", "iki", "yüz", "elli", "euro"]),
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


def test_one_recording_serves_every_language_unless_a_language_has_its_own():
    references = {"tr": {}, "sam": {}, "ar-sam": {}}
    assert candidate("drama-3-q4").reference("tr", references) == "tr"
    assert candidate("drama-3-q4@sam").reference("tr", references) == "sam"
    assert candidate("drama-3-q4@sam").reference("ar", references) == "ar-sam"


def test_a_sound_the_engine_misreads_is_given_to_it_respelled():
    assert candidate("drama-3-q4").spelled("Hı hı.", "tr") == "Mm-hmm."
    assert candidate("higgs").spelled("Hı hı.", "tr") == "Hı hı."


def test_manners_join_in_a_name_and_are_told_in_the_settings():
    joined = candidate("drama-3-q4+written+easy+cool@sam")
    assert joined.spelled("Well. {laugh} {breath}Yes.", "en") == "Well. Haha. Yes."
    assert joined.manner["temperature"] == 0.7 and joined.manner["direction"].startswith("[casual")
    assert all(told in joined.settings for told in ("letters", "before every line", "0.7", "4-bit experts"))
    assert candidate("drama-3-q4").manner == {}
    assert candidate("drama-3-q4+loose").spelled("Valla sıkışık, ama yetişir. طيب، نعم", "tr") == "Valla sıkışık ama yetişir. طيب نعم"


def test_a_script_that_borrows_its_caller_has_the_callers_very_words():
    exchanges = load()
    for exchange in (e for e in exchanges.values() if "caller_of" in e):
        mine, lent = ([(t["id"], t["text"]) for t in e["turns"] if t["who"] == "caller"] for e in (exchange, exchanges[exchange["caller_of"]]))
        assert mine == lent


def test_a_recording_put_there_by_hand_becomes_a_reference(tmp_path):
    (tmp_path / "sam.wav").touch()
    (tmp_path / "sam.txt").write_text("What he says.\n")
    (sam,) = own_recordings(tmp_path).items()
    assert sam[0] == "sam" and sam[1].pieces == [(tmp_path / "sam.wav", "What he says.", None, None)]


def test_the_ear_must_hear_his_verdict_in_all_and_in_each_pair():
    assert enough("film", {"tr": 4, "de": 3, "ar": 2})
    assert not enough("film", {"tr": 4, "de": 4, "ar": 1})
    assert not enough("film", {"tr": 3, "de": 3, "ar": 2})


# --- the third round's audit (2026-12-24): each of these failed before its repair ---

HERE = Path(__file__).parent
QUESTIONS = ["a4c403a5eb1b", "85b157489111"]  # of 2026-12-24, both failed; a new wording needs clips it was not made on


def in_a_bench(home, round_name, code, *arguments):
    """`code` run by a Python of its own whose home, and so whose bench, is `home`."""
    bench_of(home).mkdir(parents=True, exist_ok=True)
    if not (bench_of(home) / "voices").exists():
        (bench_of(home) / "voices").symlink_to(bench_of(Path.home()) / "voices")  # read when listening.py is imported
    environment = {k: v for k, v in os.environ.items() if k != "LISTENING_ROUND"} | {"HOME": str(home), "PYTHONDONTWRITEBYTECODE": "1"}
    if round_name is not None:
        environment["LISTENING_ROUND"] = round_name
    return subprocess.run([sys.executable, "-c", code, *arguments], cwd=HERE, env=environment, capture_output=True, text=True)


def bench_of(home):
    return home / ".local/share/dxb/voice-bench-20261224"


@pytest.mark.parametrize("name", ["round3/../round2", "../elsewhere", "/tmp", "", ".", "round5/x"])
def test_a_round_is_a_plain_name_and_nothing_else(tmp_path, name):
    ran = in_a_bench(tmp_path, name, "import paths")
    assert ran.returncode and "LISTENING_ROUND" in ran.stderr


def test_a_round_that_is_a_link_to_another_is_refused(tmp_path):
    (bench_of(tmp_path) / "round2").mkdir(parents=True)
    (bench_of(tmp_path) / "round5").symlink_to(bench_of(tmp_path) / "round2")
    assert in_a_bench(tmp_path, "round5", "import paths").returncode


@pytest.mark.parametrize("name", [None, "round2", "round3"])
def test_the_rounds_that_are_over_can_be_read_and_not_written(tmp_path, name):
    folder = bench_of(tmp_path) / (name or "round2")
    folder.mkdir(parents=True)
    read = in_a_bench(tmp_path, name, "import paths; print(paths.ROUND)")
    assert read.stdout.strip() == str(folder)
    for code in ("import paths; paths.writable()", "import say; say.fill('x', {}, ['tr'], 1, None)", "import assemble; assemble.main([])",
                 "import ear; ear.asked('?', {})"):
        ran = in_a_bench(tmp_path, name, code)
        assert ran.returncode and "is over" in ran.stderr, (code, ran.stderr)
    assert not list(folder.iterdir())


def test_the_references_of_a_round_that_is_over_are_not_made_again(tmp_path):
    refs = bench_of(tmp_path) / "round2/refs"
    refs.mkdir(parents=True)
    (refs / "pool").symlink_to(bench_of(Path.home()) / "round2/refs/pool")
    ran = in_a_bench(tmp_path, "round2", "import references; references.main()")
    assert ran.returncode and "is over" in ran.stderr and len(list(refs.iterdir())) == 1


def test_a_fresh_round_has_a_folder_of_its_own(tmp_path):
    assert in_a_bench(tmp_path, "round5", "import paths; paths.writable()").returncode == 0
    assert in_a_bench(tmp_path, "round5", "import paths; paths.writable()").returncode == 0  # and may be gone on with
    (bench_of(tmp_path) / "round4").mkdir()
    ran = in_a_bench(tmp_path, "round4", "import paths; paths.writable()")
    assert ran.returncode and "not opened" in ran.stderr


def test_what_is_replaced_is_set_aside_first(tmp_path):
    from paths import keep
    for text in (b"one", b"two", b"two", b"three"):
        keep(tmp_path / "ear-heard.json", text)
    assert (tmp_path / "ear-heard.json").read_bytes() == b"three"
    assert sorted(f.read_bytes() for f in (tmp_path / "before").iterdir()) == [b"one", b"two"]


def test_a_second_verdict_of_the_ear_keeps_the_first(tmp_path, monkeypatch):
    import ear
    monkeypatch.setattr(ear, "RESULTS", tmp_path)
    ear.kept("heard", {"passes": False})
    ear.kept("heard", {"passes": True})
    assert [json.loads(f.read_text()) for f in (tmp_path / "before").iterdir()] == [{"passes": False}]


def test_a_candidate_is_not_told_of_as_something_else_later(tmp_path):
    code = "import say; say.fill('x', {'settings': 'SET'}, ['swap'], 0, None)"
    assert in_a_bench(tmp_path, "round5", code).returncode == 0
    ran = in_a_bench(tmp_path, "round5", code.replace("SET", "other"))
    assert ran.returncode and json.loads((bench_of(tmp_path) / "round5/turns/x/about.json").read_text()) == {"settings": "SET"}


def test_every_caller_is_a_recording_that_is_there_and_pinned():
    from exchanges import PINNED
    for script, exchange in load().items():
        folder = exchange.get("caller_of", script.removesuffix("-bank"))
        for turn in (t for t in exchange["turns"] if t["who"] == "caller"):
            assert f"{folder}/{turn['id']}.wav" in PINNED
    assert "tr-minute-2" not in load()


def test_a_changed_caller_is_refused(tmp_path):
    folder = bench_of(tmp_path) / "round2/callers/tr"
    folder.mkdir(parents=True)
    for number in range(1, 5):
        (folder / f"c{number}.wav").write_bytes(b"another voice")
    ran = in_a_bench(tmp_path, "round5", "import assemble; from exchanges import load; assemble.callers('tr', load()['tr'])")
    assert ran.returncode and "not the recording" in ran.stderr


def test_nothing_makes_a_caller_any_more():
    assert "edge-tts -v" not in (HERE / "callers.sh").read_text()


def test_only_english_and_turkish_are_spoken_unless_another_is_named():
    from say import lines
    assert {code for *_, code, _ in lines([])} == {"en", "tr"}
    assert {script for script, *_ in lines([])} == {"en", "en-calm", "tr", "tr-calm", "tr-minute", "swap"}
    assert {code for *_, code, _ in lines(["de"])} == {"de"}


def test_a_reply_stands_alone_behind_its_caller_whatever_its_length():
    from exchanges import with_replies
    written = with_replies(load())
    first, late = written["tr-minute.a1"], written["tr-minute.a4"]
    assert [t["id"] for t in first["turns"]] == ["c1", "a1"] and [t["id"] for t in late["turns"]] == ["c3", "c4", "a4"]
    assert (late["takes_of"], late["caller_of"], written["en-calm.a2"]["caller_of"]) == ("tr-minute", "tr-minute", "en")
    short, long = (placed(late["turns"], {"c3": 2.0, "c4": 1.5, "a4": s}) for s in (3.0, 9.0))
    assert short == long == pytest.approx({"c3": 0, "c4": 3.1, "a4": 5.2})


def a_round_with_takes(monkeypatch, home, takes):
    """A fresh round whose callers and takes of tr-minute/a5 are tones; {take: seconds}."""
    import assemble
    folder = home / "round5"
    monkeypatch.setattr(assemble, "ROUND", folder)
    monkeypatch.setattr(assemble, "writable", lambda: folder.mkdir(exist_ok=True))
    monkeypatch.setattr(assemble, "callers", lambda script, exchange: (
        {t["id"]: tone(1.0, hz=440) for t in exchange["turns"] if t["who"] == "caller"}, tone(30) if "caller_audio" in exchange else None))
    monkeypatch.setattr(assemble, "LIVE3", home)
    sf.write(home / "live3-en1-30s-dialogue.wav", np.stack([tone(30), tone(30)], 1), RATE)
    turns = folder / "turns/he/tr-minute"
    turns.mkdir(parents=True)
    for take, seconds in takes.items():
        sf.write(turns / f"a5-{take}.wav", tone(seconds), RATE)
    heard = {f"tr-minute/a5-{take}": {**faults(tone(seconds), RATE, seconds), "match": 1.0, "written_down": ""} for take, seconds in takes.items()}
    (turns.parent / "heard.json").write_text(json.dumps(heard))
    (turns.parent / "about.json").write_text(json.dumps({"references": {"tr": "a tone"}}))
    return assemble, folder


def test_a_fresh_round_compares_replies_and_adds_nothing_where_he_is_silent(tmp_path, monkeypatch):
    assemble, folder = a_round_with_takes(monkeypatch, tmp_path, {1: 2.0, 2: 4.0})
    tracks = []
    monkeypatch.setattr(assemble, "write_clip", lambda name, script, caller, agent: tracks.append((script, caller, agent)) or f"{script}/{name}")
    assemble.main(["he"])
    (script, caller, agent), *_ = [t for t in tracks if t[0] == "tr-minute.a5"]
    assert not agent[: int(1.5 * RATE)].any() and agent.any() and caller[: RATE // 2].any()
    assert {t[0].removesuffix("-line") for t in tracks} == {"tr-minute.a5", "swap"}


def test_a_clip_made_again_with_another_take_sets_the_first_aside(tmp_path, monkeypatch):
    assemble, folder = a_round_with_takes(monkeypatch, tmp_path, {1: 2.0, 2: 4.0})
    assemble.main(["he"])
    clip = folder / "clips/tr-minute.a5/he.wav"
    first, key = clip.read_bytes(), json.loads((folder / "key.json").read_text())
    from hashlib import sha256
    assert key["clips/tr-minute.a5/he.wav"]["sha256"] == sha256(first).hexdigest()
    (folder / "turns/he/picked.json").write_text('{"tr-minute/a5": 2}')
    assemble.main(["he"])
    assert clip.read_bytes() != first and [f.read_bytes() for f in (clip.parent / "before").iterdir()] == [first]


@pytest.mark.parametrize("pick", [7, "1", 0])
def test_a_pick_that_is_no_checked_take_is_named(tmp_path, monkeypatch, pick):
    assemble, folder = a_round_with_takes(monkeypatch, tmp_path, {1: 2.0})
    (folder / "turns/he/picked.json").write_text(json.dumps({"tr-minute/a5": pick}))
    with pytest.raises(SystemExit, match="tr-minute/a5"):
        assemble.main(["he"])


def test_silence_stays_silence(tmp_path):
    assert not at_loudness(silence(1), tmp_path / "x.wav").any()


def test_a_short_sound_alone_is_a_reply_too(tmp_path):
    level = evened({"a1": tone(0.4, 0.1)}, tmp_path / "x.wav")
    assert np.isfinite(level["a1"]).all() and level["a1"].any()


@pytest.fixture
def engine(monkeypatch):
    """say.Serving with every command written down instead of run; `fails` is a word of the command that fails."""
    import say
    asked = SimpleNamespace(ran=[], fails=None)

    def run(command, check=False, **_):
        asked.ran.append([str(part) for part in command])
        failed = asked.fails is not None and any(asked.fails in part for part in asked.ran[-1])
        if failed and check:
            raise subprocess.CalledProcessError(1, command)
        return SimpleNamespace(returncode=int(failed))
    monkeypatch.setattr(say.subprocess, "run", run)
    monkeypatch.setattr(say, "card_used_mib", lambda: 0)
    monkeypatch.setattr(say.time, "sleep", lambda _: None)
    return say, asked


@pytest.mark.parametrize("fails", ["MemoryMax", "is-active"])
def test_an_engine_that_fails_after_its_start_is_stopped(engine, fails):
    say, asked = engine
    asked.fails = fails
    with pytest.raises((subprocess.CalledProcessError, RuntimeError)):
        say.Serving("higgs").__enter__()
    assert [c[-1] for c in asked.ran if "stop" in c] == [f"voice-bench-{say.ROUND.name}-higgs"]


def test_a_unit_that_never_started_here_is_left_alone(engine):
    say, asked = engine
    asked.fails = "run-unit.sh"  # as when another session holds a unit of that name
    with pytest.raises(subprocess.CalledProcessError):
        say.Serving("higgs").__enter__()
    assert not [c for c in asked.ran if "stop" in c]


def test_a_laugh_that_ends_the_line_is_meant_and_has_an_end():
    laugh = [tone(0.2), silence(0.4), tone(0.3), silence(0.3), tone(0.3)]  # the gaps of the six heard laughs reach 0.40 s
    line = np.concatenate([tone(2), *laugh])
    assert faults(line, RATE, 2.0, ends_in_sound=True)["faults"] == []
    assert faults(line, RATE, 2.0)["faults"]
    assert "after the closing sound" in faults(tone(6), RATE, 2.0, ends_in_sound=True)["faults"][0]
    babble = np.concatenate([line, silence(0.6), tone(0.5)])
    assert "after the closing sound" in faults(babble, RATE, 2.0, ends_in_sound=True)["faults"][0]
    assert faults(tone(5), RATE, 0, ends_in_sound=True)["faults"]  # a laugh from the bank, no word written down
    assert faults(tone(1), RATE, 0, ends_in_sound=True)["faults"] == []


@pytest.mark.parametrize("samples", [silence(1), silence(0), tone(0.004), silence(1) + 1e-5, np.concatenate([silence(1), tone(0.02), silence(1)]),
                                     np.full(RATE, np.nan, "f4")])
def test_a_take_without_speech_is_a_fault_and_is_never_chosen(samples):
    found = faults(samples, RATE, 0)
    assert found["faults"] and found["to_s"] == found["from_s"] == 0
    silent = {**found, "match": 0.0}
    assert chosen({1: silent, 2: take(match=0.9, faults=["hole", "clipped"])}) == 2
    with pytest.raises(ValueError):
        chosen({1: silent})


def test_the_recogniser_is_not_asked_about_silence_and_told_of_a_closing_laugh(tmp_path, monkeypatch):
    recogniser = ModuleType("faster_whisper")
    recogniser.WhisperModel = None
    monkeypatch.setitem(sys.modules, "faster_whisper", recogniser)
    import hear
    sf.write(tmp_path / "silent.wav", silence(1), RATE)
    assert hear.heard(None, tmp_path / "silent.wav", "Yes.", "en")["match"] == 0
    word = SimpleNamespace(word="Yes.", start=0.0, end=1.0)
    model = SimpleNamespace(transcribe=lambda *_, **__: ([SimpleNamespace(words=[word], text="Yes.")], None))
    sf.write(tmp_path / "long.wav", tone(6), RATE)
    assert hear.heard(model, tmp_path / "long.wav", "Yes. {laugh}", "en")["faults"]


def test_the_gate_opens_only_with_the_refused_file_5_in_the_verdict(tmp_path, monkeypatch):
    import ear
    monkeypatch.setattr(ear, "RESULTS", tmp_path)
    monkeypatch.setattr(ear, "ROUND", tmp_path / "round5")
    assert not ear.gate_open()  # no verdict at all
    good = {"passes": True, "reproduced": {part: True for part in ear.HEARD}, "rejected_control": ear.FILE_5["sha256"]}
    for verdict, is_open in ((good, True), ({**good, "passes": False}, False), ({**good, "rejected_control": "another"}, False),
                             ({"passes": True}, False), ({**good, "reproduced": {**good["reproduced"], "refused": False}}, False)):
        (tmp_path / "ear-heard.json").write_text(json.dumps(verdict))
        assert ear.gate_open() is is_open
    assert enough("refused", {"tr": 3}) and not enough("refused", {"tr": 2})


@pytest.mark.parametrize("question", ["pairs", "rank", "against"])
def test_the_third_rounds_failed_verdict_still_holds_the_gate(question):
    ran = subprocess.run([sys.executable, HERE / "ear.py", question, "tr", "x"], env=os.environ | {"LISTENING_ROUND": "round3"},
                         capture_output=True, text=True)
    assert ran.returncode == 1 and "did not reproduce his verdict" in ran.stderr


def test_the_questions_of_the_ear_are_the_ones_that_failed():
    import ear
    from hashlib import sha256
    assert [sha256(q.encode()).hexdigest()[:12] for q in (ear.WHICH, ear.TALKS)] == QUESTIONS
