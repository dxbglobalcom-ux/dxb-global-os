#!/bin/bash
# Runs a program inside a hidden desktop that stay.sh keeps up.
#   inside.sh <base folder> python3 -B program.py
B=$1; shift
exec env -i bash -c '. "$1/env.sh"; shift; exec "$@"' x "$B" "$@"
