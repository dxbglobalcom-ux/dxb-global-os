set -eu
python3 check.py
for a in ../opus-c4/C4-EN-Breeze.mp4 Match.mp4 Compare.mp4; do
ffprobe -v error -show_entries stream=codec_type,width,height,duration,nb_frames -of csv "$a"
ffmpeg -v error -xerror -i "$a" -map 0:a -c:a copy -f hash -
done
ffmpeg -v error -xerror -i Match.mp4 -vf 'fps=1,scale=192:108,tile=5x9' -frames:v 1 -y review.jpg
ffmpeg -v error -xerror -i Compare.mp4 -vf "select='eq(n,36)+eq(n,200)+eq(n,290)+eq(n,424)+eq(n,552)+eq(n,790)+eq(n,880)+eq(n,930)+eq(n,1040)',scale=640:200,tile=2x5" -frames:v 1 -y proof.jpg
python3 - <<'PY'
from pathlib import Path
get=lambda x:float(Path(x).read_text().splitlines()[-1])
print('tower',get('timing2')-get('rstart2'),'encode',get('cutEnd')-get('cutStart'),'whole first inspection to delivered encode',get('cutEnd')-get('start'))
PY
