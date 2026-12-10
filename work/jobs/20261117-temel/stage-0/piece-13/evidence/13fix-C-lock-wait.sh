#!/bin/bash
# Piece 13 SPEC §9.1 item 6 — the measurement before anything is built for it (hand C, 2026-12-08).
#
# Bench `up` started in a process group of its own (as the command's starter starts it), killed outright with
# SIGKILL to that group once a container of the project shows — the make living on in its own group with the host
# lock — and then `down` given DXB_FOUNDATION_LOCK_WAIT=200 with PATH and HOME alone. Holds when `down` answers
# INSTANCE_DOWN (exit 0) and `status` after it INSTANCE_ABSENT. Run under the one bench flock; it ends with no
# instance standing (its trap heals with a waiting `down` if a step fails).
set -u
R="/home/dxb/DxB Global OS"
B="$R/foundation/bench/src/cli.ts"
LOCK="$HOME/.local/state/dxb/foundation-bench/host.lock"
S=/tmp/claude-1000/s/043698010452/scratchpad/lock-wait-$(date +%s)
mkdir -p "$S"
LABEL="label=com.supabase.cli.project=DxB_Foundation"
now() { date -u +%H:%M:%S.%3N; }
say() { echo "$(now) $*"; }
bench() { env -i PATH="$PATH" HOME="$HOME" node "$B" "$@" 2>>"$S/bench.err"; }
lockState() { if flock -n "$LOCK" true; then echo free; else echo held; fi; }

heal() {
  local last
  last=$(bench status | tail -1)
  if [ "$last" != "INSTANCE_ABSENT" ]; then
    say "heal: status said '$last' — down with the lock wait"
    env -i PATH="$PATH" HOME="$HOME" DXB_FOUNDATION_LOCK_WAIT=60 timeout 90 node "$B" down 2>>"$S/bench.err" | tail -1
  fi
  say "end: $(bench status | tail -1)"
}
trap heal EXIT

before=$(bench status | tail -1)
say "status before: $before"
[ "$before" = "INSTANCE_ABSENT" ] || { say "an instance stands before the measurement: nothing is started"; trap - EXIT; exit 3; }

setsid env -i PATH="$PATH" HOME="$HOME" node "$B" up >"$S/up.out" 2>"$S/up.err" &
UP=$!
sleep 0.3
read -r -a STAT < <(sed 's/^.*) //' "/proc/$UP/stat")
say "up started: pid=$UP pgid=${STAT[2]} (a group of its own: $([ "${STAT[2]}" = "$UP" ] && echo yes || echo no))"

shown=0
for _ in $(seq 1 150); do
  shown=$(docker ps -q --filter "$LABEL" | wc -l)
  [ "$shown" -gt 0 ] && break
  sleep 0.2
done
say "containers of the project shown: $shown"
say "the processes of up's group and of the make, before the kill:"
ps -eo pid,pgid,ppid,stat,etimes,args | awk -v g="$UP" 'NR==1 || $2==g || /supabase start/' | grep -v awk | sed 's/^/    /'
say "host lock before the kill: $(lockState)"

kill -KILL -- "-$UP"
say "up killed outright: SIGKILL to its group $UP"
sleep 1
say "after the kill — up's group alive: $(ps -eo pgid= | awk -v g="$UP" '$1==g' | wc -l) processes; the make:"
ps -eo pid,pgid,ppid,stat,etimes,args | awk 'NR==1 || /supabase start/' | grep -v awk | sed 's/^/    /'
say "host lock after the kill: $(lockState)"
say "status after the kill: $(bench status | tail -1)"

t0=$(date +%s%N)
down=$(env -i PATH="$PATH" HOME="$HOME" DXB_FOUNDATION_LOCK_WAIT=200 timeout 100 node "$B" down 2>>"$S/down.err")
code=$?
t1=$(date +%s%N)
say "down given DXB_FOUNDATION_LOCK_WAIT=200: last line '$(echo "$down" | tail -1)' exit=$code seconds=$(( (t1 - t0) / 1000000 ))ms"
say "status after the down: $(bench status | tail -1) — containers of the project: $(docker ps -aq --filter "$LABEL" | wc -l)"
say "the down's stderr:"
sed 's/^/    /' "$S/down.err"
