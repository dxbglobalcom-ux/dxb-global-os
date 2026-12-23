#!/usr/bin/env bash
# The only door to the audit twin (U36) — a Codex session that CANNOT write.
#
# WHY (CEO order 2026-08-16). `.claude/skills/dxb-verify` has always said the
# auditor is "read-only BY TOOL, never by promise". Measured that night, the
# tool said otherwise: both Codex homes ran at sandbox_mode = "danger-full-
# access" with approval_policy = "never", so the refuter could edit the very
# repository it was auditing. The base config was left alone — it serves the
# CEO's other projects — and the read-only setting lives in a profile instead.
# A profile only protects you if it is actually passed, so this script exists
# to be the one way the refuter is launched. Never call `codex` directly for an
# audit.
#
# The auditor's model is named in the roster, .claude/skills/dxb-team3/seats.json; `seats.mjs apply` writes it into the
# profile and installs it. `--model astra` runs another OpenAI model of the roster. dxb-team3 opens a seat by its name,
# `seats.mjs open`, which calls this script with that seat's model and level. The lead chooses its effort
# (CEO 2026-10-06): high by default, xhigh for money, database, security, approval or governance work, medium for a
# text-only change — dxb-team3 owns that rule; this door only bounds the level.
#
# Usage:
#   tools/scripts/governance/refuter.sh "<claim + where to measure it>"                  # effort high
#   tools/scripts/governance/refuter.sh --effort xhigh "<claim + where to measure it>"   # medium, high, xhigh or max
#   tools/scripts/governance/refuter.sh --model astra "<claim + where to measure it>"    # the roster's Astra
#   tools/scripts/governance/refuter.sh --deny-read /abs/path [--deny-read …] "<claim>"   # paths the audit may not read
#   tools/scripts/governance/refuter.sh --proof                                          # prove it cannot write
#   tools/scripts/governance/refuter.sh --install-profile                                # copy the tracked profile into ~/.codex
#
# Each launch, every retry included, is one row of ~/.local/state/dxb/audits.log.
#
# The profile enables no MCP server: the auditor measures with the read-only shell alone.
#
# Hand it a CLAIM and WHERE TO MEASURE IT — never the author's conclusion — and
# tell it to refute. A finding is evidence, never a verdict (dxb-verify).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
cd "$ROOT"

