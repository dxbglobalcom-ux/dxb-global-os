#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
f=C3-EN-Breeze.mp4
python3 check.py "$f"
bash ../astra-c2-en/check.sh "$f"
ffmpeg -v error -xerror -i ../astra-c2-en/C2-EN-Breeze.mp4 -map 0:v:0 -pix_fmt yuv420p -f framemd5 - | grep -v '^#' | tail -272 > qa/tail.ref
tail -272 "$f.cpu" | cmp - qa/tail.ref
echo "Dawn, phone and title identical to C2 (272 frames)"
ffmpeg -v error -y -i "$f" -vf "select='not(mod(n,24))',scale=352:198,tile=5x7" -frames:v 1 -q:v 2 qa/seconds.jpg
ffmpeg -v error -y -i "$f" -vf "select='eq(n,144)+eq(n,145)+eq(n,197)+eq(n,222)+eq(n,247)+eq(n,274)+eq(n,290)+eq(n,307)+eq(n,327)+eq(n,360)+eq(n,361)+eq(n,394)+eq(n,457)+eq(n,458)+eq(n,491)+eq(n,525)+eq(n,567)+eq(n,568)',scale=448:252,tile=3x6" -frames:v 1 -q:v 2 qa/cuts.jpg
ffmpeg -v error -y -i "$f" -ss 12.79 -frames:v 1 -q:v 2 qa/monitor.jpg
ffmpeg -v error -y -i "$f" -map 0:a:0 -ac 1 -ar 24000 -c:a libmp3lame -b:a 80k qa/listen.mp3
sha256sum "$f"
