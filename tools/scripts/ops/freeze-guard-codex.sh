# shellcheck shell=bash
# Sourced by freeze-guard.sh after its dry-run and fixture switches are set.
CODEX_PROC=/proc
CODEX_MANAGER="$HOME/.codex/app-server-daemon"
if [[ "$DRY_KILL" == 1 && -n "${FREEZE_GUARD_PROCS:-}" && -n "${FREEZE_GUARD_CODEX_FIXTURE:-}" ]]; then
  CODEX_PROC="$FREEZE_GUARD_CODEX_FIXTURE"
  CODEX_MANAGER="$CODEX_PROC"
fi

# Parse both records together, lazily on the first managed candidate in a
# pass. A parser failure defers the sweep. A bad record gives no proof of
# ownership, so a suspect is checked again just before signalling.
read_codex_owners() {
  local daemon updater
  read -r daemon updater < <(python3 -IS - "$CODEX_MANAGER" <<'PYTHON'
import json, os, sys

def reject_nonfinite(value):
    raise ValueError()

def unique_object(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError()
    return obj

def owner(name):
    try:
        with open(os.path.join(sys.argv[1], name), encoding="utf-8") as file:
            record = json.load(file, object_pairs_hook=unique_object, parse_constant=reject_nonfinite)
        pid = record.get("pid") if isinstance(record, dict) else None
        return pid if type(pid) is int and pid > 0 else 0
    except (OSError, ValueError, RecursionError):
        return 0

print(owner("daemon.pid"), owner("daemon-updater.pid"))
PYTHON
  ) || return 1
  codex_owners[daemon]=$daemon
  codex_owners[updater]=$updater
}

# Snapshot the process start tick, parent and session. A reused PID or a
# change of parent between selection and the signal invalidates the sweep.
codex_identity() {
  local stat
  read -r stat 2>/dev/null < "$CODEX_PROC/$1/stat" || return 1
  local -a fields
  read -ra fields <<< "${stat##*') '}"
  [[ "${fields[19]:-}" =~ ^[0-9]+$ ]] || return 1
  identity="${fields[1]}:${fields[3]}:${fields[19]}"
}

# A managed server can be reparented on a restart. Confirm ownership using
# its actual arguments plus the manager's PID record or the exact user unit.
codex_service() {
  local pid="$1" age="${2:-}" comm group role="" arg
  local -a argv=()
  read -r comm 2>/dev/null < "$CODEX_PROC/$pid/comm" || return 0
  [[ "$comm" == codex ]] || return 1
  mapfile -d '' -t argv 2>/dev/null < "$CODEX_PROC/$pid/cmdline" || return 0
  [[ "${argv[1]:-}" == app-server ]] || return 1
  if [[ "${argv[2]:-}" == --listen && "${argv[3]:-}" == "unix:///run/user/$UID/dxb-astra/interactive.sock" ]]; then
    while IFS= read -r group; do
      [[ "$group" == */dxb-astra-interactive.service ]] && return 0
    done 2>/dev/null < "$CODEX_PROC/$pid/cgroup"
    return 1
  elif [[ "${argv[2]:-}" == daemon && "${argv[3]:-}" == pid-update-loop ]]; then
    role=updater
  else
    for arg in "${argv[@]:2}"; do
      [[ "$arg" == --managed-daemon ]] && role=daemon
    done
    [[ -n "$role" ]] || return 1
  fi
  # The daemon can precede its PID file, or still see its predecessor's.
  [[ -n "$age" && "$age" -lt 30 ]] && return 0
  if [[ -z "${codex_owners[daemon]:-}" ]]; then
    read_codex_owners || codex_owners[daemon]=unknown
  fi
  [[ "${codex_owners[daemon]}" == unknown || "${codex_owners[$role]:-}" == "$pid" ]]
}
