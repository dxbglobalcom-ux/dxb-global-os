#!/bin/bash
# The lead sees T1 red for the right reason: the clock's tests run on the tree WITHOUT the two schema files and the
# module (moved aside, put back on every path).
set -u
R="/home/dxb/DxB Global OS"; S="/tmp/claude-1000/-home-dxb-DxB-Global-OS/76178abf-b794-4cfb-ba4a-5e7ea16fb6df/scratchpad/aside"
mkdir -p "$S"
back() { mv "$S/0006-clock.sql" "$S/0007-clock-engine.sql" "$R/db/schema/"; mv "$S/index.ts" "$R/foundation/clock/src/index.ts"; echo "== put back: $(ls "$R/db/schema" | tr '\n' ' ') $(ls "$R/foundation/clock/src")"; }
trap back EXIT
mv "$R/db/schema/0006-clock.sql" "$R/db/schema/0007-clock-engine.sql" "$S/"; mv "$R/foundation/clock/src/index.ts" "$S/"
cd "$R" && pnpm -s foundation:test foundation/tests/clock 2>&1 | grep -v '^$' | tail -25 | cut -c1-260
