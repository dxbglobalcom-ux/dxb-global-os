#!/usr/bin/env bash
# freeze-guard — X230 RAM safety valve (CEO order 2026-07-18: "solve the freeze
# in the background, risk-free"). The machine froze three times on 2026-07-18
# with swap exhausted; measured drivers were transient process leaks, not the
# project residents. This sweep kills ONLY known leak patterns:
#
#   1. chroma-mcp: measured spike 10 concurrent x ~200MB. Older than 6 min =
#      stuck, except the claude-mem worker's resident index while calm.
#   2. Playwright headless_shell browsers older than 30 min: design passes
#      finish in minutes; an old headless_shell is an orphan. The CEO's real
#      Chrome is /opt/google/chrome/chrome and is NEVER matched.
#   3. kilo-serve / codex app-server whose parent died (ppid=1): ghost
#      extension hosts (recorded freeze factor, memory note 2026-07-15).
#
#   4. OOM shield — see below. Rewritten 2026-07-29 (C49 reopened).
#
# Never touches: scheduler, next-server, docker containers, claude CLI,
# real Chrome's browser process, VS Code, Postgres, LibreOffice.
#
# ── Why this script exists in the shape it does ─────────────────────────────
# The machine runs ~6.4 GB of live processes on 7.4 GB of RAM, so its 6 GB of
# disk swap sits permanently full (measured 2026-07-29 16:30: swap free 0 of
# 6143 MiB). earlyoom's two conditions are "available memory below 10%" AND
# "free swap below 10%"; the second is therefore always true, and every dip in
# memory becomes a kill. earlyoom then picks the highest oom_score on the
# machine — and Electron raises its own window renderers to oom_score_adj=300,
# which measured 872-894 against 666-700 for everything unshielded. The CEO's
# editor was not unlucky; it was structurally the designated victim, 38 times
# in three days.
#
# An unprivileged process may only RAISE oom_score_adj, never lower it, so the
# editor cannot be protected directly. It is protected indirectly: everything
# whose loss is cheap is pushed above it, in two tiers, so the kernel's own
# victim choice always lands somewhere that costs the CEO nothing or costs him
# one click on Reload.
#
# The 2026-07-28 version of this shield covered only chroma-mcp,
# headless_shell and kilo-serve — small processes that are usually ABSENT at
# the moment of pressure — and it ran from cron once a minute, while earlyoom
# acts within a second of crossing its threshold. Measured result: at 16:30:01
# the guard logged "raised 1 expendable(s)" and at 16:30:54 earlyoom killed a
# VS Code window anyway. Hence the two changes here: a wider shield that always
# has a candidate (the browser's tab renderers), and residency (systemd --user,
# a few seconds) instead of a cron slot it cannot win from.
#
# Root-level relief — earlyoom's own --avoid/--prefer flags, and compressed
# swap (zram) to end the permanent swap saturation — needs a root password this
# process does not have. Recorded on the board as C49's remaining leg.
#
# Environment:
#   FREEZE_GUARD_LOG        log file (default: var/freeze-guard.log)
#   FREEZE_GUARD_STATE      how long each suspended process has stood still
#   FREEZE_GUARD_INTERVAL   seconds between passes; 0/unset = single pass
#   FREEZE_GUARD_DRY_KILL   1 = shield only, never kill (used by the suite)
#   FREEZE_GUARD_PROCS      a written process table read instead of `ps` (suite)
#   FREEZE_GUARD_MEMINFO    meminfo to read (default: /proc/meminfo)
#   FREEZE_GUARD_WORKER_PIDFILE  claude-mem worker pid file
#                           (default: ~/.claude-mem/worker.pid)
set -uo pipefail
# The default log path used to name /home/ghost — the X230 user. The move to
# DXB-Center left it pointing at a directory that does not exist, so the guard
# ran blind: active, sweeping, and unable to write a single line (measured
# 2026-08-21). It now derives its own repository root instead of naming a user.
GUARD_ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../../.." && pwd)"
LOG="${FREEZE_GUARD_LOG:-$GUARD_ROOT/var/freeze-guard.log}"
mkdir -p -- "$(dirname -- "$LOG")" 2>/dev/null || true

