#!/usr/bin/env python3
"""Offline prosody/recording measurement and take gate. numpy + ffmpeg only.

measure_voice.py FILE...                         -> metrics as JSON
measure_voice.py --gate treatment.json TAKE...   -> PASS/FAIL per take

It measures acoustics. It does not judge naturalness or pronunciation.
"""
import json
import subprocess
import sys

import numpy as np

SR = 16000
HOP = 160   # 10 ms
WIN = 640   # 40 ms


def load(path, sr=SR):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
        check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def frames(x):
    x = np.pad(x, (WIN // 2, WIN // 2))
    n = 1 + (len(x) - WIN) // HOP
    return x[np.arange(WIN)[None, :] + HOP * np.arange(n)[:, None]]


def pitch(fr, voiced_energy, lo=65, hi=350):
    """Window-normalised autocorrelation, earliest strong peak, 5-point median."""
    w = np.hanning(WIN)
    size = 2 * WIN
    spec = np.fft.rfft((fr - fr.mean(1, keepdims=True)) * w, size)
    ac = np.fft.irfft(np.abs(spec) ** 2, size)[:, :WIN]
    wac = np.fft.irfft(np.abs(np.fft.rfft(w, size)) ** 2, size)[:WIN]
    ac = ac / (ac[:, :1] + 1e-12) / (wac / wac[0] + 1e-3)
    a, b = SR // hi, SR // lo
    f0 = np.full(len(fr), np.nan)
    for i in np.flatnonzero(voiced_energy):
        r = ac[i, a - 1:b + 2]
        peaks = np.flatnonzero((r[1:-1] >= r[:-2]) & (r[1:-1] > r[2:])) + 1
        if not len(peaks) or r[peaks].max() < 0.55:
            continue
        k = peaks[np.flatnonzero(r[peaks] >= 0.88 * r[peaks].max())[0]]
        den = r[k - 1] - 2 * r[k] + r[k + 1]
        f0[i] = SR / (k + a - 1 + (0.5 * (r[k - 1] - r[k + 1]) / den if den else 0))
    out = f0.copy()
    for i in np.flatnonzero(~np.isnan(f0)):
        v = f0[max(0, i - 2):i + 3]
        v = v[~np.isnan(v)]
        out[i] = np.median(v) if len(v) >= 3 else np.nan
    return out


def runs(mask):
    d = np.diff(np.r_[0, mask.astype(int), 0])
    return list(zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1)))


