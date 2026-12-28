"""mix.py: the sound of 'Aramızda Kalsın', 30 s, every sound on its second of the script. Missing files are named and skipped."""
import subprocess, sys
from pathlib import Path
import numpy as np
T = Path(__file__).resolve().parent; R = T/'raw'; SR = 48000; out = np.zeros((30*SR, 2)); lost = []
def take(name, a=0, b=None):
    f = R/f'{name}.mp3'
    if not f.exists(): lost.append(name); return np.zeros(SR)
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    return x[int(a*SR):None if b is None else int(b*SR)].copy()
def soft(x, i=.005, o=.03):                                 # no clicks at the ends
    n, m = int(i*SR), int(o*SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n)[:len(x)]; x[-m:] *= np.linspace(1, 0, m)[-len(x):]; return x
def level(x, db):                                           # loudness of the sounding part
    e = np.sqrt(np.convolve(x**2, np.ones(2400)/2400, 'same')); s = x[e > e.max()*.1]; return x*10**(db/20)/(np.sqrt((s**2).mean())+1e-9) if len(s) else x
def peak(x, db): return x*10**(db/20)/(abs(x).max()+1e-9)
def dull(x, hz):                                            # behind a door
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR); return np.fft.irfft(X/np.sqrt(1+(f/hz)**4), len(x))
rng = np.random.default_rng(7)
def room(x, s, wet):                                        # a room of s seconds
    n = int(s*SR); h = dull(rng.standard_normal(n)*np.exp(-6.9*np.arange(n)/n), 4200); h /= np.sqrt((h**2).sum()); y = np.fft.irfft(np.fft.rfft(x, len(x)+n)*np.fft.rfft(h, len(x)+n), len(x)+n); y[:len(x)] = y[:len(x)]*wet+x; y[len(x):] *= wet; return y
def put(x, at, pan=0):
    i = int(at*SR); x = x[:len(out)-i]; out[i:i+len(x), 0] += x*np.cos((pan+1)*np.pi/4)*1.41; out[i:i+len(x), 1] += x*np.sin((pan+1)*np.pi/4)*1.41
put(soft(peak(take('dolap', 0, 1.9), -14), .02, .3), .05)
put(soft(level(take('sevim-fisilti'), -21)), 1.85, -.15)
put(soft(level(take('gurultu', .6, 3.6), -31), .35, .012), 6)                                # cut dead when they hear her
put(soft(peak(take('topuk', 0, 2.72), -9), .005, .1), 6.05)                                  # heels on 6.45, 7.25, 8.05
put(room(soft(level(dull(take('erkek-sst'), 3600), -20)), .5, .25), 9.2, .15)
hail = [('sinif-birgul', .22, 1.95, 0, -.5), ('sinif-birgul', 2.3, 4.05, .03, .5), ('sinif-1', 0, None, .02, -.2), ('sinif-2', 0, None, .05, .25)]
for n, a, b, d, p in hail:
    x = take(n, a, b); g = np.nonzero(abs(x) > .04)[0]; x = x[max(0, g[0]-480):] if len(g) else x
    x = room(soft(level(x, -25)), .7, .3); k = int((.9-d)*SR); y = x.copy(); y[:k] = dull(x, 900)[:k]*.8; put(y, 11.0+d, p)      # behind the door until it opens at 11.9
put(room(soft(level(take('sevim-ask'), -20)), .5, .18), 14.05, -.1)
put(room(soft(level(take('nuri-topuk'), -20)), .5, .18), 16.15, .1)
put(soft(level(take('sokak', .5, 4.5), -36), .4, .4), 20)
hit = lambda: soft(peak(take('cekic', .87, 1.25), -9), .003, .1)
put(hit(), 22.45); put(hit(), 23.0)
tap = lambda: room(soft(peak(take('topuk', 1.96, 2.5), -9), .003, .2), .5, .1)
put(tap(), 24.45); put(tap(), 24.92)
put(room(soft(peak(take('gum', .27, 1.4), -4), .003, .3), .6, .25), 25.38)
put(soft(level(take('nuri-son'), -19)), 26.75)
put(soft(level(dull(rng.standard_normal(30*SR), 700), -58), .3, .6), 0)                      # the air of a room: never a dead silence
m = abs(out).max(); out *= min(1, .84/m) if m else 1
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '160k', str(T/'mix/aramizda-kalsin.mp3')], input=out.astype(np.float32).tobytes(), check=True)
print('peak', round(m, 2), 'missing:', *sorted(set(lost)))
