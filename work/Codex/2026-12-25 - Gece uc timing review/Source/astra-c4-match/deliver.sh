set -eu
date +%s.%N > cutStart
for i in tail/0*.jpg tail/10*.jpg; do ln -sf ../"$i" final/;done
src=../opus-c4/C4-EN-Breeze.mp4
ffmpeg -v error -y -framerate 24 -i final/%04d.jpg -i "$src" -map 0:v -map 1:a -vf "eq=brightness='if(lt(n,12),-0.31*(1-sin(n*PI/24)),0)':eval=frame,format=yuv420p" -c:a copy -c:v libx264 -preset veryfast -crf 15 -threads 10 -movflags +faststart Match.mp4
date +%s.%N > cutEnd
ffmpeg -v error -y -i "$src" -i Match.mp4 -filter_complex "[0:v]scale=960:540,setsar=1[l];[1:v]scale=960:540,setsar=1[r];[l][r]hstack=inputs=2,pad=1920:600:0:60:color=0x16181d,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='C4   /   İlk maket':x=28:y=17:fontsize=24:fontcolor=white,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='C4   /   Sade görünüm':x=988:y=17:fontsize=24:fontcolor=0xffcd86[v]" -map '[v]' -map 0:a -c:a copy -c:v libx264 -pix_fmt yuv420p -preset veryfast -crf 16 -threads 10 -movflags +faststart Compare.mp4
