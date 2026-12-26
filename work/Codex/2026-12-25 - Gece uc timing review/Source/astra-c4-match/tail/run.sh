set -eu
cd "$(dirname "$0")"
for n in room phone;do blender -b --factory-startup --python-exit-code 1 -t 6 -P tail.py -- "$n" >"$n.log" 2>&1 || { tail "$n.log"; exit 1; };done
ffmpeg -v error -y -i ../../opus-c4/C4-EN-Breeze.mp4 -vf "trim=start_frame=984,setpts=PTS-STARTPTS,hue=s=0" -q:v 1 -start_number 984 %04d.jpg
