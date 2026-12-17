#!/usr/bin/env bash
# The piece's own suites, then every older test file it moves, on the tree as it stands. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"
"$D/run-birth.sh" audit-green-2
"$D/moved-run.sh" | grep -v 'exit=0'
