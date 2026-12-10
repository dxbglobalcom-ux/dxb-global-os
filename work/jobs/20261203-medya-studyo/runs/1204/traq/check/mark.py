#!/usr/bin/env python3
"""Marked-frame cards for the phone page: each fault = one or more full-size frames with a red box and the second.
Usage: mark.py VIDEO OUT_DIR SPEC.json   SPEC: [{"name":..., "panels":[[t,[x0,y0,x1,y1]],...], "caption":...}, ...]"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
V, OUT, SPEC = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
fb = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30)
fs = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
for it in json.load(open(SPEC)):
    ims = []
    for t, box in it["panels"]:
        p = os.path.join(OUT, f".tmp-{t}.png")
        subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", V, "-frames:v", "1", p, "-y"], check=True)
        im = Image.open(p).convert("RGB"); os.remove(p); d = ImageDraw.Draw(im)
        x0, y0, x1, y1 = box; d.rectangle([x0, y0, x1, y1], outline=(255, 0, 0), width=6)
        d.rectangle([0, 0, 140, 44], fill=(0, 0, 0)); d.text((8, 6), "%.1f s" % t, fill=(255, 255, 0), font=fb)
        ims.append(im)
    W = sum(i.width for i in ims); H = ims[0].height
    out = Image.new("RGB", (W, H), (0, 0, 0)); x = 0
    for i in ims: out.paste(i, (x, 0)); x += i.width
    s = min(1.0, 1400 / W); out = out.resize((int(W * s), int(H * s)))
    out.save(os.path.join(OUT, it["name"] + ".jpg"), quality=88)
    print(it["name"])
