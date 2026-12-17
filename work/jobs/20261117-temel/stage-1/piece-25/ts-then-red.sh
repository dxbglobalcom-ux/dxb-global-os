#!/usr/bin/env bash
# The second audit's cases, then the halal suites over the code as it was audited. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"
"$D/run-astra.sh" TS || exit 1
"$D/run-halal.sh" audit-2-red
