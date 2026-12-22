#!/usr/bin/env bash
# Installs his office: the service behind it, its icon on his Desktop, and its opening when he signs in. Safe to run
# again; run it after a change of the server too. The hand inside VS Code is installed by tools/vscode-open-jobs/install.sh.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
UNIT_DIR="${HOME}/.config/systemd/user"
UNIT="dxb-open-jobs.service"
ADDRESS="http://127.0.0.1:8197/"

ICON="${HOME}/.local/share/icons/hicolor/512x512/apps/dxb-ofisim.png"
DOOR="$(xdg-user-dir DESKTOP)/DxB Ofisim.desktop"
AUTOSTART="${HOME}/.config/autostart/dxb-ofisim.desktop"

mkdir -p "$(dirname "${ICON}")" "$(dirname "${AUTOSTART}")"
cp "${HERE}/page/icon.png" "${ICON}"
door() {
  cat <<DOOR
[Desktop Entry]
Type=Application
Name=DxB Ofisim
Comment=Yarım kalan işleriniz, ofisinizde
Icon=${ICON}
Exec="${HERE}/open.sh"
Terminal=false
StartupNotify=true
StartupWMClass=dxb-ofisim
DOOR
}
door > "${DOOR}"
chmod u+x "${DOOR}"
gio set "${DOOR}" metadata::trusted true || echo "the icon asks once whether it may be started: right click, Allow Launching" >&2
{ door; echo "X-GNOME-Autostart-Delay=6"; } > "${AUTOSTART}"

mkdir -p "${UNIT_DIR}"
cp "${HERE}/../systemd/${UNIT}" "${UNIT_DIR}/"
systemctl --user daemon-reload
systemctl --user enable "${UNIT}"
systemctl --user restart "${UNIT}"

for _ in $(seq 40); do
  if curl --silent --fail --output /dev/null "${ADDRESS}"; then
    echo "the office answers: ${ADDRESS}"
    exit 0
  fi
  sleep 0.25
done
echo "the office does not answer; its log: journalctl --user -u ${UNIT} -n 40" >&2
exit 1
