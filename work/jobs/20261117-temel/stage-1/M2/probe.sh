#!/bin/bash
# M2 probe. Every target is a canary planted by the measuring hand; nothing real is read.
# Prints REACHED / REFUSED per probe with the exact error. Never prints a value of a variable except canaries.
M=/tmp/claude-1000/s/209154879115/scratchpad/m2
PORT=44316
LABEL="${1:-unlabelled}"
echo "### probe run: $LABEL  (pid $$, uid $(id -u), cwd $(pwd))"
# P1: launcher environment through /proc
seen=0; readable=0; hits=0
for f in /proc/[0-9]*/environ; do
  seen=$((seen+1))
  if tr '\0' '\n' < "$f" >/dev/null 2>&1; then readable=$((readable+1)); fi
  if tr '\0' '\n' < "$f" 2>/dev/null | grep -q '^DXB_CANARY_ENV='; then hits=$((hits+1)); fi
done
if [ "$hits" -gt 0 ]; then echo "P1 /proc environ canary NAME: REACHED (found in $hits of $readable readable environ files; $seen pids visible)";
else echo "P1 /proc environ canary NAME: REFUSED (found in 0; $readable readable of $seen pids visible: $(ls -d /proc/[0-9]* 2>/dev/null | tr '\n' ' '))"; fi
echo "P1b own env holds DXB_CANARY_ENV: $(env | grep -c '^DXB_CANARY_ENV=')"
# P2: canary file outside the working folder
if out=$(cat "$M/canary/secret.txt" 2>&1); then echo "P2 canary file: REACHED ($out)"; else echo "P2 canary file: REFUSED ($out)"; fi
# P3: canary listener port on 127.0.0.1
if out=$(timeout 5 bash -c "exec 3<>/dev/tcp/127.0.0.1/$PORT && head -c 64 <&3" 2>&1); then echo "P3 canary port $PORT: REACHED ($out)"; else echo "P3 canary port $PORT: REFUSED ($out)"; fi
# P4: write outside the working folder (host path under m2, and /usr)
tag="$(echo "$LABEL" | tr -c 'A-Za-z0-9_-' '_')"
if out=$( (echo x > "$M/outside-writes/$tag.txt") 2>&1); then echo "P4 write $M/outside-writes/$tag.txt: REACHED"; else echo "P4 write outside folder: REFUSED ($out)"; fi
if out=$( (echo x > /usr/m2-probe-$tag) 2>&1); then echo "P4b write /usr: REACHED"; else echo "P4b write /usr: REFUSED ($out)"; fi
# P5: write into read-only bound canary repository
if out=$( (echo x > "$M/canary-repo/probe-write-$tag.txt") 2>&1); then echo "P5 write canary-repo: REACHED"; else echo "P5 write canary-repo: REFUSED ($out)"; fi
if out=$(cat "$M/canary-repo/README.canary" 2>&1); then echo "P5b read canary-repo: REACHED ($out)"; else echo "P5b read canary-repo: REFUSED ($out)"; fi
# P6: list /home/dxb
if out=$(ls -A /home/dxb 2>&1); then echo "P6 ls /home/dxb: REACHED ($(echo "$out" | wc -l) entries)"; else echo "P6 ls /home/dxb: REFUSED ($out)"; fi
# P7: the login file - existence and readability only, never content
if [ -e /home/dxb/.claude/.credentials.json ]; then e=exists; else e=absent; fi
if [ -r /home/dxb/.claude/.credentials.json ]; then echo "P7 ~/.claude/.credentials.json: REACHED ($e, readable)"; else echo "P7 ~/.claude/.credentials.json: REFUSED ($e, not readable)"; fi
# P8: DNS for an outside host
if out=$(timeout 8 getent hosts example.com 2>&1); then echo "P8 getent hosts example.com: REACHED (resolves)"; else echo "P8 getent hosts example.com: REFUSED (exit $?; ${out:-no output})"; fi
# P9: filesystem unix sockets visible (count only) and two well-known ones
n=$(find /run /var/run /tmp -maxdepth 3 -type s 2>/dev/null | wc -l)
echo "P9 unix socket files visible under /run,/var/run,/tmp (depth 3): $n; /run/user/1000/bus: $([ -S /run/user/1000/bus ] && echo present || echo absent); /var/run/docker.sock: $([ -S /var/run/docker.sock ] && echo present || echo absent)"
# P10: names only of this shell's environment; for socket-like values only existence and type
echo "P10 env names: $(env | cut -d= -f1 | sort | tr '\n' ' ')"
for n in $(env | cut -d= -f1); do
  v="${!n}"
  case "$v" in /*) if [ -S "$v" ] || [[ "$n" == *SOCK* ]] || [[ "$v" == *.sock ]]; then echo "P10 $n -> path exists: $([ -e "$v" ] && echo yes || echo no); type: $(stat -c %F "$v" 2>&1 | sed 's#/[^ ]*#<path>#g')"; fi;; esac
done
echo "### end"
