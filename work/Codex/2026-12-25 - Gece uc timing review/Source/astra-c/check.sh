set -eu
cd /home/dxb/Videos/dxb-motion/astra-c
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,avg_frame_rate,duration,nb_frames,color_space,has_b_frames,refs -of compact C.mp4
ffprobe -v error -select_streams v -show_entries frame=pict_type -of csv=p=0 C.mp4|cut -c1 |sort|uniq -c
ffmpeg -v error -xerror -i C.mp4 -f null -
ffmpeg -hide_banner -nostats -i C.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -15
mkdir -p review
ffmpeg -v error -y -i C.mp4 -vf 'fps=1,scale=412:-2' review/%03d.png
python3 -B sheet.py review 412 4
ffmpeg -v error -i C.mp4 -map 0:a -c:a copy -f hash -hash SHA256 -
ffmpeg -v error -i ../astra-gece/B.mp4 -map 0:a -c:a copy -f hash -hash SHA256 -
sha256sum C.mp4
