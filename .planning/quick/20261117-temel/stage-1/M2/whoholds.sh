#!/bin/bash
for d in /proc/[0-9]*; do p=${d#/proc/}; a=$(tr '\0' ' ' < $d/cmdline 2>/dev/null | cut -c1-60)
  if tr '\0' '\n' < $d/environ >/dev/null 2>&1; then r=readable; c=$(tr '\0' '\n' < $d/environ | grep -c '^DXB_CANARY_ENV='); n=$(tr '\0' '\n' < $d/environ | grep -c .); else r=unreadable; c=-; n=-; fi
  echo "pid $p [$a] environ $r canary-name-count=$c var-count=$n"; done 2>/dev/null | grep -v unreadable | head -20
echo "unreadable count: $(for d in /proc/[0-9]*; do tr '\0' '\n' < $d/environ >/dev/null 2>&1 || echo x; done 2>/dev/null | wc -l)"
