#!/usr/bin/env bash
# usage: 14fix-B-run.sh <log> <title> <vitest arguments: test files, -t <pattern>…>
# Piece 14, hand B: one run of the foundation's vitest, appended to <log>, then the bench's `status` — which must say
# INSTANCE_ABSENT. The caller runs this file under the bench's flock (flock -w <s> /tmp/claude-1000/bench-14.flock …).
set -u
cd "/home/dxb/DxB Global OS" || exit 1
log=$1
title=$2
shift 2
{
  echo
  echo "### $title — $(date -Iseconds)"
  echo "\$ foundation/tests/node_modules/.bin/vitest run --config foundation/tests/vitest.config.ts $*"
  NO_COLOR=1 foundation/tests/node_modules/.bin/vitest run --config foundation/tests/vitest.config.ts "$@" 2>&1
  echo "vitest exit=$?"
  echo "\$ env -i PATH=… HOME=… node foundation/bench/src/cli.ts status"
  env -i PATH="$PATH" HOME="$HOME" node foundation/bench/src/cli.ts status 2>&1 | tail -n 1
} >> "$log"
