# The city as a full sphere, for the light that falls into the room and for what shiny things reflect.
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
C = '/home/dxb/.local/share/dxb/ofis/'; BURJ = np.radians(-16.5)
p = np.asarray(Image.open(C + 'out/pano.jpg').resize((4096, 366), Image.LANCZOS)).astype(np.float32)
PX, HZ = 4096 / (2 * np.pi), 216
W, H = 4096, 2048
el = (0.5 - (np.arange(H) + .5) / H) * np.pi; th = (0.5 - (np.arange(W) + .5) / W) * 2 * np.pi
az = np.arctan2(np.cos(th), np.sin(th)) - BURJ
x = np.mod(np.round((az / (2 * np.pi) + .5) * 4096), 4096).astype(int)
row = HZ - np.tan(np.clip(el, -1.4, 1.4)) * PX
out = p[np.clip(row, 0, 365).astype(int)][:, x]
up = np.clip((el - .32) / 1.2, 0, 1)[:, None, None]; out = out * (1 - up) + np.array([2, 24, 46]) * up
dn = np.clip((-el - .2) / .25, 0, 1)[:, None, None]; out = out * (1 - dn) + np.array([64, 76, 92]) * dn
Image.fromarray(np.clip(out, 0, 255).astype('uint8')).save(C + 'out/world.png')
