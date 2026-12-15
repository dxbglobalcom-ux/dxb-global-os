#!/usr/bin/env bash
# Piece 20: the chain's own proof on the tree with the piece's files, before the code's commit.
R="/home/dxb/DxB Global OS"; O="$R/work/jobs/20261117-temel/stage-1/piece-20/evidence/proof-run.out"
echo 100 > /proc/self/oom_score_adj 2>/dev/null
NO_COLOR=1 pnpm -s --dir "$R" foundation:bench --only proof > "$O" 2>&1; code=$?
tail -5 "$O"; echo "PROOF exit=$code instance=$(pnpm -s --dir "$R" foundation:instance status | tail -1)"; exit $code
