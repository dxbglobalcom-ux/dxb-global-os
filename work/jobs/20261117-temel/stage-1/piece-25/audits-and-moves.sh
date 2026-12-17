#!/usr/bin/env bash
# The three blind audits of the code and the hand that moves the older tests, at once. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"
"$D/build-audit/audit-run.sh" "$1" & a=$!
"$D/run-astra.sh" TM & m=$!
wait $a; wait $m
