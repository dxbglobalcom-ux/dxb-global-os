"""The few audio functions the score needs, in plain numpy. Registered under the names the film's score imports."""
import struct, sys, types
import numpy as np


def read(path, always_2d=False):
    b = open(path, 'rb').read(); assert b[:4] == b'RIFF' and b[8:12] == b'WAVE', path
    i = 12; fmt = data = None
    while i + 8 <= len(b):
        k, n = b[i:i + 4], struct.unpack('<I', b[i + 4:i + 8])[0]
        if k == b'fmt ': fmt = b[i + 8:i + 8 + n]
        if k == b'data': data = b[i + 8:i + 8 + n]; break
        i += 8 + n + (n & 1)
    tag, ch, rate, _, _, bits = struct.unpack('<HHIIHH', fmt[:16])
    if tag == 0xFFFE: tag = struct.unpack('<H', fmt[24:26])[0]
    data = data[:len(data) // (ch * bits // 8) * (ch * bits // 8)]
    if tag == 3: x = np.frombuffer(data, '<f4' if bits == 32 else '<f8').astype(float)
    elif bits == 16: x = np.frombuffer(data, '<i2') / 32768.
    elif bits == 32: x = np.frombuffer(data, '<i4') / 2147483648.
    elif bits == 24: q = np.frombuffer(data, np.uint8).reshape(-1, 3).astype(np.int32); x = (((q[:, 0] | q[:, 1] << 8 | q[:, 2] << 16) << 8) >> 8) / 8388608.
    else: raise ValueError((tag, bits))
    x = x.reshape(-1, ch); return (x if always_2d or ch > 1 else x[:, 0]), rate


def write(path, x, rate, subtype='PCM_24'):
    x = np.asarray(x, float); x = x[:, None] if x.ndim == 1 else x; ch = x.shape[1]
    if subtype == 'FLOAT': tag, bits, raw = 3, 32, x.astype('<f4').tobytes()
    else: v = np.clip(np.round(x * 8388608.), -8388608, 8388607).astype('<i4'); tag, bits, raw = 1, 24, v.reshape(-1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    al = ch * bits // 8; open(path, 'wb').write(b'RIFF' + struct.pack('<I', 36 + len(raw)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, tag, ch, rate, rate * al, al, bits) + b'data' + struct.pack('<I', len(raw)) + raw)


def _n(n): return 1 << int(np.ceil(np.log2(max(2, n))))
def fftconvolve(a, b, mode='full'):
    n = len(a) + len(b) - 1; m = _n(n); y = np.fft.irfft(np.fft.rfft(a, m) * np.fft.rfft(b, m), m)[:n]
    if mode == 'same': s = (n - len(a)) // 2; y = y[s:s + len(a)]
    return y
def resample_poly(x, up, down, axis=0):
    """Band-limited resampling through the spectrum, with silence around the note so its ends do not wrap."""
    x = np.asarray(x, float); one = x.ndim == 1; x = x[:, None] if one else x; g = np.gcd(int(up), int(down)); up, down = int(up) // g, int(down) // g; n = len(x); out = -(-n * up // down)
    pad = 2048; k = -(-(n + 2 * pad) // down); L = k * down; y = np.zeros((L, x.shape[1])); y[pad:pad + n] = x; X = np.fft.rfft(y, axis=0); M = k * up; Z = np.zeros((M // 2 + 1, x.shape[1]), complex); q = min(len(X), len(Z)); w = np.ones(q); e = max(4, q // 50); w[-e:] = np.cos(np.linspace(0, np.pi / 2, e)) ** 2
    Z[:q] = X[:q] * w[:, None]; r = np.fft.irfft(Z, M, axis=0) * M / L; s = pad * up / down; i = np.arange(out) + s; a = np.minimum(i.astype(int), M - 2); f = (i - a)[:, None]
    if abs(s - round(s)) < 1e-9: r = r[int(round(s)):int(round(s)) + out]
    else: r = r[a] * (1 - f) + r[a + 1] * f
    return r[:, 0] if one else r
def butter(order, f, kind, fs=48000, output='sos'): assert order == 2; return f, kind, fs
def sosfilt(sos, x, axis=0):
    f, kind, fs = sos; n = len(x); m = _n(n + fs // 4); w = np.pi * np.arange(m // 2 + 1) / m; s = 1j * np.tan(np.minimum(w, np.pi / 2 - 1e-9)) / np.tan(np.pi * f / fs); d = s * s + np.sqrt(2) * s + 1; H = (s * s if kind == 'hp' else 1) / d
    return np.fft.irfft(np.fft.rfft(x, m, axis=0) * (H if np.ndim(x) == 1 else H[:, None]), m, axis=0)[:n]
def uniform_filter1d(x, size):
    a = size // 2; p = np.pad(x, (a, size - a), mode='symmetric'); c = np.cumsum(np.insert(p, 0, 0.)); return ((c[size:] - c[:-size]) / size)[:len(x)]


sfm = types.ModuleType('soundfile'); sfm.read, sfm.write = read, write
sig = types.ModuleType('scipy.signal'); sig.fftconvolve, sig.resample_poly, sig.butter, sig.sosfilt, sig.sosfiltfilt = fftconvolve, resample_poly, butter, sosfilt, None
nd = types.ModuleType('scipy.ndimage'); nd.uniform_filter1d = uniform_filter1d
sys.modules.update({'soundfile': sfm, 'scipy': types.ModuleType('scipy'), 'scipy.signal': sig, 'scipy.ndimage': nd})
