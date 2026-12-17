#!/usr/bin/env bash
# The tests said again by his word, then the typecheck and the red run. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"; R="/home/dxb/DxB Global OS"
"$D/run-astra.sh" T2 || exit 1
pnpm -s --dir "$R" foundation:typecheck && echo TYPECHECK_OK
"$D/run-halal.sh" sentence-red
