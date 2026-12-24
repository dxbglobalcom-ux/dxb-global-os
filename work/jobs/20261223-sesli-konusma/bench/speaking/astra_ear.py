"""python astra_ear.py LABEL VOICE... [--sentences ID...] : a second ear on the saved audio, before his.

GPT-6.3 Astra hears each clip alone, in a fresh session, in a folder that holds nothing but `clip.mp3`: it is told
neither the voice nor the text. It writes down what it heard and scores the voice. Whether it heard at all is not
taken on trust: its transcript is compared with the text the engine was given, and every command it ran is read for
anything other than the clip. Numbers: results/astra-ear-LABEL.json. A machine's ear, not his.
"""
import argparse
import difflib
import json
import re
import secrets
import statistics
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).parent
BENCH = Path.home() / ".local/share/dxb/voice-bench-20261224"
ASTRA = ["codex", "exec", "-m", "gpt-6.3-astra", "--effort", "low", "--skip-git-repo-check", "-s", "read-only"]
AT_ONCE = 4
GIVE_UP_S = 420
MAY_RUN = re.compile(r"^(ls|ffprobe|ffmpeg|base64|file|sox|soxi)$")  # what a listener needs; anything else is read by the lead

ASK = """Listen to clip.mp3 in this folder with your own hearing. Do not run a transcription or speech-recognition
program and do not open any other file: the test is what you yourself hear. You may listen more than once, slowed too.

The clip is one sentence from a candidate voice for a company's telephone assistant in Turkey. Its callers are Turkish
professionals who use English technical words inside Turkish sentences and say them the English way, as an educated
Turkish speaker does (not letter by letter by Turkish spelling).

Answer with one JSON object and nothing else:
{"heard": true or false (false if you cannot hear audio here),
 "transcript": "exactly what is said, in the language spoken, numbers as words",
 "voice": "man" or "woman",
 "english_words": [{"word": "the English word", "sounded_like": "how it sounded, in Turkish spelling",
                    "verdict": "english" or "turkish-reading" or "wrong"}],
 "turkish": 1-10 (pronunciation and stress of the Turkish; 10 = a native newsreader),
 "natural": 1-10 (10 = you would take it for a person on the phone; 1 = plainly a machine),
 "faults": ["each audible fault: click, hole, metallic ring, swallowed syllable, wrong stress, odd pause ..."],
 "note": "one sentence, the thing a listener would notice first"}"""


def words(text):
    return re.findall(r"\w+", text.replace("I", "ı").replace("İ", "i").lower())


def hear(clip, folder):
    """One fresh session on one clip; the parsed answer, with what the session ran."""
    folder.mkdir(parents=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-i", clip, "-ac", "1", "-b:a", "48k", "-map_metadata", "-1",
                    folder / "clip.mp3"], check=True)
    try:
        log = subprocess.run([*ASTRA, "-C", folder, "-o", folder / "answer.txt", ASK], stdin=subprocess.DEVNULL,
                             capture_output=True, text=True, timeout=GIVE_UP_S)
    except subprocess.TimeoutExpired:
        return {"failed": f"no answer in {GIVE_UP_S} s"}
    (folder / "run.log").write_text(log.stdout + log.stderr)
    ran = re.findall(r"^/bin/bash -lc (.+) in /", log.stdout + log.stderr, re.M)
    programs = {p for command in ran for p in re.findall(r"(?:^['\"]?|[|;&]\s*)([\w./-]+)", command)}
    answer = folder / "answer.txt"
    found = re.search(r"\{.*\}", answer.read_text() if answer.exists() else "", re.S)
    try:
        heard = json.loads(found[0])
    except (TypeError, json.JSONDecodeError):
        return {"failed": "no JSON answer", "ran": ran}
    return {**heard, "ran": len(ran), "ran_beside_listening": sorted(p for p in programs if not MAY_RUN.match(p))}


def summary(answers, texts):
    """Per voice, over the clips that were heard."""
    table = {}
    for voice in dict.fromkeys(a["voice_under_test"] for a in answers):
        mine = [a for a in answers if a["voice_under_test"] == voice]
        heard = [a for a in mine if a.get("heard")]
        english = [w.get("verdict") for a in heard for w in a.get("english_words", [])]
        table[voice] = {
            "clips": len(mine),
            "heard": len(heard),
            "transcript_match": round(statistics.mean(
                difflib.SequenceMatcher(None, words(a["transcript"]), words(texts[a["sentence"]])).ratio()
                for a in heard), 3) if heard else None,
            "natural": round(statistics.mean(a["natural"] for a in heard), 2) if heard else None,
            "turkish": round(statistics.mean(a["turkish"] for a in heard), 2) if heard else None,
            "english_words": {v: english.count(v) for v in ("english", "turkish-reading", "wrong")},
            "faults": sum(len(a.get("faults", [])) for a in heard),
            "ran_beside_listening": sorted({p for a in mine for p in a.get("ran_beside_listening", [])}),
        }
    return table


def main():
    asked = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    asked.add_argument("label")
    asked.add_argument("voices", nargs="+")
    asked.add_argument("--sentences", nargs="+")
    asked = asked.parse_args()
    listed = json.loads((HERE / "sentences.json").read_text())
    texts = {s["id"]: s.get("spoken", s["text"]) for s in listed["plain"] + listed["mixed"]}
    clips = [(voice, sentence) for voice in asked.voices for sentence in asked.sentences or listed["listening"]]
    room = BENCH / "astra-ear" / asked.label

    def one(clip):
        voice, sentence = clip
        answer = hear(BENCH / "audio" / voice / f"{sentence}-1.wav", room / secrets.token_hex(4))
        return {"voice_under_test": voice, "sentence": sentence, "given": texts[sentence], **answer}

    with ThreadPoolExecutor(AT_ONCE) as pool:
        answers = list(pool.map(one, clips))
    table = summary(answers, texts)
    out = HERE / "results" / f"astra-ear-{asked.label}.json"
    out.write_text(json.dumps({"summary": table, "answers": answers}, indent=1, ensure_ascii=False) + "\n")
    for voice, row in table.items():
        print(voice, json.dumps(row, ensure_ascii=False))
    print("failed:", [(a["voice_under_test"], a["sentence"], a["failed"]) for a in answers if "failed" in a])
    print("written:", out)


if __name__ == "__main__":
    main()
