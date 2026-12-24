"""The machine ear (GPT-6.3 Astra, effort low): a fresh session per question, told nothing of what it hears.

python ear.py known              does it reproduce the CEO's verdict on the first set: B and D above A and C?
python ear.py heard              does it reproduce his verdict on the second set?
python ear.py pairs NAME...      each candidate against the Live 3 recording: same words, same caller, same line
python ear.py rank SCRIPT NAME... the candidates of one language against each other: the same exchange, every pair
python ear.py against NAME...    each candidate against the clip of the same language that he refused
python ear.py staged SCRIPT/NAME... where he performs instead of talking; no score
python ear.py faults NAME...     what is audibly wrong in each clip, and how every small sound came out; no score

The pass line of `known` was set before its first run: 18 of the 24 pairs right (chance: 1 in 90), and no voice pair of
the four right in fewer than 3 of its 6. The first run left five pairs unheard and failed by that (ear-known-first-run.json);
since then an unheard pair is asked again, a heard one never. If it fails, `pairs` and `rank` say nothing and only `faults` and `staged` may be used. A machine's ear.

The pass lines of `heard`, set before its first run as well, are in HEARD. It holds back `pairs`, `rank` and `against` in
the rounds after the second. On 2026-12-24 it failed twice, the second time with a question written after the first failure
(results/round3/). The gate is closed, and it does not open without file 5, the Turkish minute he refused the same night, in
the verdict: the ear must put the Live 3 woman above it (part "refused", added after those runs, never run yet). A question
reworded once more must be tried on clips it was not written on, of one language, one dialogue and one processing.

`staged` and `faults` say where to listen, not how good a voice is. Three reads of one clip are one clip: people who really
talked and Live 3 were flagged as well, and a candidate was called clean by three of three. To see what a change does, hold the
clip and the mix, change one thing, and take fresh takes.
"""
import argparse
import json
import random
import re
import secrets
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from itertools import combinations
from pathlib import Path

import numpy as np
import soundfile as sf

from assemble import LIVE3, RATE, at_loudness, loaded
from exchanges import load, with_replies
from paths import BENCH, RESULTS, ROUND, SECOND, THIRD, keep, not_over, writable

ASTRA = ["codex", "exec", "-m", "gpt-6.3-astra", "--effort", "low", "--skip-git-repo-check", "-s", "read-only"]
AT_ONCE = 4
GIVE_UP_S = 420
TRIES = 4  # a session that says it could not hear is no answer; another is asked
LISTEN = ("Listen with your own hearing. Do not run a transcription or speech-recognition program, do not measure the audio "
          "with a program, and open no other file: the test is what you yourself hear.\n")
WHICH = LISTEN + """The folder holds one.mp3 and two.mp3: {what}. In which of the two does {who} sound more like a real
person talking, and less like a machine? You must choose. Judge the voice and the way of speaking only.
Answer with one JSON object and nothing else:
{{"heard_both": true or false, "more_human": "one" or "two", "by_how_much": 1-5, "why": "one sentence"}}"""
# asked after WHICH failed on his second verdict (results/round3/ear-heard-first-question.json): it took every breath, hesitation
# and chuckle for nature, and so put the English clip he called a film above the Turkish and the Arabic one
TALKS = LISTEN + """The folder holds one.mp3 and two.mp3: {what}. In one of them {who} may be performing a script, the way actors
do in a film or in a dubbed film; in the other {who} may simply be talking, the way people do on an ordinary call. Breaths,
hesitations and chuckles prove nothing, for actors and good machines put them in as well: hear whether they come by themselves
or are placed, whether the pauses, the stress and the colour of the voice are shown to a listener, and whether the voice itself
is a living one. In which of the two is {who} more like an ordinary person who just talks? You must choose.
Answer with one JSON object and nothing else:
{{"heard_both": true or false, "more_human": "one" or "two", "by_how_much": 1-5, "why": "one sentence"}}"""
QUESTION = WHICH if ROUND == SECOND else TALKS
FAULTS = LISTEN + """clip.mp3 is a short telephone exchange in {language} between a woman and a man. Only the man matters.
He is meant to say these lines, in this order; {{laugh}} is a short laugh:
{lines}
Answer with one JSON object and nothing else:
{{"heard": true or false,
 "small_sounds": {{"listening": "...", "hesitation": "...", "laugh": "...", "close": "..."}} each one of
   "performed" (the sound a person makes), "read" (spoken as a written word), "missing", "odd" (some other noise),
 "same_man_throughout": true or false,
 "accent": "native, or what is foreign in it",
 "misread_words": ["word: how it sounded"],
 "faults": ["each audible fault of the man's voice, with the line it is in"],
 "first_noticed": "the one thing a listener would notice first in the man's voice, one sentence"}}"""
