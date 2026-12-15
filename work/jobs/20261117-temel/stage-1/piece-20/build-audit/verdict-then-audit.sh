#!/usr/bin/env bash
# Piece 20: the verdict at the code's commit, then — only when it is green — the build's blind pass, Fable 5.2 and Sol
# side by side from one brief. One wake for the lead. Usage: verdict-then-audit.sh <tests commit> <code commit>
R="/home/dxb/DxB Global OS"; J="$R/work/jobs/20261117-temel/stage-1/piece-20"; A="$J/build-audit"; O="$A/blind/outputs"
T="${1:?tests commit}"; C="${2:?code commit}"
cd "$R" || exit 1
echo 100 > /proc/self/oom_score_adj 2>/dev/null
mkdir -p "$O"
cp -r "$J/evidence/moved" "$J/evidence/law-run.out" "$J/evidence/proof-run.out" "$O/"
export NO_COLOR=1
pnpm -s foundation:typecheck > "$O/typecheck.out" 2>&1; a=$?
pnpm -s foundation:verify --all --rev "$C" > "$O/verify-all.out" 2>&1; b=$?
pnpm -s tools:test > "$O/tools.out" 2>&1; c=$?
echo "typecheck=$a verify=$b ($(tail -1 "$O/verify-all.out")) tools=$c ($(grep -E '^ +Tests ' "$O/tools.out" | tail -1 | xargs))"
[ "$a$b$c" = "000" ] || { echo "VERDICT_RED — the audit was not started"; exit 1; }
sed -e "s/@TESTS@/$T/g" -e "s/@CODE@/$C/g" -e "s|@BLIND@|$A/blind|g" "$A/blind/BRIEF.template.txt" > "$A/blind/BRIEF.txt"
D=(--deny-read /tmp/claude-1000 --deny-read /home/dxb/.claude/projects --deny-read /home/dxb/.claude-mem)
for f in "$J"/*.raw "$J"/*-report.md "$J"/*-BRIEF.txt "$J/SOL.md" "$J/fable-audit.md" "$J/evidence/TRIAL.md" \
         "$R"/work/jobs/20261117-temel/stage-1/DEVIR-*.md "$R/work/STATE.md"; do [ -e "$f" ] && D+=(--deny-read "$f"); done
( tools/scripts/governance/fable-audit.sh "$A" "$A/blind/BRIEF.txt" high > "$A/fable.out" 2>&1 ) & F=$!
( tools/scripts/governance/refuter.sh --effort xhigh "${D[@]}" "$(cat "$A/blind/BRIEF.txt")" > "$A/SOL.raw" 2>&1; echo "EXIT $?" >> "$A/SOL.raw" ) & S=$!
wait "$F"; wait "$S"
echo "FABLE: $(tail -1 "$A/fable.out")"; echo "SOL: $(tail -c 160 "$A/SOL.raw" | tr '\n' ' ')"
