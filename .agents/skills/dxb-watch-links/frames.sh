#!/usr/bin/env bash
# frames.sh <job-dir> <video> <sec> [sec...]  — step 2: the frames at the moments that matter.
# Give ALL the seconds in ONE call. They come back on sheets of six (2 across, 3 down), each frame
# 1280 px wide with its time in the corner, so small text on a screen stays readable. Read every SHEET it
# prints; that is one Read for six frames. The single frames stay beside the sheets as t<sec>.jpg.
set -u
J="$1"; v="$2"; shift 2
d="$J/frames/$(basename "${v%.*}")"; mkdir -p "$d"
files=()
for s in "$@"; do ffmpeg -v error -y -ss "$s" -i "$v" -frames:v 1 -q:v 2 "$d/t$s.jpg" < /dev/null && files+=("$d/t$s.jpg"); done
[ "${#files[@]}" -gt 0 ] || { echo "NO_FRAMES (no frame could be taken from $v)"; exit 0; }
python3 -I - "$d" "$(date +%s)" "${files[@]}" <<'EOF'
import sys, pathlib
from PIL import Image, ImageDraw
d, stamp, fs = pathlib.Path(sys.argv[1]), sys.argv[2], sys.argv[3:]
W, COLS, ROWS = 1280, 2, 3
for n in range(0, len(fs), COLS * ROWS):
    chunk = fs[n:n + COLS * ROWS]
    ims = [Image.open(f).convert("RGB") for f in chunk]
    ims = [im.resize((W, int(im.height * W / im.width))) for im in ims]
    h = max(im.height for im in ims)
    rows = (len(ims) + COLS - 1) // COLS
    sheet = Image.new("RGB", (W * min(COLS, len(ims)), h * rows), "white"); dr = ImageDraw.Draw(sheet)
    for k, (f, im) in enumerate(zip(chunk, ims)):
        x, y = (k % COLS) * W, (k // COLS) * h
        sheet.paste(im, (x, y))
        sec = float(pathlib.Path(f).stem[1:]); label = f"{int(sec)//60:02d}:{int(sec)%60:02d}"
        dr.rectangle([x, y, x + 70, y + 22], fill="black"); dr.text((x + 6, y + 5), label, fill="yellow")
    out = d / f"sheet-{stamp}-{n // (COLS * ROWS) + 1:02d}.jpg"; sheet.save(out, quality=88); print("SHEET", out)
EOF
