#!/usr/bin/env bash
# The second blind pass over piece 22's contract, over its correction: GPT-6.3 Astra at max, read-only. Its exit wakes the lead.
R="/home/dxb/DxB Global OS"; S="$R/work/jobs/20261117-temel/stage-1"; J="$S/piece-22"
cd "$R" || exit 1
echo 100 > /proc/self/oom_score_adj 2>/dev/null
D=(--deny-read /tmp/claude-1000 --deny-read /home/dxb/.claude/projects --deny-read /home/dxb/.claude-mem)
for f in "$J/SPEC.md" "$J"/run-contract-audit*.sh "$J/blind" "$J/ASTRA-contract.md" "$J/ASTRA-contract.raw" "$J/evidence/C-report.md" "$J"/*-BRIEF.txt "$S"/DEVIR-*.md "$R/work/jobs/20261019-degerli-is-danisma/MEASURE.md" \
         "$R/work/STATE.md" "$R/work/jobs/20261214-astra-danisma" "$R/work/jobs/20261214-astra-karsilastirma"; do
  [ -e "$f" ] && D+=(--deny-read "$f")
done
date +%s > "$J/evidence/contract-audit-2.start"
tools/scripts/governance/refuter.sh --effort max --model astra "${D[@]}" -o "$J/ASTRA-contract-2.md" "$(cat "$J/blind-2/AUDIT-BRIEF.txt")" > "$J/ASTRA-contract-2.raw" 2>&1
echo "EXIT $? minutes=$(( ($(date +%s) - $(cat "$J/evidence/contract-audit-2.start")) / 60 ))" >> "$J/ASTRA-contract-2.raw"
tail -c 120 "$J/ASTRA-contract-2.raw"
