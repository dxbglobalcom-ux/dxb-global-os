#!/bin/bash
# Opens the 3D dashboard in its own window and own profile: his everyday Chrome has hardware acceleration switched off.
D="$(dirname "$(readlink -f "$0")")"
exec systemd-run --user --collect --quiet --setenv=WAYLAND_DISPLAY="${WAYLAND_DISPLAY:-wayland-0}" --setenv=DISPLAY="${DISPLAY:-:0}" --setenv=XDG_SESSION_TYPE=wayland google-chrome --user-data-dir="$HOME/.local/share/dxb/dubai-3d-window" --no-first-run --no-default-browser-check --start-maximized --app="file://${D// /%20}/Dubai%203D.html"
