#!/usr/bin/env bash
# v3 edit of the desk-stand ad: A3 (the fixed prompt, no mumble) carries the whole sound, uncut, 10.125 s.
# Phrase bounds from A3's loudness (whisper's word times run 0.3-0.5 s early): 0.6-2.0 | 2.6-3.4 | 3.9-5.15 | 5.5-6.75 | 7.1-8.0 | 9.2-9.6
# Picture: B 0.20-1.20 (hook: the phone coming down, cut before it lands) | A3 1.00-3.80 | B 1.20-4.45 (lands at B 1.50, released) | A3 7.05-10.125
# A3 sits at its own times, so the lips stay in sync with its own sound.
set -eu
D="/home/dxb/DxB Global OS/.planning/quick/20261203-medya-studyo/runs/1204/traq"; C="$D/edit"
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
cap() { echo "drawtext=fontfile=$F:textfile='$C/$1':fontsize=33:fontcolor=white:borderw=3:bordercolor=black@0.85:x=(w-text_w)/2:y=h*$4:enable='between(t,$2,$3)'"; }
ffmpeg -v error -y -i "$D/out/A3.mp4" -i "$D/out/B.mp4" -filter_complex "
[1:v]trim=0.20:1.20,setpts=PTS-STARTPTS[v1];
[0:v]trim=1.00:3.80,setpts=PTS-STARTPTS[v2];
[1:v]trim=1.20:4.45,setpts=PTS-STARTPTS[v3];
[0:v]trim=7.05:10.125,setpts=PTS-STARTPTS[v4];
[v1][v2][v3][v4]concat=n=4:v=1:a=0,
$(cap c1.txt 0.00 1.00 0.035),$(cap c1.txt 1.00 2.10 0.70),$(cap c2.txt 2.55 3.50 0.70),$(cap c3.txt 3.85 5.25 0.13),$(cap c4.txt 5.45 7.04 0.13),$(cap c6.txt 7.06 8.10 0.70),$(cap c5.txt 9.15 10.2 0.70),
drawtext=fontfile=$F:textfile='$C/lab.txt':fontsize=22:fontcolor=white@0.85:box=1:boxcolor=black@0.45:boxborderw=6:x=18:y=h*0.93[v];
[0:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t 10.125 "$D/out/traq-desk-stand-v3.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$D/out/traq-desk-stand-v3.mp4"
