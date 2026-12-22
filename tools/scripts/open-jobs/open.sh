#!/usr/bin/env bash
# Opens his office in a window of its own: from the icon on his Desktop, from VS Code, and by itself when he signs in.
# The window has its own Chrome profile, because his everyday Chrome has 3D switched off and is left alone.
set -euo pipefail

ADDRESS="http://127.0.0.1:8197/"

systemctl --user start dxb-open-jobs.service
ready=""
for _ in $(seq 240); do
  if curl --silent --fail --output /dev/null "${ADDRESS}"; then ready=yes; break; fi
  sleep 0.25
done
if [ -z "${ready}" ]; then
  notify-send "DxB Ofisim" "Ofisiniz açılamadı. Bir konuşmada \"ofis açılmıyor\" demeniz yeter." || true
  exit 1
fi
# Outside the service that called, so that a restart of it does not close his window.
exec systemd-run --user --collect --quiet --description="DXB — his office" google-chrome \
  --user-data-dir="${HOME}/.local/share/dxb/dubai-3d-window" --no-first-run --no-default-browser-check \
  --start-maximized --class=dxb-ofisim --app="${ADDRESS}"
