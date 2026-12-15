#!/usr/bin/env bash
# Piece 20: the build's blind pass, Fable 5.2 and Sol side by side from one brief. One wake for the lead.
# The verdict ran first (verdict-then-audit.sh); it started no audit, because the records ruler alone was red.
R="/home/dxb/DxB Global OS"; J="$R/work/jobs/20261117-temel/stage-1/piece-20"; A="$J/build-audit"
T=2bd02345695bc664ce4d7be97be8ff926a23abff; C=48a55a46d0068ec66a12e97d4ee4ace5bb5ab5a9
cd "$R" || exit 1
echo 100 > /proc/self/oom_score_adj 2>/dev/null
sed -e "s/@TESTS@/$T/g" -e "s/@CODE@/$C/g" -e "s|@BLIND@|$A/blind|g" "$A/blind/BRIEF.template.txt" > "$A/blind/BRIEF.txt"
D=(--deny-read /tmp/claude-1000 --deny-read /home/dxb/.claude/projects --deny-read /home/dxb/.claude-mem)
for f in "$J"/*.raw "$J"/*-report.md "$J"/*-BRIEF.txt "$J/SOL.md" "$J/fable-audit.md" "$J/evidence/TRIAL.md" \
         "$R"/work/jobs/20261117-temel/stage-1/DEVIR-*.md "$R/work/STATE.md"; do [ -e "$f" ] && D+=(--deny-read "$f"); done
( tools/scripts/governance/fable-audit.sh "$A" "$A/blind/BRIEF.txt" high > "$A/fable.out" 2>&1 ) & F=$!
( tools/scripts/governance/refuter.sh --effort xhigh "${D[@]}" "$(cat "$A/blind/BRIEF.txt")" > "$A/SOL.raw" 2>&1; echo "EXIT $?" >> "$A/SOL.raw" ) & S=$!
wait "$F"; wait "$S"
echo "FABLE: $(tail -1 "$A/fable.out")"; echo "SOL: $(tail -c 160 "$A/SOL.raw" | tr '\n' ' ')"
