set -eu
ffprobe -v error -show_entries stream=codec_name,nb_frames,duration,width,height Clay.mp4
for f in ../opus-c4/C4-EN-Breeze.mp4 Clay.mp4;do ffmpeg -v error -xerror -i "$f" -map 0:a -c copy -f hash -;done
ffmpeg -v error -xerror -i Clay.mp4 -f null -
python3 - <<'PY'
from pathlib import Path
import time
for path in [Path('first'),Path('.')]:
 a,b,c,d=[float((path/f).read_text()) for f in ('start','rstart','rend','end')]
 print(path,'prep/build/encode/total',b-a,c-b,d-c,d-a)
print('until now',time.time()-a)
PY
