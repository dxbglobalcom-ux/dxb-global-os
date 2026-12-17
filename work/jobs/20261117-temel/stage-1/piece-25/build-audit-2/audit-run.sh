#!/usr/bin/env bash
# Piece 25, said again by his word: the code's blind pass — Fable 5.2, Opus 5.5 at max and Sol at once, one brief: audit-run.sh <the code's commit>. One wake for the lead.
R="/home/dxb/DxB Global OS"; J="$R/work/jobs/20261117-temel/stage-1/piece-25"; A="$J/build-audit-2"; T=b000cb4a; C="${1:?commit of the code}"
cd "$R" || exit 1
echo 100 > /proc/self/oom_score_adj 2>/dev/null
[ -s "$J/evidence/sentence-first-run.out" ] || { echo "NOT_RUN the code's first run is missing"; exit 2; }
sed -e "s/@TESTS@/$T/g" -e "s/@CODE@/$C/g" "$A/blind/BRIEF-2.template.txt" > "$A/blind/BRIEF.txt"
D=(--deny-read /tmp/claude-1000 --deny-read /home/dxb/.claude/projects --deny-read /home/dxb/.claude-mem --deny-read "$J/lists" --deny-read "$J/build-audit")
for f in "$J"/*.raw "$J"/*-report.md "$J"/*-BRIEF.txt "$J"/ASTRA-contract*.md "$J"/evidence/*-report.md "$J/run-astra.sh" "$J/blind" \
         "$R"/work/jobs/20261117-temel/stage-1/DEVIR-*.md "$R/work/STATE.md"; do [ -e "$f" ] && D+=(--deny-read "$f"); done
t() { date +%s > "$A/$1.start"; }
( t fable; tools/scripts/governance/fable-audit.sh "$A" "$A/blind/BRIEF.txt" high > "$A/fable.out" 2>&1; date +%s > "$A/fable.end" ) & F=$!
( t opus; tools/scripts/governance/fable-audit.sh "$A" "$A/blind/BRIEF.txt" max opus > "$A/opus.out" 2>&1; date +%s > "$A/opus.end" ) & O=$!
( t sol; tools/scripts/governance/refuter.sh --effort xhigh "${D[@]}" "$(cat "$A/blind/BRIEF.txt")" > "$A/SOL.raw" 2>&1; echo "EXIT $?" >> "$A/SOL.raw"; date +%s > "$A/sol.end" ) & S=$!
wait "$F" "$O" "$S"
echo "FABLE: $(tail -1 "$A/fable.out")"; echo "OPUS: $(tail -1 "$A/opus.out")"; echo "SOL: $(tail -c 160 "$A/SOL.raw" | tr '\n' ' ')"
