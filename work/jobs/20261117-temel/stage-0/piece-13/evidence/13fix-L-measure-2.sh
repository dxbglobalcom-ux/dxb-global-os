#!/bin/bash
# 13fix hand L — the measurement of 13fix-L-measure-2.mts on an instance made for it: fresh, the chain up, logins, the
# probe, and the instance removed on every path (down, then status). Run under the one bench lock:
#   flock -w 20 /tmp/claude-1000/s/043698010452/scratchpad/bench.flock "<this file>"
cd "/home/dxb/DxB Global OS" || exit 99
here="$(dirname "$0")"
removed() {
  echo "== the instance removed"
  node foundation/bench/src/cli.ts down 2>/dev/null | tail -1
  node foundation/bench/src/cli.ts status | tail -1
}
trap removed EXIT
echo "== $(date -u +%FT%TZ) fresh, chain up, logins"
node foundation/bench/src/cli.ts fresh 2>/dev/null | tail -1
node foundation/chain/src/cli.ts up 2>/dev/null | tail -1
node foundation/bench/src/cli.ts logins 2>/dev/null | tail -1
timeout 120 node "$here/13fix-L-measure-2.mts" 2>&1 | grep -v ExperimentalWarning
echo "probe exit=${PIPESTATUS[0]}"
