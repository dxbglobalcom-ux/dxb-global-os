set -eu
date
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,avg_frame_rate,duration,nb_frames,color_space,has_b_frames,refs -of compact D.mp4
ffmpeg -v error -xerror -i D.mp4 -f null -
for v in D.mp4 ../astra-c/C.mp4; do ffmpeg -v error -i "$v" -map 0:a -c:a copy -f hash -hash SHA256 -; done
python3 -B quality.py
python3 -B exact.py
date
