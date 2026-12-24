"""python table.py ENGINE... : the measured numbers of these engines as Markdown rows, read from results/."""
import json
import sys
from pathlib import Path

COLUMNS = [
    ("First sound, clause (ms): median / P90 / worst", lambda r: trio(r["clause"]["first_sound_ms"])),
    ("the same after 4 s of quiet", lambda r: trio(r["rested"]["first_sound_ms"])),
    ("the same, full sentence", lambda r: trio(r["sentence"]["first_sound_ms"])),
    ("Heard, clause (ms): median / P90 / worst", lambda r: trio(r["clause"]["heard_ms"])),
    ("Cold: ready (s) / very first sound (ms)", lambda r: f"{r['start']['ready_s']} / {r['start']['very_first_sound_ms']:.0f}"),
    ("Speed (× real time): median / slowest", lambda r: "{speed_x_real_time} / {speed_x_real_time_slowest}".format(**r["sentence"])),
    ("Starved runs (of 60)", lambda r: r["clause"]["starved_runs"] + r["sentence"]["starved_runs"]),
    ("Card memory, warm (MiB)", lambda r: r["memory"]["card_mib"]),
    ("RAM, warm (MiB)", lambda r: r["memory"]["ram_mib"]),
    ("Growth over the hang-ups, card / RAM (MiB)", lambda r: growth(r["interrupt"])),
    ("Runaways", lambda r: "{runaways} of {watched_drops}".format(**r["interrupt"])),
    ("Free after a hang-up (ms): median / P90 / worst", lambda r: trio(r["interrupt"]["freed_ms"])),
    ("Next first sound after a hang-up (ms)", lambda r: trio(r["interrupt"]["next_first_sound_ms"])),
    ("Babbled answers", lambda r: "{babbled_answers} of {followed_drops}".format(**r["interrupt"])),
    ("English terms understood (proxy)", lambda r: "{english_terms_understood}/{english_terms} = {english_percent} %".format(**r["understood"])),
    ("Turkish words misunderstood (proxy)", lambda r: "{turkish_wrong_words}/{turkish_words}".format(**r["understood"])),
]


def trio(spread):
    return " / ".join("–" if spread[k] is None else f"{spread[k]:.0f}" for k in ("median", "p90", "worst"))


def growth(found):
    before, after = found["memory_before"], found["memory_after"]
    return " / ".join(f"{after[k] - before[k]:+d}" for k in ("card_mib", "ram_mib"))


def cell(read, results):
    try:
        return str(read(results))
    except KeyError:
        return "not measured"


names = sys.argv[1:]
results = [json.loads((Path(__file__).parent / "results" / f"{name}.json").read_text()) for name in names]
for r in results:
    if "interrupt_few" in r:
        r["interrupt"] = r["interrupt_few"]
print("| |", " | ".join(names), "|\n|---|" + "---|" * len(names))
for title, read in COLUMNS:
    print(f"| {title} |", " | ".join(cell(read, r) for r in results), "|")
