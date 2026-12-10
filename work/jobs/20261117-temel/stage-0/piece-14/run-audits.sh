#!/usr/bin/env bash
# Piece 14 — the stage's one blind audit: Sol at xhigh and Fable at high, at the same moment, from the same brief.
J="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-0/piece-14"
cd "/home/dxb/DxB Global OS" || exit 1
echo "== HEAD $(git rev-parse HEAD) $(date -Is)"
(
  tools/scripts/governance/refuter.sh --effort xhigh \
    --deny-read /tmp/claude-1000 --deny-read /home/dxb/.claude/projects --deny-read /home/dxb/.claude-mem \
    "$(cat "$J/audit-brief.txt")" > "$J/SOL.raw" 2>&1
  echo "EXIT $?" >> "$J/SOL.raw"
) &
(
  tools/scripts/governance/fable-audit.sh "$J" "$J/audit-brief.txt" high > "$J/fable-audit.out" 2>&1
  echo "EXIT $?" >> "$J/fable-audit.out"
) &
wait
echo "== ended $(date -Is)"
echo "== SOL"; tail -c 300 "$J/SOL.raw"; echo; echo "== FABLE"; tail -c 300 "$J/fable-audit.out"; wc -c "$J/SOL.raw" "$J/fable-audit.md"
