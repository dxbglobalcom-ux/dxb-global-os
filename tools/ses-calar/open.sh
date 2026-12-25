#!/usr/bin/env bash
# Icon: opens a window (again = a second one beside it). With a file of the library: plays it in the open window.
A="http://127.0.0.1:8199/"; W="http://ses-calar.localhost:8199/"
LIB="$HOME/Desktop/DxB - Ses Kütüphanesi/"; Q=""
systemctl --user start dxb-ses-calar.service
for _ in $(seq 60); do curl -sf -o /dev/null "$A" && break; sleep 0.1; done
if [ -n "${1:-}" ]; then
  F="$(realpath -s -- "$1")"
  case "$F" in
    "$LIB"*) R="${F#"$LIB"}"
      B="$(python3 -Ic 'import json,sys;print(json.dumps({"id":sys.argv[1]}))' "$R")"
      curl -sf --data-binary "$B" "${A}play" | grep -q '"windows": 0' || exit 0
      Q="?play=$(python3 -Ic 'import sys,urllib.parse as u;print(u.quote(sys.argv[1]))' "$R")" ;;
    *) exec /home/dxb/tools/appimages/fooyin/fooyin-0.16.2-x86_64.AppImage "$F" ;;
  esac
fi
exec google-chrome --user-data-dir="$HOME/.local/share/dxb/ses-calar-window" --no-first-run --no-default-browser-check \
  --autoplay-policy=no-user-gesture-required --window-size=1800,1000 --disable-features=Translate --class=dxb-ses-calar --app="${W}${Q}"