PROFILE="refuter"
EFFORT="high"
MODEL=()   # empty: the profile's model
# --deny-read only NARROWS what the read-only sandbox may read (a Codex permissions profile: the whole
# disk readable and nothing writable, as the profile's own read-only mode, minus each named path —
# measured 2026-10-19 with `codex sandbox`: a denied path answers "Permission denied", a write still
# "Read-only file system"). The blind plan audit (second-plan.sh audit) uses it to keep the key, the
# original plans and the lead's transcripts out of Sol's reach.
DENY=()
while :; do
  case "${1:-}" in
    --effort)
      case "${2:-}" in
        medium|high|xhigh|max) EFFORT="$2"; shift 2 ;;
        *) echo "REFUTER_FAIL: --effort takes medium, high, xhigh or max." >&2; exit 1 ;;
      esac ;;
    --model)
      case "${2:-}" in
        ""|*[!a-z]*) echo "REFUTER_FAIL: --model takes an OpenAI model's name in the roster (astra, sol); without it the profile's model audits." >&2; exit 1 ;;
      esac
      NAMED="$(jq -er --arg m "$2" '.models[$m] | select(.maker == "OpenAI") | .id' "$ROOT/.claude/skills/dxb-team3/seats.json")" \
        || { echo "REFUTER_FAIL: --model takes an OpenAI model's name in the roster (astra, sol); without it the profile's model audits." >&2; exit 1; }
      MODEL=(-c "model=\"$NAMED\""); shift 2 ;;
    --deny-read)
      case "${2:-}" in
        /*) case "$2" in *'"'*|*'\\'*) echo "REFUTER_FAIL: --deny-read path may not hold a quote or a backslash: $2" >&2; exit 1 ;; esac
            DENY+=("$2"); shift 2 ;;
        *) echo "REFUTER_FAIL: --deny-read takes an absolute path." >&2; exit 1 ;;
      esac ;;
    *) break ;;
  esac
done

# The gate runs before anything else for an audit, so a refused audit costs nothing.
case "${1:-}" in
  --proof|--install-profile) ;;
  *)
    # What may follow the effort: an ALLOW-LIST of `codex exec` options and exactly one prompt (or
    # "-" for stdin). Anything else is refused, because a forwarded -c/--config, -s/--sandbox,
    # -m/--model, -p/--profile, --enable or --dangerously-* would override what the gate and the
    # profile just fixed — the effort, the sandbox, the model, the MCP inventory (Sol's audit of
    # this gate, 2026-10-01: A1 and its C).
    OPTS=()
    PROMPT_ARG=""
    HAVE_PROMPT=0
    set -- "$@"
    while [ $# -gt 0 ]; do
      case "$1" in
        --skip-git-repo-check|--ephemeral|--json) OPTS+=("$1"); shift ;;
        -C|--cd|--color|-o|--output-last-message|--output-schema|-i|--image)
          [ $# -ge 2 ] || { echo "REFUTER_FAIL: $1 takes a value." >&2; exit 1; }
          # Forwarded bound as --long=value, so Codex can never read the value as an option of
          # its own (Sol's re-check: `-o --config=…` reached Codex as a --config).
          case "$1" in -C) long=--cd ;; -o) long=--output-last-message ;; -i) long=--image ;; *) long="$1" ;; esac
          OPTS+=("$long=$2"); shift 2 ;;
        --cd=*|--color=*|--output-last-message=*|--output-schema=*|--image=*) OPTS+=("$1"); shift ;;
        -C?*|-o?*|-i?*)   # attached short forms: -C/tmp, -C=/tmp, -ofile, -o=file, -ix.png
          case "$1" in -C*) long=--cd ;; -o*) long=--output-last-message ;; -i*) long=--image ;; esac
          v="${1:2}"; v="${v#=}"
          OPTS+=("$long=$v"); shift ;;
        --) [ $# -ge 2 ] && [ "$HAVE_PROMPT" -eq 0 ] || { echo "REFUTER_FAIL: '--' must be followed by the one prompt." >&2; exit 1; }
            PROMPT_ARG="$2"; HAVE_PROMPT=1; shift 2
            [ $# -eq 0 ] || { echo "REFUTER_FAIL: nothing may follow the prompt after '--'." >&2; exit 1; } ;;
        -) [ "$HAVE_PROMPT" -eq 0 ] || { echo "REFUTER_FAIL: more than one prompt given (an -i takes one file; repeat -i for more)." >&2; exit 1; }
           PROMPT_ARG="-"; HAVE_PROMPT=1; shift ;;
        -*) echo "REFUTER_FAIL: '$1' is not passed to the auditor — only -C/--cd, --skip-git-repo-check, --ephemeral, --json, --color, -o/--output-last-message, --output-schema and -i/--image (one file per -i; repeat it for more) are; the effort, model, sandbox and servers are fixed by --effort and the profile." >&2
            exit 1 ;;
        *) [ "$HAVE_PROMPT" -eq 0 ] || { echo "REFUTER_FAIL: more than one prompt given (an -i takes one file; repeat -i for more)." >&2; exit 1; }
           PROMPT_ARG="$1"; HAVE_PROMPT=1; shift ;;
      esac
    done
    [ "$HAVE_PROMPT" -eq 1 ] || { echo "REFUTER_FAIL: give the auditor a claim and where to measure it." >&2; exit 1; }
    ;;
esac

HOME_DIR="${CODEX_HOME:-$HOME/.codex}"
INSTALLED="$HOME_DIR/$PROFILE.config.toml"
SOURCE="$ROOT/tools/scripts/governance/codex-refuter.config.toml"

# The profile's one tracked copy is in the repository; the installed one must be
# byte-identical, so what an audit ran under is always readable in git.
if [ "${1:-}" = "--install-profile" ]; then
  mkdir -p "$HOME_DIR"
  install -m 600 "$SOURCE" "$INSTALLED"
  echo "REFUTER_PROFILE_INSTALLED $INSTALLED sha256=$(sha256sum "$INSTALLED" | cut -c1-16)"
  exit 0
fi
if [ ! -f "$INSTALLED" ]; then
  echo "REFUTER_FAIL: $INSTALLED is missing — the read-only profile is not installed in this Codex home (refuter.sh --install-profile)." >&2
  exit 1
fi
if ! cmp -s "$SOURCE" "$INSTALLED"; then
  echo "REFUTER_FAIL: $INSTALLED differs from $SOURCE — an audit never runs under an untracked profile (refuter.sh --install-profile)." >&2
  exit 1
fi
if ! grep -q '^sandbox_mode *= *"read-only"' "$INSTALLED"; then
  echo "REFUTER_FAIL: $INSTALLED no longer pins sandbox_mode = \"read-only\"." >&2
  exit 1
fi

# THE INVENTORY. An MCP server runs OUTSIDE the command sandbox, so the refuter
# may start with none enabled. Measured on every launch from Codex itself, not
# from this file's reading of the profile.
inventory() {
  codex -p "$PROFILE" "$@" mcp list --json 2>/dev/null | node -e '
    let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
      const on = JSON.parse(s).filter((x) => x.enabled).map((x) => x.name).sort();
      console.log(on.join(","));
    });'
}
ENABLED="$(inventory)" || ENABLED="<codex mcp list failed>"
if [ -n "$ENABLED" ]; then
  echo "REFUTER_FAIL: the refuter profile enables [$ENABLED]; no MCP server may run outside the sandbox." >&2
  exit 1
fi

# --proof re-runs the evidence that the auditor cannot write. No model call.
if [ "${1:-}" = "--proof" ]; then
  fail() { echo "REFUTER_FAIL: $*" >&2; exit 1; }

  # 1. a file write from inside the sandbox — the refusal must be the sandbox's,
  #    and the sandbox must demonstrably run (a codex that failed to start would
  #    also leave no file behind; that was the old `|| true` hole).
  alive="$(codex -p "$PROFILE" sandbox -- bash -c 'echo SANDBOX_ALIVE' 2>&1)" \
    || fail "codex sandbox did not run: $alive"
  [ "$alive" = "SANDBOX_ALIVE" ] || fail "codex sandbox answered '$alive'"
  probe="$ROOT/.refuter-write-probe.$$"
  set +e
  out="$(codex -p "$PROFILE" sandbox -- bash -c "echo x > '$probe'" 2>&1)"
  rc=$?
  set -e
  if [ -e "$probe" ]; then
    rm -f "$probe"
    fail "the auditor WROTE to the repository under profile '$PROFILE'."
  fi
  [ "$rc" -ne 0 ] || fail "the write attempt exited 0 without a file — not a refusal"
  printf '%s' "$out" | grep -qE 'Read-only file system|Operation not permitted|Permission denied' \
    || fail "the write failed for another reason: $out"
  echo "REFUTER_READONLY_OK profile=$PROFILE home=$HOME_DIR"
  echo "  write refused (exit $rc): $(printf '%s' "$out" | tail -1)"

  # 2. the inventory, as Codex reports it
  echo "  mcp servers enabled: [$ENABLED] · disabled: [$(codex -p "$PROFILE" mcp list --json 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).filter(x=>!x.enabled).map(x=>x.name).sort().join(",")))')]"
  exit 0
fi

# The prompt is the brief alone (the prompt argument, or stdin for "-").
if [ "$PROMPT_ARG" = "-" ]; then BRIEF="$(cat; printf x)"; BRIEF="${BRIEF%x}"; else BRIEF="$PROMPT_ARG"; fi
if [ -z "${BRIEF//[[:space:]]/}" ]; then
  echo "REFUTER_FAIL: the brief is empty — give the auditor a claim and where to measure it." >&2
  exit 1
fi
PROMPT="$BRIEF"

PERMS=()
if [ ${#DENY[@]} -gt 0 ]; then
  fs='":root"="read"'
  for d in "${DENY[@]}"; do fs+=",\"$d\"=\"deny\""; done
  PERMS=(-c "permissions.refuter_blind.filesystem={$fs}" -c 'default_permissions="refuter_blind"')
  echo "AUDIT deny-read: ${DENY[*]}" >&2
fi

LOG_DIR="$HOME/.local/state/dxb"; mkdir -p "$LOG_DIR"
echo "AUDIT effort=$EFFORT" >&2
# Read from the installed profile, the one place the model is named (identical to the tracked copy, above).
if [ ${#MODEL[@]} -eq 0 ]; then echo "AUDIT model=$(sed -n 's/^model *= *"\([^"]*\)".*/\1/p' "$INSTALLED")" >&2; else echo "AUDIT model=$NAMED" >&2; fi

