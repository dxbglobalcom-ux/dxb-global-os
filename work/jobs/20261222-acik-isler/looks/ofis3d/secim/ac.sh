#!/bin/bash
# Shows him both offices: a local server, then his own 3D window (his everyday Chrome has 3D switched off, and is left alone).
D=/home/dxb/.local/share/dxb/ofis-secim; P=8461
systemctl --user is-active --quiet dxb-ofis-secim || systemd-run --user --collect --quiet --unit=dxb-ofis-secim python3 -I -m http.server $P --bind 127.0.0.1 --directory "$D"
for i in $(seq 20); do curl -s -o /dev/null "http://127.0.0.1:$P/" && break; sleep .2; done
exec systemd-run --user --collect --quiet --setenv=WAYLAND_DISPLAY="${WAYLAND_DISPLAY:-wayland-0}" --setenv=DISPLAY="${DISPLAY:-:0}" --setenv=XDG_SESSION_TYPE=wayland google-chrome --user-data-dir="$HOME/.local/share/dxb/dubai-3d-window" --no-first-run --no-default-browser-check --start-maximized --app="http://127.0.0.1:$P/"
