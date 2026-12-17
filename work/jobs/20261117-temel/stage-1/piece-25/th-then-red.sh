#!/usr/bin/env bash
# The tests' second sitting, then the typecheck and the red run. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"; R="/home/dxb/DxB Global OS"
"$D/run-astra.sh" TH || exit 1
pnpm -s --dir "$R" foundation:typecheck && echo TYPECHECK_OK
"$D/run-halal.sh" second-red