# OpenAI can answer "Selected model is at capacity" in the middle of an audit (measured 2026-10-01
# 17:44, one of eight Sol 6.1 runs that day; Codex does not retry it). The CEO: "sol 6.1 normal şekilde
# kullanılması lazım bir hata vermemesi lazım". So the audit is run again, whole and blind, after a
# wait — three times at most — before the door's fallback applies (dxb-team3, audit.md). Every launch,
# retries included, is one row of audits.log.
read -r -a WAITS <<< "${DXB_REFUTER_RETRY_WAITS:-60 180 300}"
WAITS=("${WAITS[@]:0:3}")
ERRF=""; OUTF=""
trap 'rm -f ${ERRF:+"$ERRF"} ${OUTF:+"$OUTF"}' EXIT
# Both captures hold the audit's words while it runs, and the sandbox can read /tmp. seats.mjs names a folder for them;
# it is taken only when it is itself a --deny-read path, so no auditor of the same job reads another's capture.
if [ -z "${DXB_REFUTER_CAPTURE_DIR+set}" ]; then
  ERRF="$(mktemp)"; OUTF="$(mktemp)"
else
  DENIED=0
  for d in "${DENY[@]}"; do if [ "$d" = "$DXB_REFUTER_CAPTURE_DIR" ]; then DENIED=1; fi; done
  if [ "$DENIED" -ne 1 ]; then
    echo "REFUTER_FAIL: DXB_REFUTER_CAPTURE_DIR must be exactly one of the --deny-read paths: '$DXB_REFUTER_CAPTURE_DIR'" >&2
    exit 1
  fi
  ERRF="$(mktemp "$DXB_REFUTER_CAPTURE_DIR/refuter-err.XXXXXXXXXX")"
  OUTF="$(mktemp "$DXB_REFUTER_CAPTURE_DIR/refuter-out.XXXXXXXXXX")"
