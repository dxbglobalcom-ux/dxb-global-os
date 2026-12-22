# Upscales pictures four times with RealESRGAN on the graphics card, in tiles.  up.py <out dir> <pictures...>
import sys, torch, numpy as np
from PIL import Image
from spandrel import ModelLoader
out, files = sys.argv[1], sys.argv[2:]
m = ModelLoader().load_from_file('/home/dxb/tools/ComfyUI/models/upscale_models/RealESRGAN_x4plus.pth').cuda().eval().half()
T, P = 384, 24
for f in files:
    a = torch.from_numpy(np.asarray(Image.open(f).convert('RGB')).copy()).permute(2, 0, 1)[None].float().div(255).cuda().half()
    _, _, h, w = a.shape
    o = torch.zeros(1, 3, h * 4, w * 4, dtype=torch.half)
    a = torch.nn.functional.pad(a, (P, P, P, P), mode='reflect')
    with torch.no_grad():
        for y in range(0, h, T):
            for x in range(0, w, T):
                hh, ww = min(T, h - y), min(T, w - x)
                t = m(a[:, :, y:y + hh + 2 * P, x:x + ww + 2 * P])
                o[:, :, y * 4:(y + hh) * 4, x * 4:(x + ww) * 4] = t[:, :, P * 4:(P + hh) * 4, P * 4:(P + ww) * 4].cpu()
    n = f.rsplit('/', 1)[1].rsplit('.', 1)[0]
    Image.fromarray((o[0].float().clamp(0, 1).permute(1, 2, 0).numpy() * 255 + .5).astype('uint8')).save(f'{out}/{n}-x4.png', compress_level=1)
    print(n, w * 4, h * 4, flush=True)
