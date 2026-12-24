"""hear.py CANDIDATE... : what a recogniser writes down of every take, and each take's audible faults -> turns/CANDIDATE/heard.json

Whisper large-v3 on the card, or on the processor with HEAR_ON=cpu while an engine fills the
card; run it in the asr environment (bin/asr.sh of the bench). Takes already heard are kept.
"""
import json
import os
import sys
from pathlib import Path

import soundfile as sf
from faster_whisper import WhisperModel

from exchanges import load
from paths import ROUND, writable
from takes import faults, match, speaks


def heard(model, path, text, language):
    samples, rate = sf.read(path, dtype="float32")
    silent = faults(samples, rate, 0)
    if not speaks(silent):  # a recogniser writes words down of silence too
        return {"written_down": "", "words": [], "match": 0.0, **silent}
    segments = list(model.transcribe(str(path), language=language, beam_size=5, word_timestamps=True,
                                     condition_on_previous_text=False)[0])
    words = [word for segment in segments for word in segment.words]
    written_down = " ".join(s.text.strip() for s in segments)
    return {"written_down": written_down,
            "words": [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in words],
            "match": match(text, written_down, language),
            **faults(samples, rate, words[-1].end if words else 0, ends_in_sound=text.endswith("}"))}


def main(names):
    writable()
    exchanges = load()
    where = {"device": "cpu", "compute_type": "int8", "cpu_threads": 12} if os.environ.get("HEAR_ON") == "cpu" else {
        "device": "cuda", "compute_type": "int8_float16"}
    model = WhisperModel("Systran/faster-whisper-large-v3", **where)
    for name in names:
        file = ROUND / "turns" / name / "heard.json"
        known = json.loads(file.read_text()) if file.exists() else {}
        for script, exchange in exchanges.items():
            for turn in exchange["turns"]:
                for path in sorted((ROUND / "turns" / name / script).glob(f"{turn['id']}-*.wav")):
                    key = f"{script}/{path.stem}"
                    if key not in known:
                        known[key] = heard(model, path, turn["text"], exchange["code"])
                        print(name, key, known[key]["match"], known[key]["to_s"], known[key]["faults"],
                              known[key]["written_down"], flush=True)
        file.write_text(json.dumps(known, indent=1, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main(sys.argv[1:])
