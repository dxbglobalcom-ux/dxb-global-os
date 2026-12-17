#!/usr/bin/env bash
# The code's session, then its first run on the bench exactly as it was left. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"; R="/home/dxb/DxB Global OS"
"$D/run-astra.sh" C || exit 1
pnpm -s --dir "$R" foundation:typecheck && echo TYPECHECK_OK
"$D/run-halal.sh" first-run
