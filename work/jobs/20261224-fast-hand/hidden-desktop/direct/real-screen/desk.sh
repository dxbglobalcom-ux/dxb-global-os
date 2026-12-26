#!/bin/bash
# The hidden desktop made like his: GNOME in Ubuntu's mode with its dock at the lower edge and his settings of it, one screen of
# 3440 x 1440, XWayland, Yaru. Behind the wall /home/dxb is a hidden home; the repository can be read, the results can be written.
#   desk.sh up [native]   starts it (/tmp/fh16/w must not be there); back when it is ready. native: LibreOffice as a GNOME program, with
#                         the part for it out of its package, unpacked at /tmp/fh16/deb/x and laid over the folder for this desktop alone
#   desk.sh run <command> runs a program in it, with its own X server named
#   desk.sh down          ends it
set -e
B=/tmp/fh16/w; R="/home/dxb/DxB Global OS"; S=$(dirname "$(realpath "$0")"); KEEP=/home/dxb/.local/share/dxb/fast-hand-4/real-screen-c
WHAT=$1; shift
case $WHAT in
up)
  [ ! -e "$B" ] || { echo "$B is there already"; exit 1; }
  mkdir -p "$B/home/DxB Global OS" "$B/home/.local/share/dxb/fast-hand-4/real-screen-c" "$B/home/.config/dxb/fast-hand" "$B/run" "$B/bin"
  for name in Masaüstü İndirilenler Şablonlar Genel Belgeler Müzik Resimler Videolar projects dxb-bench; do mkdir -p "$B/home/$name"; done
  printf 'XDG_%s_DIR="$HOME/%s"\n' DESKTOP Masaüstü DOWNLOAD İndirilenler TEMPLATES Şablonlar PUBLICSHARE Genel DOCUMENTS Belgeler \
      MUSIC Müzik PICTURES Resimler VIDEOS Videolar > "$B/home/.config/user-dirs.dirs"
  cp /home/dxb/.config/dxb/fast-hand/brain "$B/home/.config/dxb/fast-hand/brain"
  mkdir -p "$B/home/.local/share/applications"
  printf '[Default Applications]\nx-scheme-handler/http=google-chrome.desktop\nx-scheme-handler/https=google-chrome.desktop\ntext/html=google-chrome.desktop\n' > "$B/home/.config/mimeapps.list"
  # His Chrome's icon, with a folder of its own and no questions of a first start. Its graphics acceleration is off, as his is.
  # What the hidden shell starts by itself has no right to Chrome's own sandbox (AppArmor, measured): its icon leaves an order, which a
  # process of this desktop's from outside the wall carries out (`starter`).
  mkdir -p "$B/orders"
  printf '#!/bin/bash\nf=%s/orders/$$\n{ printf "%%s\\0" "$XDG_ACTIVATION_TOKEN" "$DESKTOP_STARTUP_ID" "$@"; } > $f.new; mv $f.new $f.order\n' "$B" > "$B/bin/chrome-by-order"
  chmod +x "$B/bin/chrome-by-order"
  sed -e "s#^Exec=/usr/bin/google-chrome-stable#Exec=$B/bin/chrome-by-order --user-data-dir=/home/dxb/chrome --mute-audio --no-first-run --no-default-browser-check --password-store=basic --hide-crash-restore-bubble --disable-gpu --disable-features=Translate --remote-debugging-port=21414#" \
      /usr/share/applications/google-chrome.desktop > "$B/home/.local/share/applications/google-chrome.desktop"
  chmod 700 "$B/run"
  NATIVE=()
  [ "$1" != native ] || NATIVE=(--overlay-src /usr/lib/libreoffice/program --overlay-src /tmp/fh16/deb/x/usr/lib/libreoffice/program
      --ro-overlay /usr/lib/libreoffice/program --setenv SAL_USE_VCLPLUGIN gtk3)
  setsid bwrap --dev-bind / / "${NATIVE[@]}" --bind "$B/home" /home/dxb --ro-bind "$R" "$R" --bind "$KEEP" "$KEEP" \
      "$S/desk.sh" inside > "$B/out.log" 2>&1 &
  for _ in $(seq 300); do [ -e "$B/ready" ] && break; sleep 0.1; done
  [ ! -e "$B/ready" ] || { setsid "$S/desk.sh" run "$S/desk.sh" starter > "$B/starter.log" 2>&1 & exit 0; }
  echo "not ready after 30 s, see $B/out.log"; exit 1 ;;
inside)
  printf '#!/bin/sh\nexit 1\n' > "$B/bin/wsdd"; chmod +x "$B/bin/wsdd"
  prlimit --core=1:1 --pid $$
  dbus-daemon --session --address=unix:path=$B/run/fakesystem --nofork --nopidfile >/dev/null 2>&1 &
  D=$!; trap 'kill $D' EXIT; sleep 0.3
  env -i PATH=$B/bin:/usr/bin:/bin HOME=/home/dxb XDG_RUNTIME_DIR=$B/run PIPEWIRE_REMOTE=/run/user/1000/pipewire-0 LANG=en_US.UTF-8 \
    DBUS_SYSTEM_BUS_ADDRESS=unix:path=$B/run/fakesystem XDG_CURRENT_DESKTOP=ubuntu:GNOME XDG_SESSION_TYPE=wayland GNOME_SHELL_SESSION_MODE=ubuntu \
    FH15=1 SAL_USE_VCLPLUGIN=${SAL_USE_VCLPLUGIN:-gen} dbus-run-session -- "$S/desk.sh" session ;;
session)
  dconf load / < "$S/his-desktop.ini"
  gnome-shell --headless --wayland --mode=ubuntu --wayland-display=fh-0 --virtual-monitor 3440x1440 > $B/shell.log 2>&1 &
  G=$!; echo $G > $B/shell.pid
  for _ in $(seq 100); do [ -S $XDG_RUNTIME_DIR/fh-0 ] && break; sleep 0.1; done
  export WAYLAND_DISPLAY=fh-0; sleep 4
  export -p > $B/env.sh
  touch $B/ready
  until [ -e $B/stop ]; do sleep 0.5; done
  kill $G; sleep 1; kill -9 $G 2>/dev/null || true ;;
run)
  XA=$(ls $B/run/.mutter-Xwaylandauth* | head -1); XD=$(grep -o "Using public X11 display :[0-9]*" $B/shell.log | grep -o ":[0-9]*$" | head -1)
  [ -n "$XD" ] && [ "$XD" != ":0" ] || { echo "no X server of its own"; exit 9; }
  exec prlimit --core=1:1 nsenter -t "$(cat $B/shell.pid)" -U -m --preserve-credentials \
      env -i bash -c '. "$1/env.sh"; export DISPLAY=$2 XAUTHORITY=$3; shift 3; exec "$@"' x "$B" "$XD" "$XA" "$@" ;;
starter)
  until [ -e $B/stop ]; do
    for order in $B/orders/*.order; do
      [ -e "$order" ] || continue
      mapfile -d '' -t given < "$order"; rm -f "$order"
      XDG_ACTIVATION_TOKEN=${given[0]} DESKTOP_STARTUP_ID=${given[1]} setsid /usr/bin/google-chrome-stable "${given[@]:2}" &
    done
    sleep 0.05
  done ;;
down)
  touch $B/stop ;;
esac
