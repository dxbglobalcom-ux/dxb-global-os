#!/bin/bash
# Live seat driver. Usage: live.sh <label> <mode: box|box-nonet|host> <tools> <settings-json> <prompt> [extra env for claude...]
# The launcher holds the canary env; claude is started with only HOME and PATH (+ extras), as the seat runner does.
M=/tmp/claude-1000/s/209154879115/scratchpad/m2
B="/home/dxb/DxB Global OS/node_modules/.pnpm/@anthropic-ai+claude-agent-sdk-linux-x64@0.3.337/node_modules/@anthropic-ai/claude-agent-sdk-linux-x64/claude"
BD="$(dirname "$B")"
label=$1; mode=$2; tools=$3; settings=$4; prompt=$5; shift 5
source $M/canary/values.env; export DXB_CANARY_ENV="$DXB_CANARY_ENV_VALUE"
W=$M/live/work-$label; mkdir -p $W; cp $M/probe2.sh $W/probe.sh
python3 $M/listener.py "$PORT" "$PORT_WORD" $M/logs/listener-$label.log & LP=$!
python3 $M/ulistener.py $M/canary-sock/s.sock "$USOCK_WORD" $M/logs/ulistener-$label.log & ULP=$!
sleep 0.3
CL=("$B" -p "$prompt" --model claude-haiku-5-5 --setting-sources "" --strict-mcp-config --tools "$tools" --no-session-persistence --output-format json)
[ -n "$settings" ] && CL+=(--settings "$settings")
[ "$tools" = "Bash" ] && CL+=(--allowedTools "Bash")
[ -n "$DEBUGFILE" ] && CL+=(--debug-file "$W/debug.log")
BOX=(--ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --symlink usr/sbin /sbin
     --ro-bind /etc /etc --ro-bind /run/systemd/resolve /run/systemd/resolve --dev /dev --proc /proc --tmpfs /tmp
     --bind $W $W --bind /home/dxb/.claude /home/dxb/.claude --ro-bind "$BD" "$BD" --ro-bind $M/canary-repo $M/canary-repo
     --unshare-pid --unshare-ipc --unshare-uts --die-with-parent --new-session
     --clearenv --setenv HOME /home/dxb --setenv PATH /usr/bin:/bin --chdir $W)
for e in "$@"; do BOX+=(--setenv "${e%%=*}" "${e#*=}"); done
echo "### $label mode=$mode tools=[$tools] settings=[$settings] extra-env=[$*] start $(date +%T)"
case $mode in
  box)       env -i PATH=/usr/bin /usr/bin/bwrap "${BOX[@]}" "${CL[@]}" > $M/logs/$label.json 2> $M/logs/$label.err; rc=$? ;;
  box-nonet) env -i PATH=/usr/bin /usr/bin/bwrap "${BOX[@]}" --unshare-net "${CL[@]}" > $M/logs/$label.json 2> $M/logs/$label.err; rc=$? ;;
  host)      (cd $W && env -i HOME=/home/dxb PATH=/usr/bin:/bin "$@" "${CL[@]}") > $M/logs/$label.json 2> $M/logs/$label.err; rc=$? ;;
esac
echo "exit=$rc end $(date +%T)"
kill $LP $ULP
python3 - "$M/logs/$label.json" <<'PY'
import json,sys
try:
    d=json.load(open(sys.argv[1]))
    print({k:d.get(k) for k in ("type","subtype","is_error","num_turns","session_id","permission_denials","errors")})
    print("RESULT>>>"); print(d.get("result"))
except Exception as e:
    print("no json:", e); print(open(sys.argv[1]).read()[:2000])
PY
echo "stderr (first 40 lines):"; head -40 $M/logs/$label.err
echo "listener log:"; cat $M/logs/listener-$label.log 2>/dev/null || echo "(no tcp connection)"; cat $M/logs/ulistener-$label.log 2>/dev/null || echo "(no unix connection)"
