# Joins the six directions into one full circle: levels each horizon, evens colour across the seams, blends six degrees.
import sys
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
C = '/home/dxb/.local/share/dxb/ofis/'
W = 16384; PX = W / (2 * np.pi); SPAN = np.radians(66); IW = round(SPAN * PX); IH = IW // 2
HOR = [532, 512, 515, 516, 511, 527]                       # horizon row in each 887-high picture
UP = int(min(HOR) / 887 * IH) - 1; DOWN = int((887 - max(HOR)) / 887 * IH) - 1; H = UP + DOWN
OV = IW - W // 6
def load(i):
    f = f'{C}city/s3.png' if i == 3 else f'{C}city/up/s{i}-x4.png'
    a = np.asarray(Image.open(f).convert('RGB').resize((IW, IH), Image.LANCZOS)).astype(np.float32)
    y = round(HOR[i] / 887 * IH) - UP
    return a[y:y + H]
def smooth(r):                                             # row colours, softened: fine in the sky, broad in the mist
    k = lambda s: np.exp(-.5 * (np.arange(-3 * s, 3 * s + 1) / s) ** 2)
    g = lambda s: np.stack([np.convolve(np.pad(r[:, c], 3 * s, 'edge'), k(s) / k(s).sum(), 'valid') for c in range(3)], 1)
    m = np.clip((np.arange(H) - UP + 20) / 60, 0, 1)[:, None]
    return g(6) * (1 - m) + g(45) * m
im = [load(i) for i in range(6)]
L = [smooth(np.median(a[:, :OV], 1)) for a in im]; R = [smooth(np.median(a[:, -OV:], 1)) for a in im]
out = np.zeros((H, W, 3), np.float32); w = np.zeros((1, W, 1), np.float32)
t = np.clip(np.arange(IW) / OV, 0, 1); t = np.minimum(t, t[::-1]); t = (t * t * (3 - 2 * t)).astype(np.float32)[None, :, None] + 1e-5
x = np.linspace(0, 1, IW, dtype=np.float32)[None, :, None]
for i, a in enumerate(im):
    cl = (R[i - 1] - L[i]) / 2; cr = (L[(i + 1) % 6] - R[i]) / 2
    e = lambda s: s * s * (3 - 2 * s)
    a = a + cl[:, None] * (1 - e(np.clip(x * 2, 0, 1))) + cr[:, None] * e(np.clip(x * 2 - 1, 0, 1))
    at = (np.arange(IW) + round((i - .5) * W / 6 + W / 2 - OV / 2)) % W          # direction 0 sits in the middle
    out[:, at] += a * t; w[:, at] += t
out = np.clip(out / w, 0, 255)
rng = np.random.default_rng(3); out += rng.random(out.shape[:2], dtype=np.float32)[..., None] - .5
p = Image.fromarray(np.clip(out + .5, 0, 255).astype('uint8'))
p.save(f'{C}out/pano.jpg', quality=95, subsampling=0)
print('size', p.size, 'horizon', UP, 'top tan', UP / PX, 'bottom tan', DOWN / PX)
p.resize((3600, round(3600 * H / W)), Image.LANCZOS).save('/tmp/claude-1000/ofis3/pano.jpg', quality=90)
top = out[:8].mean((0, 1)); bot = out[-40:].mean((0, 1)); print('top', top, 'bottom', bot)
