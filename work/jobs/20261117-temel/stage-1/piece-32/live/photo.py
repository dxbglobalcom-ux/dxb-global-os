# The largest picture a hand answers (up to 3,500,000 bytes): noise with a white plate and a word on it. photo.py <out.png>
import io, os, sys
from PIL import Image, ImageDraw, ImageFont
lo, hi, best = 400, 2000, None
while lo <= hi:
    h = (lo + hi) // 2
    im = Image.frombytes("RGB", (1400, h), os.urandom(1400 * h * 3))
    d = ImageDraw.Draw(im); d.rectangle((300, 100, 1100, 320), fill="white")
    d.text((340, 130), "BREAD 47", fill="black", font=ImageFont.load_default(150))
    b = io.BytesIO(); im.save(b, "PNG")
    if b.tell() <= 3_500_000: best, lo = b.getvalue(), h + 1
    else: hi = h - 1
open(sys.argv[1], "wb").write(best); print(len(best))
