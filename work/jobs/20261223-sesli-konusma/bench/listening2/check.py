"""python check.py : is every clip of key.json there, in its words, without a fault, and as loud as the others?

Words and faults are those hear.py found in the very takes the clip is made of. Exit code 1 and the reasons if not. The
report is kept in results/ of the round, except for a round that is over: that is only printed.
"""
import json
import sys
from pathlib import Path

import soundfile as sf
from assemble import LUFS
from listening import loudness

from exchanges import load, with_replies
from paths import OVER, RESULTS, ROUND, keep, writable
from takes import plain

WORDS_MATCH = 0.9  # of the letters of a line; under it the line is read out in the report
SPREAD_LU = 1.0


def line_reports(clip, about, exchange):
    """(problems, what was written where a small sound is meant) of the takes in one clip."""
    name, script = Path(clip).stem, Path(clip).parent.name.removesuffix("-line")
    heard = json.loads((ROUND / "turns" / name / "heard.json").read_text())
    problems, sounds = [], {}
    for turn in (t for t in exchange["turns"] if t["id"] in about["takes"]):
        found = heard[f"{exchange.get('takes_of', script)}/{turn['id']}-{about['takes'][turn['id']]}"]
        problems += [f"{turn['id']}: {fault}" for fault in found["faults"]]
        if plain(turn["text"], exchange["code"]) and found["match"] < WORDS_MATCH:
            problems.append(f"{turn['id']}: words {found['match']}: {found['written_down']}")
        if "sound" in turn:
            sounds[turn["sound"]] = found["written_down"]
    return problems, sounds


def main():
    exchanges = with_replies(load())
    key = json.loads((ROUND / "key.json").read_text())
    report = {}
    for clip, about in key.items():
        lufs, peak = loudness(ROUND / clip)
        problems = [] if abs(lufs - LUFS) <= SPREAD_LU / 2 else [f"loudness {lufs}"]
        problems += [f"peak {peak} dB"] if peak > -0.5 else []
        sounds = {}
        if "takes" in about:
            found, sounds = line_reports(clip, about, exchanges[Path(clip).parent.name.removesuffix("-line")])
            problems += found
        report[clip] = {"seconds": round(sf.info(ROUND / clip).duration, 1), "lufs": lufs, "peak_db": peak,
                        "problems": problems, "written_where_a_sound_is_meant": sounds}
    levels = [r["lufs"] for r in report.values()]
    if ROUND not in OVER:
        writable()
        keep(RESULTS / "check.json", (json.dumps(report, indent=1, ensure_ascii=False) + "\n").encode())
    for clip, r in report.items():
        print(clip, r["seconds"], "s", r["lufs"], "LUFS", r["peak_db"], "dB", "OK" if not r["problems"] else r["problems"])
    bad = sum(bool(r["problems"]) for r in report.values())
    print(len(report), "clips, loudness from", min(levels), "to", max(levels), "LUFS,", bad, "with a problem")
    return bool(bad) or max(levels) - min(levels) > SPREAD_LU


if __name__ == "__main__":
    sys.exit(main())
