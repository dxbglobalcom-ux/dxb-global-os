"""Gece uc: a calm original score. The night holds its breath; inside, a light pulse of cellos walks up four floors, one chord a floor; the room is almost silent; the morning opens in D major; the mark rings. Samples VSCO 2 CE (CC0)."""
import sys, re
SRC = open('/home/dxb/Videos/dxb-motion/dxb-ilk-adim-20s/audio/score.py').read(); i = SRC.index('# --- the drum of the house')
head = SRC[:i].replace("SR * 20;", "SR * 35;"); exec(compile(head, 'score-head', 'exec'))
import importlib.util
sp = importlib.util.spec_from_file_location('gplan', '/home/dxb/Videos/dxb-motion/astra-finish/times.py'); gp = importlib.util.module_from_spec(sp); sp.loader.exec_module(gp)
O = Path('/home/dxb/Videos/dxb-motion/astra-finish/stems'); M = midi
def felt(m, dur=2.6, soft=1.0):       # a soft hammer on a warm string: our quiet piano
    t = np.arange(int(dur * SR)) / SR; f = 440 * 2 ** ((m - 69) / 12); y = np.zeros((len(t), 2))
    for q in range(1, 9):
        fq = f * q * np.sqrt(1 + 4e-4 * q * q)
        if fq > 9000: break
        a = 1 / q ** (1.7 + .5 * soft); y[:, 0] += a * np.sin(2 * np.pi * fq * t + q) * np.exp(-t * (1.1 + .55 * q)); y[:, 1] += a * np.sin(2 * np.pi * fq * 1.0009 * t + q * 1.3) * np.exp(-t * (1.1 + .6 * q))
    n = filt(rng.standard_normal((len(t), 2)), 200, 1400) * np.exp(-t * 70)[:, None] * .10; y = y / np.abs(y).max() + n; return y * np.minimum(1, t / .006)[:, None]
def ring(m, dur=3.6, bright=1.0):
    t = np.arange(int(dur * SR)) / SR; f = 440 * 2 ** ((m - 69) / 12); y = np.zeros((len(t), 2))
    for q, a, d in [(1, 1, 1.0), (2.0, .34, 1.6), (2.756, .22 * bright, 2.6), (5.404, .09 * bright, 4.2)]:
        if f * q < 16000: y[:, 0] += a * np.sin(2 * np.pi * f * q * t) * np.exp(-t * d); y[:, 1] += a * np.sin(2 * np.pi * f * q * 1.0012 * t + .6) * np.exp(-t * d)
    return y * np.minimum(1, t / .004)[:, None] / np.abs(y).max()
def pad(ns, t, d, g, a=1.2, r=1.4):
    for k, n in enumerate(ns):
        m = M(n); b = 'cbsus' if m < 45 else 'vcsus' if m < 57 else 'vasus' if m < 65 else 'vnsus'; x = note(b, m, .25); step = max(1.0, len(x) / SR - 1.0); u = 0
        while u < d: L_ = min(d - u + r, len(x) / SR); strings.add(x, t + u, g, (-.5, .5, -.25, .25, 0)[k % 5], max(.3, L_ - r * .8), a if u == 0 else .6, r * .8); u += step
B4 = 60 / 76; e = B4 / 2                      # 76 beats a minute
# the night
pad(['B1', 'F#2', 'B2'], 0, gp.IN - .2, -17, 2.2); pad(['F#5'], 1.2, gp.IN - 1.8, -33, 2.5)
for k, (n, g) in enumerate([('F#4', -15), ('B4', -16), ('D5', -15), ('C#5', -17), ('A4', -17), ('F#4', -16)]): glass.add(felt(M(n)), .55 + k * 2 * B4 * .78, g, (-.3, .3)[k % 2])
u = np.arange(int(5.0 * SR)) / SR; sub.add(np.sin(2 * np.pi * 61.7 * u) * np.sin(np.pi * u / 5) ** 2, 2.6, -21)
# inside: four floors, four chords, a pulse that never pushes
fl = [(gp.IN, ['G1', 'D2', 'B2', 'D3'], ['G2', 'D3', 'B3', 'D3'], 'B4'), (gp.F9 - 1.3, ['D2', 'A2', 'F#3'], ['D3', 'A3', 'F#4', 'A3'], 'A4'), (gp.F10 - 1.35, ['A1', 'E2', 'C#3'], ['A2', 'E3', 'C#4', 'E3'], 'C#5'), (gp.F11 - 1.5, ['B1', 'F#2', 'D3'], ['B2', 'F#3', 'D4', 'F#3'], 'D5')]
ends = [q[0] for q in fl[1:]] + [gp.ROOM]
for k, ((t, ch, ar, top), t1) in enumerate(zip(fl, ends)):
    pad(ch, t, t1 - t, -17 + k * .8, .7, .9); glass.add(felt(M(top), 3), t + .1, -12); n = 0
    while t + n * e < t1 - .08: strings.add(note('vcsp' if M(ar[n % 4]) < 60 else 'vasp', M(ar[n % 4]), .3 + .05 * k + (.12 if n % 4 == 0 else 0)), t + n * e, -17 + k * .9 + (1.5 if n % 4 == 0 else 0), (-.35, .1, .4, .0)[n % 4]); n += 1
    b = np.arange(int(1.6 * SR)) / SR; sub.add(np.sin(2 * np.pi * np.cumsum(46 + 14 * np.exp(-b * 14)) / SR) * np.exp(-b * 2.6) * np.minimum(1, b / .01), t, -15)
