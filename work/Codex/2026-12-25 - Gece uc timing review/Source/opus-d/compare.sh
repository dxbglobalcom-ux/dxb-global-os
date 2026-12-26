set -eu
font=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
bold=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
take="select='eq(n,256)+eq(n,337)+eq(n,425)+eq(n,551)',scale=800:450,tile=1x4:padding=58:color=0x141619"
text="drawtext=fontfile=$bold:fontsize=32:fontcolor=white:x=30:y=26:text='C   /   Astra',drawtext=fontfile=$bold:fontsize=32:fontcolor=white:x=846:y=26:text='D   /   Opus 5.6'"
for label in 'Tasarım' 'Yazılım' 'Film stüdyosu' 'E-ticaret'; do
 case "$label" in Tasarım) y=95;ts='10,67';; Yazılım) y=603;ts='14,04';; 'Film stüdyosu') y=1111;ts='17,71';; *) y=1619;ts='22,96';; esac
 text="$text,drawtext=fontfile=$bold:fontsize=23:fontcolor=0xF5C394:x=30:y=$y:text='$label',drawtext=fontfile=$font:fontsize=21:fontcolor=0xC5C9CB:x=1560:y=$y:text='$ts sn'"
done
ffmpeg -v error -y -i ../astra-c/C.mp4 -i D.mp4 -filter_complex "[0:v]$take,pad=816:ih:0:0:0x141619[l];[1:v]$take[r];[l][r]hstack=inputs=2,pad=1676:2136:30:136:0x141619,$text" -frames:v 1 -q:v 2 compare.jpg
