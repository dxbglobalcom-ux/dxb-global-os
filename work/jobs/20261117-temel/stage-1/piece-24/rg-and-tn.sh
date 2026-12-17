#!/usr/bin/env bash
# The audit's cases on the bench, and the older tests' second sitting, at once. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"
"$D/red-then-green.sh" "$1" & a=$!
sleep 8; "$D/run-astra.sh" TN & b=$!
wait $a; wait $b
