#!/bin/bash
# A hidden desktop whose programs cannot reach the CEO's home, with the crowded home of the save measurements.
#   walled.sh up <base folder>                 starts it (the base folder must be new); back when it is ready
#   walled.sh run <base folder> <command> ...  runs a program behind the same wall, the fast hand's own CLI too
#   walled.sh down <base folder>               ends it
# Behind the wall /home/dxb is the hidden home. The repository can be read there, and the tool's own folder is there
# without the brain's sign-in: so the brain is started before, outside (fasthand.py up).
set -e
WHAT=$1; B=$2; shift 2
D=$(dirname "$(realpath "$0")"); R=/home/dxb/DxB\ Global\ OS; T=/home/dxb/.local/share/dxb/fast-hand
case $WHAT in
up)
  [ ! -e "$B" ] || { echo "$B is there already"; exit 1; }
  mkdir -p "$B/home/DxB Global OS" "$B/home/.local/share/dxb/fast-hand"
  for name in apps archive art assets backup Belgeler bin books brand builds cache-old clients code config-old contracts data design dev docs \
      drafts dxb-agents dxb-archive dxb-bench dxb-media dxb-os dxb-sites dxb-tools exports finance fonts games Genel go home images İndirilenler \
      invoices kits lab legal lib logs mail maps Masaüstü models music-old Müzik notes office old photos plans prints projects reports research \
      Resimler Şablonlar samples scripts sites snap src templates tests tmp-old tools video Videolar work; do mkdir -p "$B/home/$name"; done
  mkdir -p "$B/home/.config"
  printf 'XDG_%s_DIR="$HOME/%s"\n' DESKTOP Masaüstü DOWNLOAD İndirilenler TEMPLATES Şablonlar PUBLICSHARE Genel DOCUMENTS Belgeler \
      MUSIC Müzik PICTURES Resimler VIDEOS Videolar > "$B/home/.config/user-dirs.dirs"
  setsid bwrap --dev-bind / / --bind "$B/home" /home/dxb --ro-bind "$R" "$R" --bind "$T" "$T" --tmpfs "$T/codex-home" \
      "$D/hidden.sh" "$B" "$D/stay.sh" > "$B/out.log" 2>&1 &
  for _ in $(seq 150); do [ -e "$B/ready" ] && break; sleep 0.1; done
  # As on his desktop: without this a keyboard slides up on the screen at the first click into a text.
  [ -e "$B/ready" ] && "$0" run "$B" gsettings set org.gnome.desktop.a11y.applications screen-keyboard-enabled false && exit 0
  echo "not ready after 15 s, see $B/out.log"; exit 1 ;;
run)
  SHELL_PID=$(pgrep -f "wayland-display=fh-0" | while read -r pid; do
      grep -qz "^HOME=$B/home$" "/proc/$pid/environ" 2>/dev/null && [ "$(cat "/proc/$pid/comm")" = gnome-shell ] && echo "$pid"; done | head -1)
  exec nsenter -t "$SHELL_PID" -U -m --preserve-credentials "$D/inside.sh" "$B" "$@" ;;
down)
  touch "$B/stop" ;;
esac
