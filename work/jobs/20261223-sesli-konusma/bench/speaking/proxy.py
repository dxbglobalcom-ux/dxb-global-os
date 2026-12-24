"""python proxy.py ENGINE... : what a strong recogniser understands of the saved audio, merged into results/ENGINE.json.

A proxy. It shows whether a machine understood the words, not whether they sound right; and a recogniser that knows
the word may write it correctly for a crooked reading. Runs in the asr environment, with no engine on the card.
"""
import json
import re
import sys
from pathlib import Path

from faster_whisper import WhisperModel

HERE = Path(__file__).parent
AUDIO = Path.home() / ".local/share/dxb/voice-bench-20261224/audio"
MODEL = "Systran/faster-whisper-large-v3"


def words(text):
    text = text.replace("İ", "i").lower().replace("i̇", "i")
    return re.findall(r"[^\W_]+", re.sub(r"(?<=\d)[.,](?=\d)", "", text))


def came_back(term, heard):
    """The term opens a word of what was heard; a Turkish ending may follow, and spacing does not matter."""
    wanted, heard = "".join(words(term)), words(heard)
    return any("".join(heard[i:]).startswith(wanted) for i in range(len(heard)))


def word_errors(said, heard):
    row = list(range(len(heard) + 1))
    for i, a in enumerate(said, 1):
        last, row[0] = row[0], i
        for j, b in enumerate(heard, 1):
            last, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, last + (a != b))
    return row[-1]


def judge(name, model, texts):
    def takes(item):
        for clip in sorted((AUDIO / name).glob(f"{item['id']}-*.wav")):
            segments, _ = model.transcribe(str(clip), language="tr", beam_size=5, condition_on_previous_text=False)
            yield clip.stem, " ".join(s.text.strip() for s in segments)

    english, english_lost, turkish, turkish_wrong = 0, [], 0, []
    for item in texts["mixed"]:
        for take, heard in takes(item):
            english += len(item["terms"])
            english_lost += [{"take": take, "term": t, "heard": heard}
                             for t in item["terms"] if not came_back(t, heard)]
    for item in texts["plain"]:
        readings = [words(item[k]) for k in ("text", "spoken", "written") if k in item]
        for take, heard in takes(item):
            errors, length = min((word_errors(r, words(heard)), len(r)) for r in readings)
            turkish += length
            if errors:
                turkish_wrong.append({"take": take, "wrong_words": errors, "heard": heard})
    return {
        "recogniser": MODEL,
        "english_terms": english,
        "english_terms_understood": english - len(english_lost),
        "english_percent": round(100 * (1 - len(english_lost) / english), 1),
        "turkish_words": turkish,
        "turkish_wrong_words": sum(t["wrong_words"] for t in turkish_wrong),
        "english_lost": english_lost,
        "turkish_wrong": turkish_wrong,
    }


if __name__ == "__main__":
    texts = json.loads((HERE / "sentences.json").read_text())
    model = WhisperModel(MODEL, device="cuda", compute_type="int8_float16")
    for name in sys.argv[1:]:
        file = HERE / "results" / f"{name}.json"
        results = json.loads(file.read_text())
        results["understood"] = found = judge(name, model, texts)
        file.write_text(json.dumps(results, indent=1, ensure_ascii=False) + "\n")
        print(name, f"English {found['english_terms_understood']}/{found['english_terms']}",
              f"Turkish wrong words {found['turkish_wrong_words']}/{found['turkish_words']}")
        for lost in found["english_lost"] + found["turkish_wrong"]:
            print("  ", *lost.values(), sep=" | ")