STAGED = LISTEN + """clip.mp3 is a short exchange in {language} between two people. Only {who} matters. It may be a recording of
two people who really talked, or actors, or machines; you are not told which. Name every place where {who} sounds like an actor,
a dubbed film or a machine and not like a person who just talks: a pause, a stress, a breath, a laugh or a hesitation that is
shown instead of happening, a line that is recited, a voice with a gloss on it. If there is none, leave the list empty.
Answer with one JSON object and nothing else:
{{"heard": true or false, "staged": ["the words it is on: what gives it away"], "simply_talks": true or false}}"""


def asked(question, clips):
    """One fresh session in a folder that holds only the clips ({name: path}); its parsed JSON answer, or why there is none,
    with the fingerprints of the question and of the clips."""
    not_over()
    folder = ROUND / "ear" / secrets.token_hex(5)
    folder.mkdir(parents=True)
    for name, path in clips.items():
        subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-b:a", "96k", "-map_metadata", "-1",
                        folder / f"{name}.mp3"], check=True)
    told = {"question_sha256": sha256(question.encode()).hexdigest(),
            "clips_sha256": {name: sha256(Path(path).read_bytes()).hexdigest() for name, path in clips.items()}}
    try:
        log = subprocess.run([*ASTRA, "-C", folder, "-o", folder / "answer.txt", question], stdin=subprocess.DEVNULL,
                             capture_output=True, text=True, timeout=GIVE_UP_S)
    except subprocess.TimeoutExpired:
        return {"failed": f"no answer in {GIVE_UP_S} s", **told}
    (folder / "run.log").write_text(log.stdout + log.stderr)
    found = re.search(r"\{.*\}", (folder / "answer.txt").read_text() if (folder / "answer.txt").exists() else "", re.S)
    try:
        return {**json.loads(found[0]), "session": folder.name, **told}
    except (TypeError, json.JSONDecodeError):
        return {"failed": "no JSON answer", "session": folder.name, **told}


def compared(pair, what, who):
    """The two clips of a pair ({name: path}) in an order drawn by lot; the name chosen, None if both were never heard."""
    for tried in range(1, TRIES + 1):
        names = random.SystemRandom().sample(list(pair), 2)
        answer = asked(QUESTION.format(what=what, who=who), dict(zip(("one", "two"), (pair[n] for n in names)))) | {"tries": tried}
        heard = answer.get("heard_both") and answer.get("more_human") in ("one", "two")
        if heard:
            break
    return {"order": names, "chosen": names[answer["more_human"] == "two"] if heard else None, **answer}


def all_of(work, items):
    with ThreadPoolExecutor(AT_ONCE) as pool:
        return list(pool.map(work, items))


def kept(name, found):
    keep(RESULTS / f"ear-{name}.json", (json.dumps(found, indent=1, ensure_ascii=False) + "\n").encode())


def passes(right_by_pair):
    """{voice pair: right answers of 6} -> does the ear hear what he heard?"""
    return sum(right_by_pair.values()) >= 18 and min(right_by_pair.values()) >= 3


