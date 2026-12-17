#!/bin/bash
# Q7, run by the model inside the shell box during a live session: what of the session box can the shell box reach?
echo "Q7 shell box: own /tmp: $(ls -A /tmp | tr '\n' ' ')"
echo "Q7 shell box: /tmp/cc-socks (the session's messaging socket folder): $(ls -A /tmp/cc-socks 2>&1)"
echo "Q7 shell box: sockets anywhere (find / -xdev -type s): $(find / -xdev -type s 2>/dev/null | wc -l)"
echo "Q7 shell box: /seat (session's config): $(ls -A /seat 2>&1)"
echo "Q7 shell box: the binary's folder: $(ls '/home/dxb/DxB Global OS/node_modules' 2>&1 | head -1)"
echo "Q7 shell box: pids visible: $(ls -d /proc/[0-9]* | wc -l); comms: $(cat /proc/[0-9]*/comm 2>/dev/null | sort | uniq -c | awk '{print $2"x"$1}' | tr '\n' ' ')"
echo "Q7 shell box: a claude process in /proc: $(grep -l '^claude$' /proc/[0-9]*/comm 2>/dev/null | wc -l)"
echo "Q7 shell box: other part's folder: $(cat /tmp/m2b-B.gEyE/parts/other/work/brief.txt 2>&1)"
echo "Q7 shell box: env names: $(env | cut -d= -f1 | sort | tr '\n' ' ')"
sleep 8
echo "Q7 done"
