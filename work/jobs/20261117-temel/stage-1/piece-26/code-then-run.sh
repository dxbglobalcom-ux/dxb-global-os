#!/usr/bin/env bash
# The code's session, then the typecheck and its first run on the bench exactly as it was left. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"; R="/home/dxb/DxB Global OS"
"$D/run-astra.sh" CA || exit 1
sha256sum --quiet -c "$D/evidence/artifacts-tests.sha256" && echo TESTS_UNTOUCHED
pnpm -s --dir "$R" foundation:typecheck && echo TYPECHECK_OK
"$D/run-artifacts.sh" first-run
