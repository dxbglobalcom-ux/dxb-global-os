#!/usr/bin/env bash
# The blind pass over piece 20's contract, before its tests: the auditor alone, from one brief; its exit wakes the lead.
# Denied: the lead's scratchpad, the transcripts, the memory, the signed contract (it names who writes), the hands'
# briefs, the hand-over notes, the measure, the advisers' talk and STATE.
R="/home/dxb/DxB Global OS"
S="$R/work/jobs/20261117-temel/stage-1"
J="$S/piece-20"
cd "$R" || exit 1
echo 100 > /proc/self/oom_score_adj 2>/dev/null
D=(--deny-read /tmp/claude-1000 --deny-read /home/dxb/.claude/projects --deny-read /home/dxb/.claude-mem)
for f in "$J/SPEC.md" "$J/run-audits.sh" "$J/R1-HAND-BRIEF.txt" "$J/R2-HAND-BRIEF.txt" "$J/TRIAL-HAND-BRIEF.txt" \
         "$S/DEVIR-2026-12-08-d.md" "$S/DEVIR-2026-12-09-c.md" "$S/DEVIR-2026-12-09-e.md" "$S/DEVIR-2026-12-14.md" \
         "$S/DEVIR-2026-12-15.md" \
         "$R/work/jobs/20261019-degerli-is-danisma/MEASURE.md" "$R/work/STATE.md" \
         "$R/work/jobs/20261214-astra-danisma" "$R/work/jobs/20261214-astra-karsilastirma"; do
  [ -e "$f" ] && D+=(--deny-read "$f")
done
B="$(cat "$J/blind/AUDIT-BRIEF.txt")"
tools/scripts/governance/refuter.sh --effort xhigh "${D[@]}" "$B" > "$J/SOL.raw" 2>&1
echo "EXIT $?" >> "$J/SOL.raw"
echo "SOL: $(tail -c 200 "$J/SOL.raw" | tr '\n' ' ')"