# WHO ADOPTS AN ORPHAN HERE.
#
# The widow rule below was written against ppid==1. On a systemd user session
# an orphan is NOT re-parented to init — it is adopted by the per-user manager
# (`systemd --user`), which registers itself as a subreaper. Measured on
# DXB-Center 2026-08-21: a helper deliberately orphaned came back with ppid
# 2477, the user manager, so the rule matched nothing and this machine swept
# NO widowed helpers at all — the exact pile-up the guard exists to prevent.
#
# B24, 2026-08-26 — AND "ADOPTED BY A SUBREAPER" IS NOT THE SAME QUESTION AS
# "IS ITS SESSION GONE". A live application can register itself as a subreaper
# and adopt its own helper; that helper still has a home and must never be
# swept. What this guard is allowed to act on is a REAPER OF LAST RESORT — pid
# 1, this user's manager, or the init a container puts in their place — plus
# the independent evidence below: a helper whose SESSION LEADER no longer
# exists has lost its session whoever adopted it.
REAPERS=" 1 "
for _r in $(pgrep -x systemd -u "$(id -u)" 2>/dev/null); do REAPERS+="$_r "; done
for _r in $(pgrep -x 'tini|dumb-init|docker-init|catatonit|s6-svscan' 2>/dev/null); do REAPERS+="$_r "; done
is_reaper() { [[ "$REAPERS" == *" $1 "* ]]; }
# A widow that no reaper list can name: its SESSION LEADER is gone AND its
# parent is not from that session, so the parent cannot be the process that
# started it — it adopted it.
#
# BOTH halves are needed, and the second half was learned the hard way on
# 2026-08-26: the first draft of this rule convicted on a dead session leader
# alone, and the full battery caught it inside a minute. A test run launched
# from a shell that has since exited leaves EVERY process in that session with
# a dead leader — the test runner, and the helpers it is actively using. Their
# parent is alive and is their real owner; they are not widows, and killing
# them would have been the guard eating the CEO's own live work.
#
# $1 = pid · $2 = sid · $3 = ppid
adopted_widow() {
  # Named FIRST: `set --` below replaces the positional parameters, and reading
  # $2 after it would silently compare the wrong number.
  local pid="$1" sid="$2" ppid="$3" pstat rest psid
  [[ "$sid" == "$pid" ]] && return 1        # it IS the session leader, and it is alive
  [[ -d "/proc/$sid" ]] && return 1         # the session leader is alive: the session lives
  [[ -r "/proc/$ppid/stat" ]] || return 0   # the parent is gone too — a widow either way
  read -r pstat < "/proc/$ppid/stat" || return 0
  # /proc/<pid>/stat: comm can hold spaces and parentheses, so everything up to
  # the LAST ") " is dropped; what follows is state ppid pgrp session …
  rest=${pstat##*') '}
  # shellcheck disable=SC2086
  set -- $rest
  psid=${4:-0}
  [[ "$psid" == "$sid" ]] && return 1       # same dying session: this parent is the owner
  return 0
}
DRY_KILL="${FREEZE_GUARD_DRY_KILL:-0}"
MEMINFO="${FREEZE_GUARD_MEMINFO:-/proc/meminfo}"
WORKER_PIDFILE="${FREEZE_GUARD_WORKER_PIDFILE:-$HOME/.claude-mem/worker.pid}"

# A managed server can be reparented on a restart. Confirm ownership using
# its actual arguments plus the manager's PID record or the exact user unit.
codex_service() {
  local pid="$1" proc=/proc manager="$HOME/.codex/app-server-daemon" comm group record info
  local -a argv=()
  if [[ "$DRY_KILL" == 1 && -n "${FREEZE_GUARD_PROCS:-}" && -n "${FREEZE_GUARD_CODEX_FIXTURE:-}" ]]; then
    proc="$FREEZE_GUARD_CODEX_FIXTURE"
    manager="$proc"
  fi
  read -r comm 2>/dev/null < "$proc/$pid/comm" || return 1
  [[ "$comm" == codex ]] || return 1
  mapfile -d '' -t argv 2>/dev/null < "$proc/$pid/cmdline" || return 1
  [[ "${argv[1]:-}" == app-server ]] || return 1
  if [[ "${argv[2]:-}" == --listen && "${argv[3]:-}" == "unix:///run/user/$UID/dxb-astra/interactive.sock" ]]; then
    while IFS= read -r group; do
      [[ "$group" == */dxb-astra-interactive.service ]] && return 0
    done 2>/dev/null < "$proc/$pid/cgroup"
    return 1
  elif [[ "${argv[2]:-}" == daemon && "${argv[3]:-}" == pid-update-loop ]]; then
    record=daemon-updater.pid
  elif [[ " ${argv[*]} " == *" --managed-daemon "* ]]; then
    record=daemon.pid
  else
    return 1
  fi
  [[ -r "$manager/$record" ]] || return 1
  info=$(< "$manager/$record") || return 1
  [[ "$info" =~ ^[[:space:]]*\{[[:space:]]*\"pid\"[[:space:]]*:[[:space:]]*$pid([,\}]|[[:space:]]) ]]
}

process_table() { # pid ppid sid etimes stat args, one line per process
  if [[ -n "${FREEZE_GUARD_PROCS:-}" ]]; then cat -- "$FREEZE_GUARD_PROCS"
  else ps -weo pid=,ppid=,sid=,etimes=,stat=,args=; fi
}

# ── A SESSION IS NEVER JUNK, HOWEVER LONG IT STANDS STILL ───────────────────
# CEO ruling 2026-07-29. A draft of this guard proposed closing agent sessions
# that had been suspended for over half an hour, on the evidence of one that
# had stood still for forty-four hours with eight helpers attached. The CEO
# stopped it: *"BU DÜNDEN BERİ AÇIK ... DÜN AKŞAMDAN BERİ KENDİSİNE GÖREV
# VERMEDİM DEVAM EDECEĞİZ."* He leaves sessions standing for days on purpose
# and returns to them. Idle time is therefore NOT evidence of abandonment, and
# no rule in this file may ever infer it from age, from being suspended, or
# from silence. The only thing this guard treats as finished is a helper whose
# session is provably GONE from the process table.

# Kill-list tiers. A shielded process scores its own base (lowest measured on
# this machine: 666) plus the tier, so even the smallest shielded process at
# the lower tier reaches 1366 — comfortably above the editor's measured 894.
SHIELD_SCAFFOLDING=1000 # agent scaffolding: nothing of the CEO's is lost
SHIELD_BROWSER_TAB=700  # one browser tab: costs a click on Reload

last_shield_log=0

kill_pids() { # $1 = reason, $2 = signal (default TERM), stdin = pids
  local pids signal="${2:-TERM}"
  pids=$(tr '\n' ' ' | sed 's/ $//')
  [[ -z "$pids" ]] && return 0
  if [[ "$DRY_KILL" == "1" ]]; then
    echo "[$(date '+%F %T')] $1: DRY RUN, would kill $pids" >> "$LOG"
    return 0
  fi
  echo "[$(date '+%F %T')] $1: killing $pids" >> "$LOG"
  # shellcheck disable=SC2086
  kill "-$signal" $pids 2>/dev/null || true
}

run_once() {
  # ── memory pressure, measured once per pass ───────────────────────────────
  local mem_total=0 mem_avail=0 swap_total=0 swap_free=0 key val
  while read -r key val _; do
    case "$key" in
      MemTotal:) mem_total=$val ;;
      MemAvailable:) mem_avail=$val ;;
      SwapTotal:) swap_total=$val ;;
      SwapFree:) swap_free=$val; break ;;
    esac
  done < "$MEMINFO"
  local mem_avail_pct=100 swap_free_pct=100
  [[ "$mem_total" -gt 0 ]] && mem_avail_pct=$((mem_avail * 100 / mem_total))
  [[ "$swap_total" -gt 0 ]] && swap_free_pct=$((swap_free * 100 / swap_total))
  # earlyoom's own SIGTERM limits are 10%/10% (measured in /etc/default/earlyoom:
  # EARLYOOM_ARGS="-r 3600" — no --avoid, no tuned limits). Acting at 20% gives
  # this guard headroom before earlyoom starts choosing victims.
  local under_pressure=0
  if [[ "$mem_avail_pct" -lt 20 || "$swap_free_pct" -lt 20 ]]; then under_pressure=1; fi

  # Under pressure the chroma-mcp grace drops to 60s: measured 2026-07-28, this
  # guard killed chroma-mcp at 01:49:02 — ONE SECOND after earlyoom had already
  # SIGTERMed the CEO's VS Code window at 01:49:01. A fixed 6-minute grace loses
  # that race every time.
  local chroma_max=360
  [[ "$under_pressure" -eq 1 ]] && chroma_max=60

  # The claude-mem worker keeps ONE chroma-mcp resident as its index; killing it
  # mid-write damaged the index (2026-11-25). Its pid file is trusted only while
  # that pid is alive and its command line is the worker's — a stale file
  # shields nothing. Builtins only: no fork.
  local worker=0 worker_json="" worker_args=()
  [[ -r "$WORKER_PIDFILE" ]] && read -r -d '' worker_json < "$WORKER_PIDFILE"
  if [[ "$worker_json" =~ \"pid\"[[:space:]]*:[[:space:]]*([0-9]+) ]] \
    && [[ -r "/proc/${BASH_REMATCH[1]}/cmdline" ]]; then
    worker=${BASH_REMATCH[1]}
    mapfile -d '' worker_args 2>/dev/null < "/proc/$worker/cmdline"
    [[ "${worker_args[*]}" == *claude-mem*worker-service* ]] || worker=0
  fi

  # ── ONE process table read per pass ───────────────────────────────────────
  # Four `ps` calls plus a subshell per candidate cost 4% of a core at a 3s
  # cadence (measured 2026-07-29). A guard against resource exhaustion may not
  # itself be a resource problem: one read, no forks inside the loop.
  local pid ppid sid etimes state args tier cur now
  local stuck_chroma="" old_chroma="" old_headless="" ghost_hosts="" lost_sessions=""
  local raised_scaffolding=0 raised_tab=0
  local -A parent_of=()
  while read -r pid ppid sid etimes state args; do
    [[ -z "${args:-}" ]] && continue
    parent_of[$pid]=$ppid
    # The editor is never a candidate for anything this script does.
    case "$args" in *"/usr/share/code/code"*) continue ;; esac
    case "$args" in *"freeze-guard.sh"*) continue ;; esac

    tier=0
    case "$args" in
      *chroma-mcp*)
        [[ "$etimes" -gt "$chroma_max" ]] && old_chroma+="$pid "
        tier=$SHIELD_SCAFFOLDING ;;
      *headless_shell*)
        [[ "$etimes" -gt 1800 ]] && old_headless+="$pid"$'\n'
        tier=$SHIELD_SCAFFOLDING ;;
      *"kilo serve"* | *"@playwright/mcp"* | *playwright-mcp* | *context7-mcp* | *memory-mcp*)
        tier=$SHIELD_SCAFFOLDING ;;
      # Chrome: renderers only. The browser process, the GPU process and the
      # network service are shared — killing one kills every tab at once.
      *"/opt/google/chrome/chrome"*)
        case "$args" in *--type=renderer*) tier=$SHIELD_BROWSER_TAB ;; esac ;;
    esac
    # Ghost extension hosts and widowed tool servers: the session that started
    # them is GONE from the process table, so the kernel re-parented them to
    # init. This is the ONLY evidence of abandonment this guard accepts — never
    # idleness, never age, never being suspended (CEO ruling, top of file). By
    # 2026-07-29 four full tool stacks had piled up because nothing swept the
    # ones whose session had ended.
    if is_reaper "$ppid" || adopted_widow "$pid" "$sid" "$ppid"; then
      case "$args" in
        # The claude-mem worker is a resident daemon and is SUPPOSED to have no
        # parent; it hosts live sessions. It is never a widow.
        *"/.bun/bin/bun"*) : ;;
        *"kilo serve"* | *app-server* | *mcp*)
          if [[ "$args" == *app-server* ]] && codex_service "$pid"; then continue; fi
          # Two kinds of evidence, kept apart in the log so a human reading it
          # can tell WHICH one convicted the process (B24).
          if is_reaper "$ppid"; then ghost_hosts+="$pid"$'\n'
          else lost_sessions+="$pid"$'\n'; fi ;;
      esac
    fi

    # ── OOM shield. Idempotent: a score is only ever raised, never lowered.
    [[ "$tier" -eq 0 ]] && continue
    # A SUSPENDED process is never offered as a victim. Measured 2026-07-29
    # 17:15: the killer fired SIX times in ninety seconds, and three of its
    # choices were suspended helpers of the CEO's standing sessions. A stopped
    # process cannot act on the polite signal it is sent, so nothing is freed
    # and the killer immediately fires again — the shield had turned them into
    # a wall in front of the live processes that CAN yield memory. Left
    # unshielded they score around 666 against the editor's 880, so they stay
    # safe without ever blocking the queue.
    [[ "$state" == T* ]] && continue
    [[ -w "/proc/$pid/oom_score_adj" ]] || continue
    read -r cur < "/proc/$pid/oom_score_adj" 2>/dev/null || continue
    [[ "$cur" -ge "$tier" ]] && continue
    if echo "$tier" > "/proc/$pid/oom_score_adj" 2>/dev/null; then
      if [[ "$tier" -eq "$SHIELD_SCAFFOLDING" ]]; then
        raised_scaffolding=$((raised_scaffolding + 1))
      else
        raised_tab=$((raised_tab + 1))
      fi
    fi
    # Only candidate lines reach this loop — the pre-filter below is what keeps
    # the guard cheap. Measured 2026-07-29 at a 3s cadence: 6.2% of a core when
    # the shell examined all ~250 processes itself, against 0.x% when awk hands
    # it only the two dozen lines that can possibly match.
  done < <(process_table \
    | awk '!/\/usr\/share\/code\/code/ && !/freeze-guard/ && (/mcp/ || /headless_shell/ || /kilo serve/ || /app-server/ || /\/opt\/google\/chrome\/chrome/)')

  # An old chroma-mcp is stuck unless, with the machine calm, it descends from
  # the live worker — walked up through the lines read above (python → uvx →
  # worker). The hop cap keeps a resident loop from spinning on a bad table.
  local ancestor hops
  for pid in $old_chroma; do
    ancestor=$pid hops=0
    while [[ "$under_pressure" -eq 0 && "$worker" -gt 0 && "$ancestor" != "$worker" \
      && -n "${parent_of[$ancestor]:-}" && "$hops" -lt 8 ]]; do
      ancestor=${parent_of[$ancestor]} hops=$((hops + 1))
    done
    [[ "$ancestor" == "$worker" ]] || stuck_chroma+="$pid"$'\n'
  done

  # 1. stuck chroma-mcp (child + uv wrapper both match the pattern)
  printf '%s' "$stuck_chroma" | kill_pids "chroma-mcp stuck >${chroma_max}s"
  # 2. orphaned Playwright headless browsers
  printf '%s' "$old_headless" | kill_pids "headless_shell orphan >30min"
  # 3. helper with no session left to serve (parent gone)
  printf '%s' "$ghost_hosts" | kill_pids "helper with no session (parent gone)"
  # 3b. same widow, different evidence: whoever adopted it, its session leader
  #     is gone from the process table (B24 — a subreaper is not always init).
  printf '%s' "$lost_sessions" | kill_pids "helper with no session (session leader gone)"

  # Log only what a human would want to read: a change, under pressure, at most
  # once a minute — a three-second loop would otherwise write 20 lines a minute.
  now=$(date +%s)
  if [[ "$under_pressure" -eq 1 ]] \
    && [[ $((raised_scaffolding + raised_tab)) -gt 0 ]] \
    && [[ $((now - last_shield_log)) -ge 60 ]]; then
    echo "[$(date '+%F %T')] oom shield: $raised_scaffolding scaffolding + $raised_tab browser tab(s) raised above the editor (mem ${mem_avail_pct}%, swap free ${swap_free_pct}%)" >> "$LOG"
    last_shield_log=$now
  fi
}

interval="${FREEZE_GUARD_INTERVAL:-0}"
if [[ "$interval" -gt 0 ]]; then
  echo "[$(date '+%F %T')] freeze-guard resident: pass every ${interval}s" >> "$LOG"
  while :; do
    run_once
    sleep "$interval"
  done
else
  run_once
fi
