#!/usr/bin/env bash
# run-unit.sh NAME CMD... : start CMD as the transient user unit voice-bench-NAME; log in the bench folder.
# MemoryMax and the OOM score make an engine of ours the first thing to die, never the desktop.
set -euo pipefail
name=$1; shift
bench=$HOME/.local/share/dxb/voice-bench-20261224
systemctl --user reset-failed "voice-bench-$name" 2>/dev/null || true
exec systemd-run --user --quiet --collect --unit="voice-bench-$name" \
  -p MemoryMax=13G -p MemorySwapMax=1G -p OOMScoreAdjust=700 \
  -p StandardOutput="append:$bench/logs/$name.log" -p StandardError="append:$bench/logs/$name.log" \
  -E PATH="$PATH" -E HOME="$HOME" "$@"
