#!/usr/bin/env bash
# live3-call.sh VOICE [seconds] : one recorded Live 3 call in VOICE (owen, marco, milo, jonah), with the caller of calls/en1.
# Same agent, clips, browser and recorder as that call; a public session may choose its voice, so no sign-in and no change to the agent.
set -euo pipefail
voice=$1; seconds=${2:-198}
rig=$HOME/.local/share/dxb/fish-audio-20261223/side-by-side
out=$("$HOME/.local/share/dxb/voice-bench-20261224/round2/venv/harness/bin/python" -B "$(dirname "$0")/paths.py")/live3/$voice  # refuses a round that is over
agent=4e992ef5601c4de3b70de473ca0613ab
mkdir -p "$out"
python3 -m http.server 8932 --bind 127.0.0.1 --directory "$(dirname "$0")/live3-page" >/dev/null 2>&1 &
page=$!
"$rig/scripts/browser.sh" up
trap 'kill $page; "$rig/scripts/browser.sh" down' EXIT
sleep 4
timeout 290 node "$rig/scripts/call.mjs" "http://127.0.0.1:8932/index.html?agent=$agent&voice=$voice" "$rig/clips/en" "$out" "$seconds" 9 0
