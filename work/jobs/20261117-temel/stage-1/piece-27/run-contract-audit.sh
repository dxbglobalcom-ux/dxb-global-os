#!/usr/bin/env bash
# One blind contract review before tests. Run from the checkout.
set -euo pipefail
root="$(git rev-parse --show-toplevel)"
stage="$root/work/jobs/20261117-temel/stage-1"
piece="$stage/piece-27"
cd "$root"
test ! -e "$piece/ASTRA-contract.md"
# Deny the log to the reader even on first launch.
touch "$piece/ASTRA-contract.raw"
echo 100 > /proc/self/oom_score_adj
denied=()
for path in /tmp/claude-1000 "$HOME/.claude/projects" "$HOME/.claude-mem" "$HOME/.codex/sessions" \
    "$piece/SPEC.md" "$piece/run-contract-audit.sh" "$piece/evidence" "$piece/ASTRA-contract.raw" \
    "$stage"/DEVIR-*.md "$stage/FABLE-BY-CREDIT.md" "$root/work/STATE.md" "$root/work/Codex" \
    "$root/work/jobs/20261019-degerli-is-danisma/MEASURE.md" "$root/work/jobs/20261214-astra-danisma" \
    "$root/work/jobs/20261214-astra-karsilastirma"; do
  if [[ -e "$path" ]]; then denied+=(--deny-read "$path"); fi
done
date +%s > "$piece/evidence/contract-audit.start"
tools/scripts/governance/refuter.sh --effort max --model astra "${denied[@]}" \
  -o "$piece/ASTRA-contract.md" "$(cat "$piece/blind/AUDIT-BRIEF.txt")" \
  </dev/null > "$piece/ASTRA-contract.raw" 2>&1 || { result=$?; tail -c 520 "$piece/ASTRA-contract.raw"; exit "$result"; }
test -s "$piece/ASTRA-contract.md"
printf 'Contract review returned in %s seconds\n' "$(( $(date +%s) - $(cat "$piece/evidence/contract-audit.start") ))"
