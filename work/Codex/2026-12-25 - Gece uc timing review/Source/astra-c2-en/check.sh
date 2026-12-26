set -euo pipefail
for f in "$@"; do
echo "$f"
ffprobe -v error -select_streams v -show_entries stream=codec_name,pix_fmt,nb_frames,duration,width,height,avg_frame_rate -of compact "$f"
ffprobe -v error -select_streams v -show_entries packet=flags -of csv=p=0 "$f" |sort|uniq -c
ffmpeg -v error -xerror -i "$f" -map 0:v:0 -pix_fmt yuv420p -f framemd5 - | grep -v '^#' > "$f.cpu"
ffmpeg -v error -xerror -hwaccel cuda -hwaccel_output_format cuda -i "$f" -map 0:v:0 -vf hwdownload,format=nv12,format=yuv420p -f framemd5 - |grep -v '^#' > "$f.gpu"
cmp "$f.cpu" "$f.gpu"; wc -l "$f.cpu"
mpv --no-config --vo=null --audio=no --hwdec=nvdec-copy --terminal=yes --no-sub --untimed --video-sync=desync --osd-level=0 --no-osc --no-input-default-bindings --no-resume-playback --no-save-position-on-quit --msg-level=all=warn,vd=info --frames=840 --speed=5 "$f" > "$f.mpv" 2>&1 || { tail -5 "$f.mpv";exit 1; }
tail -2 "$f.mpv"
done
