#!/bin/bash
# Runs a program in the hidden desktop of hidden-card.sh, with its X display; refuses when there is none.   in.sh <base folder> program...
B=$1; shift
XA=$(ls "$B"/run/.mutter-Xwaylandauth* | head -1); [ -n "$XA" ] || exit 9
XD=$(grep -o "Using public X11 display :[0-9]*" "$B/shell.log" | grep -o ":[0-9]*$")
exec prlimit --core=1:1 env -i bash -c '. "$1/env.sh"; export DISPLAY="$2" XAUTHORITY="$3"; shift 3; exec "$@"' x "$B" "$XD" "$XA" "$@"