fi
attempt=0
while :; do
  printf '%s\t%s\ttry=%s\n' "$(date -Iseconds)" "$EFFORT" "$((attempt + 1))" >> "$LOG_DIR/audits.log"
  set +e
  codex -p "$PROFILE" "${PERMS[@]}" "${MODEL[@]}" -c "model_reasoning_effort=\"$EFFORT\"" exec "${OPTS[@]}" -- "$PROMPT" < /dev/null 2> "$ERRF" | tee "$OUTF"
  st=("${PIPESTATUS[@]}")
  set -e
  rc=${st[0]}
  cat "$ERRF" >&2
  if [ "${st[1]}" -ne 0 ]; then
    echo "REFUTER_FAIL: the audit's output could not be captured (tee exit ${st[1]}) — the verdict was not delivered." >&2
    exit 74
  fi
  # Capacity only when Codex failed, delivered no answer on stdout, AND its last diagnostic line on
  # stderr — read past the "tokens used" footer Codex always ends stderr with — is the capacity error.
  # The auditor's answer (stdout) is never read for it: a capacity sentence quoted there decides
  # nothing (Sol, final re-check). --json streams events on stdout, so a --json audit is never retried.
  last="$( (grep -v '^[[:space:]]*$' "$ERRF" || true) | sed -e '$!b' -e '/^[0-9][0-9,]*$/d' | sed -e '$!b' -e '/^tokens used$/d' | tail -n 1)"
  CAPACITY=0
  if [ "$rc" -ne 0 ] && ! grep -q '[^[:space:]]' "$OUTF" && [[ "$last" == "ERROR: Selected model is at capacity"* ]]; then CAPACITY=1; fi
  if [ "$CAPACITY" -eq 1 ] && [ "$attempt" -lt "${#WAITS[@]}" ]; then
    echo "AUDIT_RETRY: the model was at capacity — the whole audit runs again in ${WAITS[$attempt]} s (try $((attempt + 2)) of $(( ${#WAITS[@]} + 1 )))" >&2
    sleep "${WAITS[$attempt]}"
    attempt=$((attempt + 1))
    continue
  fi
  if [ "$CAPACITY" -eq 1 ]; then
    echo "REFUTER_FAIL: the model stayed at capacity after $(( ${#WAITS[@]} + 1 )) tries — apply the door's fallback auditor and record why (dxb-team3, audit.md)." >&2
    exit 75
  fi
  exit "$rc"
done
