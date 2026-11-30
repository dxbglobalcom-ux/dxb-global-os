#!/usr/bin/env bash
# Install/refresh the DXB systemd USER units and start them. User units need no
# sudo; they live with the CEO's login session.
# Re-run safe: cp + daemon-reload + enable --now is idempotent.
#
# One resident service — the board — plus two timers: the weekly screenshot
# sweep and the nightly backup.
set -euo pipefail

UNIT_DIR="${HOME}/.config/systemd/user"
SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

mkdir -p "${UNIT_DIR}"

# B36 · 2026-08-24, on the CEO's ruling — the weekly screenshot sweep. Both files
# used to exist ONLY on this machine, hand-written and in no repository, so the
# nightly failure they produced could not be fixed anywhere but by hand. They are
# under version control now and this installer owns them.
cp "${SRC_DIR}/dxb-screenshot-cleanup.service" "${UNIT_DIR}/"
cp "${SRC_DIR}/dxb-screenshot-cleanup.timer" "${UNIT_DIR}/"

# 2026-08-26, on his order "takip etmek istiorm" — the readable open-work board.
# It redraws var/board/tahta.html within a second of the board, the Turkish
# index or HEAD moving, so the page he keeps open is a
# window rather than a photograph. Reads files, writes one HTML file, nothing else.
cp "${SRC_DIR}/dxb-board.service" "${UNIT_DIR}/"

# 2026-08-27 — the holding's nightly copy, RESTORED after the move to the
# workstation left its schedule behind on the X230 (the script's own header still
# installs a cron line under /home/ghost). Measured that day: no crontab for this
# user, no dxb timer, last automatic dump 2026-08-13 — thirteen nights in which
# the company existed on one desk and nowhere else.
cp "${SRC_DIR}/dxb-backup.service" "${UNIT_DIR}/"
cp "${SRC_DIR}/dxb-backup.timer" "${UNIT_DIR}/"
# B72, 2026-11-22 — started by dxb-backup.service's OnFailure=, never enabled.
cp "${SRC_DIR}/dxb-backup-alert.service" "${UNIT_DIR}/"

systemctl --user daemon-reload
systemctl --user enable dxb-board.service
# A oneshot unit is enabled by its TIMER, never by itself.
systemctl --user reset-failed dxb-screenshot-cleanup.service 2>/dev/null || true
systemctl --user enable --now dxb-screenshot-cleanup.timer
# A oneshot unit is enabled by its TIMER, never by itself (same rule as above).
systemctl --user reset-failed dxb-backup.service 2>/dev/null || true
systemctl --user enable --now dxb-backup.timer
systemctl --user restart dxb-board.service

# Survive logout/idle on the CEO terminal (needs one-time sudo if not yet on;
# failure is non-fatal — units still run while logged in).
loginctl enable-linger "$(whoami)" 2>/dev/null || true

echo "--- status ---"
systemctl --user --no-pager --lines 3 status dxb-board.service || true
systemctl --user --no-pager list-timers dxb-screenshot-cleanup.timer dxb-backup.timer || true
