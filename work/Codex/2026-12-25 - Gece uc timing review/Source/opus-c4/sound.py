"""C4 sound, 45 s. The film's own score played again on a longer plan, and the original Breeze takes at their original pitch and pace.
music.wav <- astra-finish/score.py (own composition, CC0 samples)   mix.wav, voice.wav <- astra-c2-en/breeze edit values"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
import dsp
import soundfile as sf
ROOT = Path(__file__).resolve().parent; SR = 48000; N = 45 * SR; SHIFT = 10.0
C2 = ROOT.parent / 'astra-c2-en'


def score():
    s = (ROOT.parent / 'astra-finish/score.py').read_text()
    def sw(a, b, n=1):
        nonlocal s
        assert s.count(a) == n, (s.count(a), a); s = s.replace(a, b)
    (ROOT / 'stems').mkdir(exist_ok=True)
    sw('"SR * 35;"', '"SR * 45;"'); sw("O = Path('/home/dxb/Videos/dxb-motion/astra-finish/stems')", f"O = Path({str(ROOT / 'stems')!r})")
    sw("sp.loader.exec_module(gp)", f"sp.loader.exec_module(gp); gp.ROOM += {SHIFT}; gp.MARK += {SHIFT}; gp.DAWN = tuple(q + {SHIFT} for q in gp.DAWN)")
    # four rooms, two bars of harmony in each: the old chord, then the one that leans toward the next door
    i = s.index('fl = [('); j = s.index('\n', i)
    s = s[:i] + """fl = [(7.6, ['G1', 'D2', 'B2', 'D3'], ['G2', 'D3', 'B3', 'D3'], 'B4'), (10.8, ['E2', 'B2', 'G3'], ['E2', 'B2', 'G3', 'B2'], 'G4'),
      (14.0, ['D2', 'A2', 'F#3'], ['D3', 'A3', 'F#4', 'A3'], 'A4'), (17.5, ['B1', 'F#2', 'D3'], ['B2', 'F#3', 'D4', 'F#3'], 'F#4'),
      (21.0, ['A1', 'E2', 'C#3'], ['A2', 'E3', 'C#4', 'E3'], 'C#5'), (24.25, ['F#2', 'C#3', 'A3'], ['F#2', 'C#3', 'A3', 'C#3'], 'E5'),
      (28.0, ['B1', 'F#2', 'D3'], ['B2', 'F#3', 'D4', 'F#3'], 'D5'), (30.6, ['G1', 'D2', 'B2', 'D3'], ['G2', 'D3', 'B3', 'D3'], 'B4')]""" + s[j:]
    sw("for k, ((t, ch, ar, top), t1) in enumerate(zip(fl, ends)):", "for k, ((t, ch, ar, top), t1) in [(q * .5, v) for q, v in enumerate(zip(fl, ends))]:")
    sw("+ .05 * k + (.12", "+ .05 * k + (.12");
    # small answers to the picture: the lamp resolves, the light comes on, the first order lands
    sw("# his room: almost nothing", "for t, ns, g in ((12.75, ('D5', 'G5'), -21), (24.25, ('A4', 'C#5'), -20), (31.36, ('D5', 'F#5', 'B5'), -18)):\n    for q, n in enumerate(ns): glass.add(ring(M(n), 3.2, .6), t + q * .09, g - q, (-.25, .25, 0)[q])\nfor t, n in ((9.3, 'D5'), (12.0, 'G4'), (15.7, 'F#4'), (19.2, 'D5'), (22.6, 'A4'), (26.0, 'C#5'), (29.3, 'F#4')): glass.add(felt(M(n), 3), t, -17, .2)\n# his room: almost nothing")
    sw("range(0, 35, 2)", "range(0, 45, 2)")
    exec(compile(s, 'score', 'exec'), {'__name__': 'score'}); print()


def ff(x, flt):
    return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-f', 'f32le', '-ar', '48000', '-ac', '1', '-i', '-', '-af', flt, '-f', 'f32le', '-'], input=x.astype('f').tobytes(), capture_output=True, check=True).stdout, 'f').astype(float)


def mix():
    from scipy.ndimage import uniform_filter1d
    from scipy.signal import fftconvolve, resample_poly
    raw, r = sf.read(C2 / 'voice/breeze.wav', always_2d=True); raw = resample_poly(raw.mean(1), SR, r)
    edits = json.load(open(C2 / 'breeze/edits.json'))['Breeze']
    # opening and closing keep their own picture; the third thought sits on the drawing, the fourth over the crews
    place = [edits[0][3], edits[1][3], 9.05, 21.95, edits[4][3] + SHIFT, edits[5][3] + SHIFT]
    v = np.zeros(N)
    for (_, a, b, _, speed), pos in zip(edits, place):
        x = raw[int(SR * a):int(SR * b)].copy(); x = ff(np.pad(x, (0, 4320)), f'atempo={speed}')      # same gentle pace as the approved mix, pitch untouched
        rms = np.sqrt(np.maximum(0, uniform_filter1d(x * x, 2400))); x *= .143 / np.percentile(rms, 81)
        x[:480] *= np.linspace(0, 1, 480); x[-2160:] *= np.linspace(1, 0, 2160) ** 1.4; m = round(pos * SR); v[m:m + len(x)] += x; print('voice', round(pos, 2), '->', round(pos + len(x) / SR, 2))
    v = ff(v, 'highpass=f=49,equalizer=f=232:t=q:w=1.15:g=-1.4,equalizer=f=3650:t=q:w=.9:g=1.2,treble=g=1.5:f=8600,deesser=i=0.11:m=0.4:f=0.5,acompressor=threshold=0.145:ratio=2:attack=13:release=126:makeup=1.2,alimiter=limit=0.83:level=0:latency=1')
    v = np.pad(v[:N], (0, max(0, N - len(v)))); e = np.sqrt(np.maximum(0, uniform_filter1d(v ** 2, 3360))); k = np.hanning(24001); duck = np.minimum(1, fftconvolve(np.minimum(1, e / .029), k / k.sum(), 'same') * 1.52)
    mu, r = sf.read(ROOT / 'music.wav'); assert r == SR and len(mu) == N
    t = v[:, None] + mu * 10 ** ((-1.4 - duck[:, None] * 7.2) / 20)
    sf.write(ROOT / 'voice.wav', v, SR, subtype='PCM_24'); sf.write(ROOT / 'mix.wav', t / max(1, np.abs(t).max() * 1.04), SR, subtype='PCM_24')


if __name__ == '__main__':
    if 'score' in sys.argv: score()
    mix()
