#!/usr/bin/env bash
# The three blind audits of the code said again, and the hand that moves the older tests, at once. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"
"$D/build-audit-2/audit-run.sh" "${1:?commit of the code}" & a=$!
"$D/run-astra.sh" M2 & m=$!
wait $a; wait $m
