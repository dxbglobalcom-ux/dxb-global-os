#!/usr/bin/env bash
# Astra's first run ended on the Codex usage limit ("try again at 10:55 PM", 2026-11-28): the same brief, when the window opens.
until [ "$(date +%H%M)" -ge 2257 ] || [ "$(date +%H%M)" -lt 0600 ]; do sleep 60; done
exec "/home/dxb/DxB Global OS/.planning/quick/20261117-temel/stage-0/piece-7b/run-astra.sh"