def measure(path):
    x = load(path)
    fr = frames(x)
    db = 10 * np.log10((fr ** 2).mean(1) + 1e-12)
    top = np.percentile(db, 95)
    speech = db > top - 25
    for a, b in runs(~speech):          # gaps under 150 ms are consonants
        if b - a < 15 and a > 0 and b < len(speech):
            speech[a:b] = True
    seg = [(a, b) for a, b in runs(speech) if b - a >= 8]
    if not seg:
        return {"file": path, "error": "no speech"}
    start, end = seg[0][0], seg[-1][1]
    gaps = [(q[0] - p[1]) / 100 for p, q in zip(seg, seg[1:])]
    f0 = pitch(fr, db > top - 25)
    v = f0[~np.isnan(f0)]
    med = float(np.median(v))
    st = 12 * np.log2(f0 / med)
    vs = st[~np.isnan(st)]
    phrase = [p for p in seg if np.sum(~np.isnan(st[p[0]:p[1]])) >= 15]
    phrase_med = [float(np.nanmedian(st[a:b])) for a, b in phrase]
    phrase_rng = [float(np.nanpercentile(st[a:b], 95) - np.nanpercentile(st[a:b], 5)) for a, b in phrase]
    # syllable-like nuclei: peaks in smoothed 300-3000 Hz energy
    sp = np.abs(np.fft.rfft(fr * np.hanning(WIN))) ** 2
    hz = np.fft.rfftfreq(WIN, 1 / SR)
    e = 10 * np.log10(sp[:, (hz > 300) & (hz < 3000)].sum(1) + 1e-9)
    k = np.hanning(9)
    e = np.convolve(e, k / k.sum(), "same")
    nuclei, valley = [], e[start]
    for i in range(start + 1, end - 1):
        valley = min(valley, e[i])
        if e[i] >= e[i - 1] and e[i] > e[i + 1] and e[i] > e[start:end].max() - 25 and e[i] - valley > 2:
            nuclei.append(i)
            valley = e[i]
    ioi = np.diff(nuclei) / 100
    ioi = ioi[ioi < 0.45]
    talk = sum(b - a for a, b in seg) / 100
    hi = load(path, 48000)
    n = len(hi) // 4096
    ps = (np.abs(np.fft.rfft(hi[:n * 4096].reshape(n, 4096) * np.hanning(4096))) ** 2).mean(0)
    cum = np.cumsum(ps) / ps.sum()
    fq = np.fft.rfftfreq(4096, 1 / 48000)
    band = lambda a, b: float(10 * np.log10(ps[(fq >= a) & (fq < b)].sum() / ps.sum() + 1e-15))
    sil = db[start:end][~speech[start:end]]
    r = lambda z, d=2: round(float(z), d)
    return {
        "file": path, "duration_s": r(len(x) / SR), "speech_span_s": r((end - start) / 100),
        "lead_s": r(start / 100), "tail_s": r(len(x) / SR - end / 100),
        "pauses_s": [r(g) for g in gaps], "pause_share": r(sum(gaps) / ((end - start) / 100)),
        "f0_median_hz": r(med, 1), "f0_sd_st": r(vs.std()),
        "f0_range_p5_p95_st": r(np.percentile(vs, 95) - np.percentile(vs, 5)),
        "phrase_register_sd_st": r(np.std(phrase_med)) if len(phrase_med) > 1 else None,
        "phrase_range_median_st": r(np.median(phrase_rng)),
        "nuclei_per_s_talk": r(len(nuclei) / talk),
        "nuclei_interval_cv": r(ioi.std() / ioi.mean()) if len(ioi) > 3 else None,
        "speech_level_sd_db": r(db[speech].std()),
        "gap_floor_rel_db": r(np.median(sil) - top, 1) if len(sil) else None,
        "bandwidth_99_9_hz": r(fq[np.searchsorted(cum, 0.999)], 0),
        "band_5k_10k_db": r(band(5000, 10000), 1), "band_10k_20k_db": r(band(10000, 20000), 1),
        "voiced_share": r(np.mean(~np.isnan(f0[start:end]))),
        "longest_breath_group_s": r(max(b - a for a, b in seg) / 100),
        "longest_pause_s": r(max(gaps)) if gaps else 0.0,
        "digital_zero_share": r(np.mean(hi[int(start * 480):int(end * 480)] == 0), 3),
        "clipped_samples": int((np.abs(hi) >= 0.999).sum()),
    }


def gate(path, treatment):
    m = measure(path)
    if "error" in m:
        return {"file": path, "verdict": "FAIL", "failed": [m["error"]]}
    checks = {}
    for key, (lo, hi) in treatment["acoustic_gate"]["limits"].items():
        val = m.get(key)
        checks[key] = {"value": val, "limits": [lo, hi],
                       "ok": val is not None and (lo is None or val >= lo) and (hi is None or val <= hi)}
    bad = [c for c, d in checks.items() if not d["ok"]]
    return {"file": path, "verdict": "FAIL" if bad else "PASS", "failed": bad, "checks": checks}


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["--gate"]:
        with open(args[1], encoding="utf-8") as fh:
            t = json.load(fh)
        res = [gate(p, t) for p in args[2:]]
        print(json.dumps(res, ensure_ascii=False, indent=1))
        sys.exit(any(z["verdict"] == "FAIL" for z in res))
    print(json.dumps([measure(p) for p in args], ensure_ascii=False, indent=1))