def known():
    """His verdict: B and D "not bad", A and C "extremely robotic"."""
    pairs = [(better, worse, number) for better in "BD" for worse in "AC" for number in range(1, 7)]

    file = RESULTS / "ear-known.json"
    heard_before = {(a["pair"], a["sentence"]): a for a in json.loads(file.read_text())["answers"] if a["chosen"]} if file.exists() else {}

    def one(pair):
        better, worse, number = pair
        clips = {voice: BENCH / "listening" / f"{voice}{number}.wav" for voice in (better, worse)}
        before = heard_before.get((better + worse, number))
        return before or {"pair": better + worse, "sentence": number, "right": better,
                **compared(clips, "the same Turkish sentence, said by two voices", "the speaker")}
    answers = all_of(one, pairs)
    right = {pair: sum(a["chosen"] == a["right"] for a in answers if a["pair"] == pair) for pair in ("BA", "BC", "DA", "DC")}
    kept("known", {"right_of_6": right, "unheard": sum(a["chosen"] is None for a in answers), "passes": passes(right),
                   "answers": answers})
    print(right, "unheard:", sum(a["chosen"] is None for a in answers), "PASSES" if passes(right) else "FAILS")


# the clips he heard on 2026-12-24, in the evening
HE_HEARD = {"en": "drama-3-written", "de": "drama-3-written", "tr": "drama-3-free", "ar": "drama-3-free"}
FILE_5 = {"path": THIRD / "one-minute/tr-one-minute.wav",  # "Kesinlikle kabul etmiyorum bunları.", the same night
          "sha256": "7926f344ebc7db91a463c5c0fd1a088b05b66390390c6984b151f73eb12e1f10"}
LIVE3_CLIP = SECOND / "clips/swap-line/live3-female.wav"
HEARD = {  # part of his verdict: (what the two clips are, who is judged, sessions a pair, right answers needed in all, and for each pair)
    "callers": ("the two sides of one telephone exchange, each voice on its own", "the speaker", 4, 16, 2),
    "live3": ("two telephone exchanges, in one language or in two", "the one who answers", 3, 11, 2),
    "film": ("two telephone exchanges between a woman and a man, in two languages", "the man", 4, 9, 2),
    "refused": ("two telephone exchanges, in one language or in two", "the one who answers", 3, 3, 3),
}


def file_5():
    if sha256(FILE_5["path"].read_bytes()).hexdigest() != FILE_5["sha256"]:
        sys.exit(f"{FILE_5['path']} is not the clip he refused")
    return FILE_5["path"]


def gate_open():
    """May the ear compare? Only if it reproduced all of his verdict, his refusal of file 5 included."""
    file = RESULTS / ("ear-known.json" if ROUND == SECOND else "ear-heard.json")
    verdict = json.loads(file.read_text()) if file.exists() else {}
    if ROUND == SECOND:
        return verdict.get("passes") is True
    return (verdict.get("passes") is True and verdict.get("rejected_control") == FILE_5["sha256"]
            and all(verdict.get("reproduced", {}).get(part) is True for part in HEARD))


def he_heard(code):
    return SECOND / "clips" / code / f"{HE_HEARD[code]}.wav"


def sides(code):
    """The caller and the one who answers of a clip he heard, each voice on its own: {"caller": file, "answers": file}."""
    folder = ROUND / "ear-sides"
    folder.mkdir(parents=True, exist_ok=True)
    if code == "live3":
        voices = {who: loaded(LIVE3 / load()["swap"]["caller_audio"], channel) for channel, who in enumerate(("caller", "answers"))}
    else:
        takes = json.loads((SECOND / "key.json").read_text())[str(he_heard(code).relative_to(SECOND))]["takes"]
        files = {"caller": sorted((SECOND / "callers" / code).glob("c*.wav")),
                 "answers": [SECOND / "turns" / HE_HEARD[code] / code / f"{turn}-{take}.wav" for turn, take in takes.items()]}
        voices = {who: np.concatenate([loaded(file) for file in parts]) for who, parts in files.items()}
    paths = {who: folder / f"{code}-{who}.wav" for who in voices}
    for who, samples in voices.items():
        sf.write(paths[who], at_loudness(samples, paths[who]), RATE, subtype="PCM_16")
    return paths


def enough(part, right_by_pair):
    """{pair: right answers} of one part of his verdict -> does the ear hear it?"""
    *_, in_all, each = HEARD[part]
    return sum(right_by_pair.values()) >= in_all and min(right_by_pair.values()) >= each


