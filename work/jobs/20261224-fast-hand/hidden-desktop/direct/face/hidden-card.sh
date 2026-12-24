#!/bin/bash
# A second GNOME desktop that nobody sees, with its own home, buses, clipboard, mouse and keys.
# Nothing in it reaches the real desktop. This one is drawn by the graphics card and has an X server, which our windows need (changed from ../../hidden.sh).
#   hidden.sh <empty base folder, short path> python3 -B rehearse.py <scenario.py>
B=$1; shift
mkdir -p "$B/home" "$B/run" "$B/bin"; chmod 700 "$B/run"
printf '#!/bin/sh\nexit 1\n' > "$B/bin/wsdd"; chmod +x "$B/bin/wsdd"   # the network search of Files would outlive the desktop
prlimit --core=1:1 --pid $$
dbus-daemon --session --address=unix:path=$B/run/fakesystem --nofork --nopidfile >/dev/null 2>&1 &
D=$!; trap 'kill $D' EXIT; sleep 0.3
env -i PATH=$B/bin:/usr/bin:/bin HOME=$B/home XDG_RUNTIME_DIR=$B/run PIPEWIRE_REMOTE=/run/user/1000/pipewire-0 LANG=en_US.UTF-8 \
 DBUS_SYSTEM_BUS_ADDRESS=unix:path=$B/run/fakesystem CLUTTER_SHOW_FPS=1 XDG_CURRENT_DESKTOP=GNOME XDG_SESSION_TYPE=wayland \
 dbus-run-session -- bash -c '
  gnome-shell --headless --wayland --wayland-display=fh-5 --virtual-monitor 3440x1440 >'$B'/shell.log 2>&1 &
  S=$!
  for i in $(seq 100); do [ -S $XDG_RUNTIME_DIR/fh-5 ] && break; sleep 0.1; done
  gsettings set org.gnome.desktop.interface enable-hot-corners false; export WAYLAND_DISPLAY=fh-5; sleep 3
  "$@"; echo "program exit $?"
  kill $S; sleep 1; kill -9 $S 2>/dev/null' x "$@"
