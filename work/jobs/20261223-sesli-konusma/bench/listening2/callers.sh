#!/usr/bin/env bash
# callers.sh : are the callers the recordings of 2026-12-24? Exit code 1 and the names if not. Nothing makes a caller any more:
# he had them left as they are. They were made once with edge-tts (a woman, voice in exchanges.json), silence cut from both ends.
set -euo pipefail
pins=$(readlink -f "$(dirname "$0")")/callers.sha256
cd "$HOME/.local/share/dxb/voice-bench-20261224/round2/callers"
sha256sum --check --quiet "$pins"
echo "$(wc -l < "$pins") callers, unchanged"
