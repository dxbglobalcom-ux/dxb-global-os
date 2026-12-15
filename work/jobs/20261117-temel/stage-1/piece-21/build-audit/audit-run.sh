#!/usr/bin/env bash
# Piece 21: the two codes' blind pass — Fable 5.2, Opus 5.5 at max and Sol at once, one brief. One wake for the lead.
R="/home/dxb/DxB Global OS"; J="$R/work/jobs/20261117-temel/stage-1/piece-21"; A="$J/build-audit"; T=1b987b23e4dd91cfdc9222e732285d4e00a27a1a
cd "$R" || exit 1
echo 100 > /proc/self/oom_score_adj 2>/dev/null
for c in A B; do [ -f "$A/blind/code-$c/db/schema/0017-runs-and-the-claim.sql" ] && [ -s "$A/blind/outputs/first-$c.out" ] || { echo "NOT_RUN code $c or its run is missing"; exit 2; }; done
sed -e "s/@TESTS@/$T/g" -e "s|@BLIND@|$A/blind|g" "$A/blind/BRIEF.template.txt" > "$A/blind/BRIEF.txt"
D=(--deny-read /tmp/claude-1000 --deny-read /home/dxb/.claude/projects --deny-read /home/dxb/.claude-mem --deny-read /home/dxb/dxb-p21-a --deny-read /home/dxb/dxb-p21-b)
for f in "$J"/*.raw "$J"/*-report.md "$J"/*-BRIEF.txt "$J/ASTRA-contract.md" "$J/blind-lot.txt" "$J/run-code.sh" \
         "$R"/work/jobs/20261117-temel/stage-1/DEVIR-*.md "$R/work/STATE.md"; do [ -e "$f" ] && D+=(--deny-read "$f"); done
t() { date +%s > "$A/$1.start"; }
( t fable; tools/scripts/governance/fable-audit.sh "$A" "$A/blind/BRIEF.txt" high > "$A/fable.out" 2>&1; date +%s > "$A/fable.end" ) & F=$!
( t opus; tools/scripts/governance/fable-audit.sh "$A" "$A/blind/BRIEF.txt" max opus > "$A/opus.out" 2>&1; date +%s > "$A/opus.end" ) & O=$!
( t sol; tools/scripts/governance/refuter.sh --effort xhigh "${D[@]}" "$(cat "$A/blind/BRIEF.txt")" > "$A/SOL.raw" 2>&1; echo "EXIT $?" >> "$A/SOL.raw"; date +%s > "$A/sol.end" ) & S=$!
wait "$F" "$O" "$S"
echo "FABLE: $(tail -1 "$A/fable.out")"; echo "OPUS: $(tail -1 "$A/opus.out")"; echo "SOL: $(tail -c 160 "$A/SOL.raw" | tr '\n' ' ')"