# his room: almost nothing, then the light comes
t0, t1 = gp.ROOM, gp.DAWN[1]; pad(['G2', 'D3', 'B3'], t0, 1.9, -23, .5, 1.6); glass.add(felt(M('D5'), 3.4), t0 + .25, -15); glass.add(felt(M('B4'), 3.4), t0 + 1.25, -17); strings.add(note('vntr', M('A5'), .1), t0 + .8, -35, .2, gp.DAWN[1] - t0 - .8, 1.2, .5)
tm = (gp.DAWN[0] + gp.DAWN[1]) / 2; pad(['D2', 'A2', 'F#3', 'A3', 'D4'], tm - .3, gp.MARK - tm + .2, -15, 1.3, .8); pad(['F#5', 'A5'], tm + .2, gp.MARK - tm - .4, -27, 1.4, .8)
for k, (n, g) in enumerate([('D4', -14), ('F#4', -14), ('A4', -13), ('D5', -12), ('E5', -14), ('F#5', -13)]): glass.add(felt(M(n), 3), tm + .1 + k * e, g, (-.35, -.1, .15, .35)[k % 4])
for n, g in (('D3', -21), ('A3', -23)): brass.add(note('hnsus', M(n), .25), tm + .8, g, .3, gp.MARK - tm - 1.2, 1.0, .7)
# the mark
b = np.arange(int(2.2 * SR)) / SR; sub.add(np.sin(2 * np.pi * np.cumsum(36.7 + 24 * np.exp(-b * 12)) / SR) * np.exp(-b * 1.7) * np.minimum(1, b / .006), gp.MARK, -8); pad(['D2', 'A2', 'D3', 'F#3', 'A3'], gp.MARK, 3.25, -14, .05, .8)
for k, (n, g) in enumerate([('D4', -15), ('A4', -15), ('D5', -16), ('F#5', -17), ('A5', -20)]): glass.add(ring(M(n), 4), gp.MARK + k * .06, g, (-.4, .4, 0, .2, -.2)[k]); glass.add(felt(M(n) - 12, 3), gp.MARK + k * .06, g + 2)
def hall(rt=2.6, pre=.028):
    n = int(rt * 1.25 * SR); t = np.arange(n) / SR; h = np.zeros((n, 2))
    for lo, hi, k in ((60, 250, 1.0), (250, 1000, .92), (1000, 3500, .72), (3500, 9000, .4)): h += filt(rng.standard_normal((n, 2)), lo, hi) * np.exp(-6.9 * t / (rt * k))[:, None]
    h = np.concatenate([np.zeros((int(pre * SR), 2)), h]); return h / np.sqrt((h ** 2).sum(0).mean())
H = hall(); wet = lambda b, w, lo=150: b.x + w * np.stack([fftconvolve(filt(b.x[:, c], lo), H[:, c])[:len(b.x)] for c in (0, 1)], 1)
fade = np.ones(L); fade[-int(.5 * SR):] = np.linspace(1, 0, int(.5 * SR)) ** 1.5; tot = 0
for k, x in dict(strings=wet(strings, .32), brass=wet(brass, .35), glass=wet(glass, .42, 200), sub=sub.x).items(): x = x[:L] * fade[:, None] * .5; tot = tot + x; sf.write(O / f'{k}.wav', x, SR, subtype='FLOAT')
print('peak %.1f' % (20 * np.log10(np.abs(tot).max()))); sf.write(O.parent / 'music.wav', tot / max(1, np.abs(tot).max() * 1.05), SR, subtype='PCM_24')
for a in range(0, 35, 2): print(a, '%.0f' % (20 * np.log10(np.sqrt((tot[a * SR:(a + 2) * SR] ** 2).mean()) + 1e-9)), end=' | ')
