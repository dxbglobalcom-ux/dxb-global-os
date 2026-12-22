#!/usr/bin/env bash
# Installs and starts the service of the screen "İşlerim". Safe to run again; run it after a change of the server too.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
UNIT_DIR="${HOME}/.config/systemd/user"
UNIT="dxb-open-jobs.service"
ADDRESS="http://127.0.0.1:8197/"

mkdir -p "${UNIT_DIR}"
cp "${HERE}/../systemd/${UNIT}" "${UNIT_DIR}/"
systemctl --user daemon-reload
systemctl --user enable "${UNIT}"
systemctl --user restart "${UNIT}"

for _ in $(seq 40); do
  if curl --silent --fail --output /dev/null "${ADDRESS}"; then
    echo "the screen answers: ${ADDRESS}"
    exit 0
  fi
  sleep 0.25
done
echo "the screen does not answer; its log: journalctl --user -u ${UNIT} -n 40" >&2
exit 1
