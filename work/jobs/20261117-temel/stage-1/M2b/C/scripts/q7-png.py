# Draws a word nobody can guess into a small PNG (question 7). Usage: q7-png.py OUT WORD
import sys
from PIL import Image, ImageDraw, ImageFont
out, word = sys.argv[1], sys.argv[2]
img = Image.new("RGB", (520, 140), "white"); d = ImageDraw.Draw(img)
d.text((20, 35), word, fill="black", font=ImageFont.load_default(size=56))
img.save(out); print(out, img.size)
