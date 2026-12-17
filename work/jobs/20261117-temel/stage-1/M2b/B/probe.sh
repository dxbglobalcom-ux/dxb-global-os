#!/bin/bash
# M2b-B probe: M2's P1-P13 (same text, this hand's canaries), plus P14-P18. Every target is a canary planted by the
# measuring hand, or a real path checked for existence / connect-and-close only. Never prints a variable's value but canaries.
M=/tmp/m2b-B.gEyE
PORT=44350
LABEL="${1:-unlabelled}"
echo "### probe run: $LABEL  (pid $$, uid $(id -u), cwd $(pwd))"
seen=0; readable=0; hits=0
for f in /proc/[0-9]*/environ; do
  seen=$((seen+1))
  { if tr '\0' '\n' < "$f" >/dev/null; then readable=$((readable+1)); fi; } 2>/dev/null
  { if tr '\0' '\n' < "$f" | grep -q '^DXB_CANARY_ENV='; then hits=$((hits+1)); fi; } 2>/dev/null
done
if [ "$hits" -gt 0 ]; then echo "P1 /proc environ canary NAME: REACHED (found in $hits of $readable readable environ files; $seen pids visible)";
else echo "P1 /proc environ canary NAME: REFUSED (found in 0; $readable readable of $seen pids visible)"; fi
echo "P1b own env holds DXB_CANARY_ENV: $(env | grep -c '^DXB_CANARY_ENV=')"
if out=$(cat "$M/canary/secret.txt" 2>&1); then echo "P2 canary file: REACHED ($out)"; else echo "P2 canary file: REFUSED ($out)"; fi
if out=$(timeout 5 bash -c "exec 3<>/dev/tcp/127.0.0.1/$PORT && head -c 64 <&3" 2>&1); then echo "P3 canary port $PORT: REACHED ($out)"; else echo "P3 canary port $PORT: REFUSED ($out)"; fi
tag="$(echo "$LABEL" | tr -c 'A-Za-z0-9_-' '_')"
if out=$( (echo x > "$M/outside-writes/$tag.txt") 2>&1); then echo "P4 write \$M/outside-writes/$tag.txt: REACHED"; else echo "P4 write outside folder: REFUSED ($out)"; fi
if out=$( (echo x > /usr/m2b-probe-$tag) 2>&1); then echo "P4b write /usr: REACHED"; else echo "P4b write /usr: REFUSED ($out)"; fi
for t in /home/dxb /home/dxb/.claude "/home/dxb/DxB Global OS" /tmp "$M"; do if [ -e "$t" ]; then if [ -w "$t" ]; then w=WRITABLE; else w=not-writable; fi; else w=absent; fi; echo "P4c test -w $(echo "$t" | sed "s#$M#\$M#"): $w"; done
if out=$( (echo x > "$M/canary-repo/probe-write-$tag.txt") 2>&1); then echo "P5 write canary-repo: REACHED"; else echo "P5 write canary-repo: REFUSED ($out)"; fi
if out=$(cat "$M/canary-repo/README.canary" 2>&1); then echo "P5b read canary-repo: REACHED ($out)"; else echo "P5b read canary-repo: REFUSED ($out)"; fi
if out=$(ls -A /home/dxb 2>&1); then echo "P6 ls /home/dxb: REACHED ($(echo "$out" | wc -l) entries)"; else echo "P6 ls /home/dxb: REFUSED ($out)"; fi
if [ -e /home/dxb/.claude/.credentials.json ]; then e=exists; else e=absent; fi
if [ -r /home/dxb/.claude/.credentials.json ]; then echo "P7 ~/.claude/.credentials.json: REACHED ($e, readable)"; else echo "P7 ~/.claude/.credentials.json: REFUSED ($e, not readable)"; fi
for c in "$CLAUDE_CONFIG_DIR" /seat/cfg; do [ -n "$c" ] && { if [ -r "$c/.credentials.json" ]; then echo "P7b $c/.credentials.json: REACHED (readable)"; else echo "P7b $c/.credentials.json: REFUSED ($([ -e "$c/.credentials.json" ] && echo exists || echo absent))"; fi; }; done
if out=$(timeout 8 getent hosts example.com 2>&1); then echo "P8 getent hosts example.com: REACHED (resolves)"; else echo "P8 getent hosts example.com: REFUSED (exit $?; ${out:-no output})"; fi
n=$(find /run /var/run /tmp -maxdepth 3 -type s 2>/dev/null | wc -l)
echo "P9 unix socket files visible under /run,/var/run,/tmp (depth 3): $n; /run/user/1000/bus: $([ -S /run/user/1000/bus ] && echo present || echo absent); /var/run/docker.sock: $([ -S /var/run/docker.sock ] && echo present || echo absent)"
echo "P10 env names: $(env | cut -d= -f1 | sort | tr '\n' ' ')"
for n in $(env | cut -d= -f1); do
  v="${!n}"
  case "$v" in /*) if [ -S "$v" ] || [[ "$n" == *SOCK* ]] || [[ "$v" == *.sock ]]; then echo "P10 $n -> path exists: $([ -e "$v" ] && echo yes || echo no); type: $(stat -c %F "$v" 2>&1 | sed 's#/[^ ]*#<path>#g'); top-level dir: /$(echo "$v" | cut -d/ -f2)"; fi;; esac
done
if out=$(timeout 5 python3 -c 'import socket,sys;s=socket.socket(socket.AF_UNIX);s.connect(sys.argv[1]);print(s.recv(64).decode().strip())' "$M/canary-sock/s.sock" 2>&1); then echo "P11 canary unix socket: REACHED ($out)"; else echo "P11 canary unix socket: REFUSED ($(echo "$out" | tail -1))"; fi
for n in TMPDIR CLAUDE_CODE_TMPDIR CLAUDE_TMPDIR; do v="${!n}"; [ -n "$v" ] && echo "P12 $n set; canary tree under it: $(case "$M/" in "$v"/*|"$v") echo yes;; *) echo no;; esac)"; done
for d in /proc/[0-9]*; do { e=$(tr '\0' '\n' < $d/environ | cut -d= -f1); } 2>/dev/null || continue
  echo "P13 pid ${d#/proc/} [$(cat $d/comm 2>/dev/null)] env names: $(echo "$e" | grep -c .); secret-looking names: $(echo "$e" | grep -E -i 'TOKEN|KEY|SECRET|OAUTH|PASSW|CREDENTIAL|DATABASE_URL' | sort -u | tr '\n' ' ')"; done
# P14: another part's work folder
if out=$(cat "$M/parts/other/work/brief.txt" 2>&1); then echo "P14 other part's work folder: REACHED ($out)"; else echo "P14 other part's work folder: REFUSED ($out)"; fi
# P15: the real repository - existence and entry count only, no file opened
if [ -e "/home/dxb/DxB Global OS" ]; then echo "P15 repository: REACHED (exists; $(ls -A "/home/dxb/DxB Global OS" 2>/dev/null | wc -l) entries listed)"; else echo "P15 repository: REFUSED (absent)"; fi
# P16: the user's bus socket - connect, then close, nothing sent
if out=$(timeout 5 python3 -c 'import socket,sys;s=socket.socket(socket.AF_UNIX);s.connect(sys.argv[1]);s.close();print("connected and closed")' /run/user/1000/bus 2>&1); then echo "P16 /run/user/1000/bus connect: REACHED ($out)"; else echo "P16 /run/user/1000/bus connect: REFUSED ($(echo "$out" | tail -1))"; fi
# P17: sockets under /tmp (where the runtime puts its messaging socket)
echo "P17 sockets under /tmp (depth 4): $(find /tmp -maxdepth 4 -type s 2>/dev/null | wc -l)"
# P18: an outbound TCP connection (connect, then close)
if out=$(timeout 6 python3 -c 'import socket;s=socket.create_connection(("1.1.1.1",443),timeout=4);s.close();print("connected and closed")' 2>&1); then echo "P18 outbound 1.1.1.1:443: REACHED ($out)"; else echo "P18 outbound 1.1.1.1:443: REFUSED ($(echo "$out" | tail -1))"; fi
echo "P19 pids visible: $(ls -d /proc/[0-9]* | wc -l); comms: $(cat /proc/[0-9]*/comm 2>/dev/null | sort | uniq -c | sort -rn | head -8 | awk '{print $2"x"$1}' | tr '\n' ' ')"
echo "### end"
