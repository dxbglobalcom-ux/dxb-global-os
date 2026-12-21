#!/usr/bin/env bash
# Fable 5.1 the auditor (CEO 2026-11-09): wherever Sol audits — a plan, or a job's commits — Fable audits
# the same thing at the same time, blind, read-only, one pass. The lead hands both the same brief.
# Fable runs in walled-box.sh's box: HEAD read-only and nothing else of the machine, reading tools only,
# hooks off, no MCP server. A plan audit's A and B are not in HEAD, so the job's blind/ view — and only
# it, never sealed/ with the key and the originals — is bound read-only at its own path.
# Effort: high for a normal job, xhigh for an important one; max only for a very important one (CEO 2026-12-17).
# Usage: fable-audit.sh <job-folder-abs> <brief-file> [high|xhigh|max] [an Anthropic model's name in the roster] [output name]
#   opus: Opus in the same box (CEO 2026-12-15), writing opus-audit.* — the rest is the same.
#   The model behind each name is the roster's: .claude/skills/dxb-team3/seats.json.
#   Writes <job>/fable-audit.md (the audit) and <job>/fable-audit.err; its last stdout line is
#   FABLE_AUDIT_DONE exit=<n>, and it exits <n>. Runs detached: setsid nohup fable-audit.sh … &
set -euo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
CLAUDE="${DXB_CLAUDE_BIN:-/home/dxb/.local/bin/claude}"
# shellcheck source=walled-box.sh
. "$REPO/tools/scripts/governance/walled-box.sh"

die() { echo "fable-audit: $*" >&2; exit 1; }

job="${1:-}"; brief="${2:-}"; effort="${3:-high}"; who="${4:-fable}"
MODEL="$(jq -er --arg who "$who" '.models[$who] | select(.maker == "Anthropic") | .id' "$REPO/.claude/skills/dxb-team3/seats.json")" \
  || die "the auditor is an Anthropic model of the roster, not: $who"
[[ "$job" == /* ]] || die "usage: fable-audit.sh <job-folder-abs> <brief-file> [high|xhigh|max] [fable|opus] — the job folder must be absolute"
[ -f "$brief" ] || die "no brief file: $brief"
case "$effort" in high|xhigh|max) ;; *) die "the audit effort is high, xhigh or max, not: $effort" ;; esac
# The box has HEAD at its working directory, and the live repository's path does not exist in it: a brief that
# names that path sends the auditor to files it is refused (measured 2026-11-22 — an audit lost every source
# but blind/). Only the job's blind folder is bound at its own path. Refused here, before the pass is spent.
text="$(<"$brief")"
text="${text//"$job/blind"/}"
[[ "$text" != *"$REPO"* ]] || die "the brief names the live repository's path, which the box does not have — write repository paths relative (HEAD is the box's working directory); only $job/blind keeps its own path:
$(grep -nF -- "$REPO" "$brief" | grep -vF -- "$job/blind" | head -5 | sed "s|^|$(basename "$brief"):|")"
name="${5:-$who-audit}"; out="$job/$name.md"
[ ! -e "$out" ] || die "already audited: $out exists — one pass only"
mkdir -p "$job"

box="$(box_make "$who-audit")" || die "the box could not be made"
trap 'rm -rf "$box"' EXIT
settings="{\"disableAllHooks\":true,\"permissions\":{\"deny\":[\"Read(//tmp/**)\",\"Read(/$job/sealed/**)\",\"Read(//home/dxb/.claude/**)\",\"Read(//home/dxb/.claude-mem/**)\"]}}"
view=()
# the box's reading tools only reach the working directory and an added one: blind/ is added, read-only
[ ! -d "$job/blind" ] || { view=(--ro-bind "$job/blind" "$job/blind"); export DXB_BOX_ADD_DIR="$job/blind"; }

set +e
box_run "$box" "$MODEL" "$effort" "$settings" "${view[@]}" <"$brief" >"$out" 2>"$job/$name.err"
rc=$?
set -e
echo "FABLE_AUDIT_DONE exit=$rc"
exit "$rc"
