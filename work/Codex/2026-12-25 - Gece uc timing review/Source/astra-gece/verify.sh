set -eu
cd /home/dxb/Videos/dxb-motion/astra-gece
for movie in A B; do
 mkdir -p "review-$movie"
 ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,avg_frame_rate,duration,nb_frames -of compact "$movie.mp4"
 ffmpeg -y -v error -i "$movie.mp4" -vf "fps=1,scale=440:-1" "review-$movie/%03d.png" -map 0:a -c:a pcm_s16le -ar 16000 -ac 1 "$movie-final.wav"
 python3 -B sheet.py "review-$movie" 440 4
 mv sheet.jpg "$movie-sheet.jpg"
 ffmpeg -hide_banner -nostats -i "$movie.mp4" -af ebur128=peak=true -f null - 2>&1 | tail -15
done
"$HOME"/.local/share/dxb/voice-bench-20261224/venv/asr/bin/python -Bu ../dxb-gece-uc-20s/voice/words.py . A-final.wav B-final.wav
