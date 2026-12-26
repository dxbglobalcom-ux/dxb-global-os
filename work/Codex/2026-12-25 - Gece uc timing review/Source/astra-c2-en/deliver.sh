set -eu
f="$1"
dest="$HOME/Desktop/DxB Global - Astra/$2"
test "$(ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 "$f" |grep -c '35.000000')" = 2
ffmpeg -v error -xerror -i "$f" -f null -
cp --update=none "$f" "$dest"
cmp "$f" "$dest"
sha256sum "$dest"
