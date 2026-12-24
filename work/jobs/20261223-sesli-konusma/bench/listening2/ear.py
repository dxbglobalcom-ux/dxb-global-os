"""The machine ear (GPT-6.3 Astra, effort low): a fresh session per question, told nothing of what it hears.

python ear.py known              does it reproduce the CEO's verdict on the first set: B and D above A and C?
python ear.py pairs NAME...      each candidate against the Live 3 recording: same words, same caller, same line
python ear.py rank SCRIPT NAME... the candidates of one language against each other: the same exchange, every pair
python ear.py faults NAME...     what is audibly wrong in each clip, and how every small sound came out; no score

The pass line of `known` was set before its first run: 18 of the 24 pairs right (chance: 1 in 90), and no voice pair of
the four right in fewer than 3 of its 6. The first run left five pairs unheard and failed by that (ear-known-first-run.json);
since then an unheard pair is asked again, a heard one never. If it fails, `pairs` and `rank` say nothing and only `faults` may be used. A machine's ear.
"""
import argparse
import json
import random
import re
import secrets
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from itertools import combinations
from pathlib import Path

from exchanges import load
from paths import BENCH, ROUND

HERE = Path(__file__).parent
RESULTS = HERE / "results"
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


def asked(question, clips):
    """One fresh session in a folder that holds only the clips ({name: path}); its parsed JSON answer, or why there is none."""
    folder = ROUND / "ear" / secrets.token_hex(5)
    folder.mkdir(parents=True)
    for name, path in clips.items():
        subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-b:a", "96k", "-map_metadata", "-1",
                        folder / f"{name}.mp3"], check=True)
    try:
        log = subprocess.run([*ASTRA, "-C", folder, "-o", folder / "answer.txt", question], stdin=subprocess.DEVNULL,
                             capture_output=True, text=True, timeout=GIVE_UP_S)
    except subprocess.TimeoutExpired:
        return {"failed": f"no answer in {GIVE_UP_S} s"}
    (folder / "run.log").write_text(log.stdout + log.stderr)
    found = re.search(r"\{.*\}", (folder / "answer.txt").read_text() if (folder / "answer.txt").exists() else "", re.S)
    try:
        return {**json.loads(found[0]), "session": folder.name}
    except (TypeError, json.JSONDecodeError):
        return {"failed": "no JSON answer", "session": folder.name}


def compared(pair, what, who):
    """The two clips of a pair ({name: path}) in an order drawn by lot; the name chosen, None if both were never heard."""
    for tried in range(1, TRIES + 1):
        names = random.SystemRandom().sample(list(pair), 2)
        answer = asked(WHICH.format(what=what, who=who), dict(zip(("one", "two"), (pair[n] for n in names)))) | {"tries": tried}
        heard = answer.get("heard_both") and answer.get("more_human") in ("one", "two")
        if heard:
            break
    return {"order": names, "chosen": names[answer["more_human"] == "two"] if heard else None, **answer}


def all_of(work, items):
    with ThreadPoolExecutor(AT_ONCE) as pool:
        return list(pool.map(work, items))


def kept(name, found):
    RESULTS.mkdir(exist_ok=True)
    (RESULTS / f"ear-{name}.json").write_text(json.dumps(found, indent=1, ensure_ascii=False) + "\n")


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


def faults(names):
    exchanges = load()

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
    asked_for.add_argument("question", choices=("known", "pairs", "rank", "faults"))
    asked_for.add_argument("names", nargs="*")
    asked_for = asked_for.parse_args()
    if asked_for.question == "known":
        known()
    elif asked_for.question in ("pairs", "rank") and not json.loads((RESULTS / "ear-known.json").read_text())["passes"]:
        sys.exit("the ear did not reproduce his verdict: only `faults` may be used")
    else:
        {"pairs": pairs, "rank": rank, "faults": faults}[asked_for.question](asked_for.names)
