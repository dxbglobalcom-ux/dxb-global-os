#!/usr/bin/env bash
# The piece's own suites, then, where they are green, every older test file it moves and the measurement, on the tree as it stands. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"
"$D/run-halal.sh" "${1:?name of the output}" || exit 1
"$D/moved-run.sh" | grep -v 'exit=0'
"$D/lists/measure.sh"
