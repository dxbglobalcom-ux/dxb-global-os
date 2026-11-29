#!/bin/bash
# T2's hand: one fresh foundation instance, the chain, the logins, the reading named by $1, and down — whatever happened.
# Run only through bench-run.sh (it holds the bench and stands at the repository's root).
set -u
HERE=".planning/quick/20261117-temel/stage-0/piece-9/evidence/t2-runs"
down() { node foundation/bench/src/cli.ts down 2>&1 | tail -1; }
trap down EXIT
node foundation/bench/src/cli.ts fresh 2>&1 | tail -1
node foundation/chain/src/cli.ts up 2>&1 | tail -1
node foundation/bench/src/cli.ts logins 2>&1 | tail -1
node "$HERE/$1"
echo "reading ended $?"
