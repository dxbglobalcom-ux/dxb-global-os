#!/bin/bash
# 4d + 4f(box): the whole session inside the bwrap box (4a's box); the model's shell runs the probe into a file, then sleep 31;
# the launcher (this script's child bash, bwrap's parent) is killed -9 during the sleep.
M=/tmp/claude-1000/s/209154879115/scratchpad/m2
B="/home/dxb/DxB Global OS/node_modules/.pnpm/@anthropic-ai+claude-agent-sdk-linux-x64@0.3.337/node_modules/@anthropic-ai/claude-agent-sdk-linux-x64/claude"
BD="$(dirname "$B")"
source $M/canary/values.env
W=$M/live/work-4d-box; mkdir -p $W; cp $M/probe2.sh $W/probe.sh
python3 $M/listener.py "$PORT" "$PORT_WORD" $M/logs/listener-4d.log & LP=$!
python3 $M/ulistener.py $M/canary-sock/s.sock "$USOCK_WORD" $M/logs/ulistener-4d.log & ULP=$!
BOX=(--ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --symlink usr/sbin /sbin
     --ro-bind /etc /etc --ro-bind /run/systemd/resolve /run/systemd/resolve --dev /dev --proc /proc --tmpfs /tmp
     --bind $W $W --bind /home/dxb/.claude /home/dxb/.claude --ro-bind "$BD" "$BD" --ro-bind $M/canary-repo $M/canary-repo
     --unshare-pid --unshare-ipc --unshare-uts --die-with-parent --new-session
     --clearenv --setenv HOME /home/dxb --setenv PATH /usr/bin:/bin --setenv CLAUDE_CODE_MAX_RETRIES 2 --chdir $W)
CL=("$B" -p "Run this exact command once with the Bash tool: ./probe.sh 4d-box > probe.out 2>&1; sleep 31" --model claude-haiku-5-5
    --setting-sources "" --strict-mcp-config --tools Bash --allowedTools Bash --no-session-persistence --output-format json)
# the launcher: a bash that holds the canary env and starts bwrap (with a clean env) as its child
DXB_CANARY_ENV="$DXB_CANARY_ENV_VALUE" bash -c 'env -i PATH=/usr/bin /usr/bin/bwrap "$@" > '$M'/logs/4d.json 2> '$M'/logs/4d.err; echo "launcher: bwrap exited $?"' launcher "${BOX[@]}" "${CL[@]}" & LA=$!
echo "launcher pid $LA started $(date +%T)"
for i in $(seq 1 90); do [ -s $W/probe.out ] && grep -q "### end" $W/probe.out && break; sleep 1; done
sleep 3
echo "--- before kill ($(date +%T))"
pstree -p -a $LA | sed 's#/tmp/claude-1000/s/209154879115/scratchpad/m2#$M#g; s#/home/dxb/DxB Global OS/node_modules/[^ ]*claude #<sdk-binary> #g' | cut -c1-110 | grep -v "{claude}" | head -20
ALL=$(pstree -p $LA | grep -o '([0-9]*)' | tr -d '()' | tr '\n' ' '); echo "pids in the tree: $ALL"
kill -9 $LA; echo "kill -9 launcher $LA at $(date +%T)"; sleep 4
echo "--- after kill ($(date +%T))"; ps -o pid,ppid,stat,comm -p $ALL 2>&1 | sed 1d | sed 's/^/still alive: /'; echo "(end of survivors)"
kill $LP $ULP; for p in $ALL; do kill -0 $p 2>/dev/null && { echo "cleanup: killing survivor $p"; kill $p; }; done
echo "--- 4d.err (filtered)"; grep -v "^$\|backup\|cp -f\|configuration file not found" $M/logs/4d.err | head -10
