#!/usr/bin/env python3
"""assemble.py treatment.json BODY TAG OUT.wav  - join body and English tag, master, check duration."""
import json, re, subprocess, sys
import numpy as np
import measure_voice as m
SR = 48000

def lufs(path):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True, check=True).stderr.split("Summary:")[1]
    return float(re.search(r"I:\s+(-?[\d.]+)", e)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", e)[1])

def trimmed(path):
    r = m.measure(path); x = m.load(path, SR)
    a, b = max(0, r["lead_s"] - .06), min(r["duration_s"], r["duration_s"] - r["tail_s"] + .12)
    x = x[int(a * SR):int(b * SR)].copy(); f = int(.01 * SR)
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    return x

treatment, body, tag, out = sys.argv[1:5]
t = json.load(open(treatment, encoding="utf-8")); a = t["assembly"]
b, g = trimmed(body), trimmed(tag)
g *= 10 ** ((lufs(body)[0] - lufs(tag)[0]) / 20)               # tag at body level
gap = int((a["body_to_tag_gap_s"] - .18) * SR)                  # .18 s is kept inside the trims
mix = np.r_[np.zeros(int(.2 * SR)), b, np.zeros(gap), g, np.zeros(int(.4 * SR))]
mix += np.random.default_rng(0).normal(0, 10 ** (-72 / 20), len(mix))   # no digital-black holes
def write(x):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s24le", out],
                   input=x.astype("<f8").tobytes(), check=True)
mix *= .5 / np.abs(mix).max(); write(mix)
i, p = lufs(out)
gain = min(a["loudness_lufs"] - i, a["true_peak_dbtp"] - p)     # linear gain only, no limiter
write(mix * 10 ** (gain / 20)); i, p = lufs(out)
d = len(mix) / SR; lo, hi = t["target_duration_s"]
print(json.dumps({"out": out, "duration_s": round(d, 2), "lufs": i, "true_peak_dbtp": p, "peak_limited": i < a["loudness_lufs"] - .5, "duration_ok": lo <= d <= hi}))
sys.exit(not lo <= d <= hi)