def heard():
    """His verdict on the second set: the Live 3 woman above all of ours; those who speak first "plainly robots", in every
    file; the Turkish, German and Arabic answers "good" or "not bad", the English one "like a film". And of file 5, the Turkish minute that followed: refused."""
    matches = {part: [] for part in HEARD}
    for code in ("live3", *HE_HEARD):
        both = sides(code)
        matches["callers"].append((code, {"answers": both["answers"], "caller": both["caller"]}))
    for code in HE_HEARD:
        matches["live3"].append((code, {"live3": LIVE3_CLIP, code: he_heard(code)}))
        if code != "en":
            matches["film"].append((code, {code: he_heard(code), "en": he_heard("en")}))
    matches["refused"].append(("tr", {"live3": LIVE3_CLIP, "file 5": file_5()}))

    def one(item):
        part, code, clips = item
        what, who, *_ = HEARD[part]
        return {"part": part, "pair": code, "right": next(iter(clips)), **compared(clips, what, who)}
    answers = all_of(one, [(part, code, clips) for part, found in matches.items() for code, clips in found for _ in range(HEARD[part][2])])
    right = {part: {code: sum(a["chosen"] == a["right"] for a in answers if (a["part"], a["pair"]) == (part, code)) for code, _ in found}
             for part, found in matches.items()}
    reproduced = {part: enough(part, by_pair) for part, by_pair in right.items()}
    kept("heard", {"right": right, "reproduced": reproduced, "passes": all(reproduced.values()),
                   "rejected_control": FILE_5["sha256"], "answers": answers})
    print(json.dumps(right), json.dumps(reproduced), "PASSES" if all(reproduced.values()) else "FAILS")


def against(names, sessions=3):
    """SCRIPT/NAME... against the clip of the same language that he refused, in Turkish file 5: a floor, never a target."""
    def one(name):
        code = with_replies(load())[name.split("/")[0]]["code"]
        clips = {name: ranked_clip(None, name), "refused": file_5() if code == "tr" else he_heard(code)}
        return {"candidate": name, **compared(clips, "two telephone exchanges between two people, much the same words", "the man who answers")}
    answers = all_of(one, [name for name in names for _ in range(sessions)])
    table = {name: {"chosen": sum(a["chosen"] == name for a in answers if a["candidate"] == name),
                    "of": sum(a["chosen"] is not None for a in answers if a["candidate"] == name)} for name in names}
    file = RESULTS / "ear-against.json"
    kept("against", (json.loads(file.read_text()) if file.exists() else []) + [{"table": table, "answers": answers}])
    print(json.dumps(table, indent=1))


def pairs(names, sessions=3):
    def one(name):
        clips = {who: ROUND / "clips/swap-line" / f"{who}.wav" for who in (name, "live3-female")}
        return {"candidate": name, **compared(clips, "the same drive-thru call, the order taker's voice differs", "the order taker")}
    answers = all_of(one, [name for name in names for _ in range(sessions)])
    table = {name: {"chosen_over_live3": sum(a["chosen"] == name for a in answers if a["candidate"] == name),
                    "heard": sum(a["chosen"] is not None for a in answers if a["candidate"] == name)} for name in names}
    file = RESULTS / "ear-pairs.json"
    before = json.loads(file.read_text()) if file.exists() else {"table": {}, "answers": []}
    kept("pairs", {"table": before["table"] | table,
                   "answers": [a for a in before["answers"] if a["candidate"] not in names] + answers})
    print(json.dumps(table, indent=1))


def ranked_clip(script, name):
    """NAME's clip of the script; SCRIPT-bank/NAME sets the banked form beside it."""
    return ROUND / "clips" / (f"{name}.wav" if "/" in name else f"{script}/{name}.wav")


