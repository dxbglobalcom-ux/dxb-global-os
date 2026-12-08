#!/bin/bash
R="/home/dxb/DxB Global OS"; S=/tmp/claude-1000/s/043698010452/scratchpad/ports
bench() { env -i PATH="$PATH" HOME="$HOME" node "$R/foundation/bench/src/cli.ts" "$@" 2>/dev/null | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
trap 'echo "== down: $(bench down) / $(bench status)"' EXIT
echo "== $(date -Is) before: $(bench status)"; echo "== up: $(bench up)"
ip=$(docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}} {{.Gateway}}{{end}}' supabase_db_DxB_Foundation); echo "db container ip and gateway: $ip"
python3 "$S/<scan-every-port.py | the-four-ports.py>" $ip
