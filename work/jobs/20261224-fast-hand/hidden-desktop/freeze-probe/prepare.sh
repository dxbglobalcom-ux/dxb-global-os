#!/bin/bash
# Builds the probe and copies the tool as it is now (or the folder given) to /tmp/fh-freeze; see README.md.
set -e
D=$(dirname "$(realpath "$0")"); B=/tmp/fh-freeze; T=${1:-$D/../../../../../tools/fast-hand}
mkdir -p $B/probe/cfg/wireplumber/wireplumber.conf.d $B/tool
cp "$D"/*.py "$D"/sealed.sh $B/probe/; cp "$D"/90-none.conf $B/probe/cfg/wireplumber/wireplumber.conf.d/
cp "$T"/*.py "$T"/ways.txt $B/tool/
gcc -O1 -Wno-format-truncation -I $B/src/pw/src -I $B/src/pw/spa/include -I $B/inc "$D/producer.c" -o $B/probe/producer -l:libpipewire-0.3.so.0 -lm
gcc -O1 -shared -fPIC "$D/widen.c" -o $B/probe/widen.so -ldl