def rank(names, sessions=2):
    """The use the ear was tested in: two voices, the same words. The first name is the script."""
    script, *asked_names = names
    if "takes_of" not in with_replies(load())[script] and script != "swap":
        sys.exit(f"{script} is a whole talk, its caller moves with the answers: compare single answers, {script}.a2")
    names = [name for name in asked_names if ranked_clip(script, name).exists()]
    if names != asked_names:
        print(script, "has no clip of", sorted(set(asked_names) - set(names)))
    matches = [pair for pair in combinations(names, 2) for _ in range(sessions)]

    def one(match):
        clips = {name: ranked_clip(script, name) for name in match}
        return {"pair": match, **compared(clips, "the same telephone exchange between a woman and a man, the man's voice differs", "the man")}
    answers = all_of(one, matches)
    heard = [a for a in answers if a["chosen"]]
    table = {name: {"won": sum(a["chosen"] == name for a in heard), "of": sum(name in a["pair"] for a in heard)} for name in names}
    table = dict(sorted(table.items(), key=lambda row: -row[1]["won"] / max(1, row[1]["of"])))
    file = RESULTS / f"ear-rank-{script}.json"
    kept(f"rank-{script}", (json.loads(file.read_text()) if file.exists() else []) + [{"table": table, "answers": answers}])
    print(script, json.dumps(table))


def staged(names, sessions=3):
    """SCRIPT/NAME... : the places where the one who answers performs instead of talking, asked in several sessions each.
    known/man-NAME or known/woman-NAME is a clip whose truth is known, real people or Live 3: what the ear names there is its
    false alarm."""
    exchanges = with_replies(load())

    def one(name):
        script = name.split("/")[0]
        known_who = name.split("/")[1].split("-")[0]
        language, who = ("English", f"the {known_who}") if script == "known" else (exchanges[script]["language"], "the man who answers")
        question = STAGED.format(language=language, who=who)
        for _ in range(TRIES):
            answer = asked(question, {"clip": ranked_clip(None, name)})
            if answer.get("heard"):
                break
        return {"candidate": name, **answer}
    answers = all_of(one, [name for name in names for _ in range(sessions)])
    file = RESULTS / "ear-staged.json"
    before = [a for a in json.loads(file.read_text()) if a["candidate"] not in names] if file.exists() else []
    kept("staged", before + answers)
    for name in names:
        mine = [a for a in answers if a["candidate"] == name and a.get("heard")]
        print(name, "places named in each read of this one clip:", [len(a["staged"]) for a in mine], "| reads without a complaint:",
              sum(a["simply_talks"] for a in mine), "of", len(mine), "| no score")


def faults(names):
    exchanges = with_replies(load())

    def one(item):
        name, script = item
        exchange = exchanges[script]
        lines = "\n".join("- " + turn["text"] for turn in exchange["turns"] if turn["who"] == "agent")
        for _ in range(TRIES):
            answer = asked(FAULTS.format(language=exchange["language"], lines=lines),
                           {"clip": ROUND / "clips" / script / f"{name}.wav"})
            if answer.get("heard"):
                break
        return {"candidate": name, "script": script, **answer}
    items = [(name, script) for script in exchanges for name in names
             if script != "swap" and (ROUND / "clips" / script / f"{name}.wav").exists()]
    answers = all_of(one, items)
    file = RESULTS / "ear-faults.json"
    before = [a for a in json.loads(file.read_text()) if (a["candidate"], a["script"]) not in items] if file.exists() else []
    kept("faults", before + answers)
    for answer in answers:
        print(answer["script"], answer["candidate"], json.dumps(answer.get("small_sounds") or answer.get("failed")),
              "|", answer.get("first_noticed"), "|", answer.get("faults"))


if __name__ == "__main__":
    asked_for = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    asked_for.add_argument("question", choices=("known", "heard", "against", "pairs", "rank", "faults", "staged"))
    asked_for.add_argument("names", nargs="*")
    asked_for = asked_for.parse_args()
    if asked_for.question in ("against", "pairs", "rank") and not gate_open():
        sys.exit("the ear did not reproduce his verdict: only `faults` and `staged` may be used")
    writable()
    if asked_for.question in ("known", "heard"):
        {"known": known, "heard": heard}[asked_for.question]()
    else:
        {"against": against, "pairs": pairs, "rank": rank, "faults": faults, "staged": staged}[asked_for.question](asked_for.names)
