#!/usr/bin/env bash
# The corrections and their cases, two sessions at once. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"
"$D/run-astra.sh" CE & a=$!
"$D/run-astra.sh" TE & b=$!
wait $a; wait $b
