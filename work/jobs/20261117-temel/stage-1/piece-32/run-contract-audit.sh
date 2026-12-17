#!/usr/bin/env bash
# The blind pass over piece 32's contract, before its tests: GPT-6.3 Astra at max, read-only. Its exit wakes the lead.
R="/home/dxb/DxB Global OS"; S="$R/work/jobs/20261117-temel/stage-1"; J="$S/piece-32"
cd "$R" || exit 1
echo 100 > /proc/self/oom_score_adj 2>/dev/null
D=(--deny-read /tmp/claude-1000 --deny-read /home/dxb/.claude/projects --deny-read /home/dxb/.claude-mem)
for f in "$J/SPEC.md" "$J/run-contract-audit.sh" "$J"/*-BRIEF.txt "$J/ASTRA-contract-1.md" "$J/build-audit" "$J/amend-sentence.py" "$S"/DEVIR-*.md "$R/work/jobs/20261019-degerli-is-danisma/MEASURE.md" \
         "$R/work/STATE.md" "$R/work/jobs/20261214-astra-danisma" "$R/work/jobs/20261214-astra-karsilastirma"; do
  [ -e "$f" ] && D+=(--deny-read "$f")
done
date +%s > "$J/evidence/contract-audit.start"
tools/scripts/governance/refuter.sh --effort max --model astra "${D[@]}" -o "$J/ASTRA-contract.md" "$(cat "$J/blind/AUDIT-BRIEF.txt")" < /dev/null > "$J/ASTRA-contract.raw" 2>&1
echo "EXIT $? minutes=$(( ($(date +%s) - $(cat "$J/evidence/contract-audit.start")) / 60 ))" >> "$J/ASTRA-contract.raw"
tail -c 120 "$J/ASTRA-contract.raw"
