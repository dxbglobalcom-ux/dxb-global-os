#!/bin/bash
# Outside the wall: lets the scenes use his running brain, as any use of it does, and never starts or ends one.
H=/home/dxb/.local/share/dxb/fast-hand; F=/home/dxb/.local/share/dxb/fast-hand-4/real-screen-c/fh
[ -e $H/brain.json ] && kill -0 "$(python3 -c "import json;print(json.load(open('$H/brain.json'))['pid'])")" || { echo "his brain does not run"; exit 1; }
[ "$(python3 -c "import json;d=json.load(open('$H/brain.json'));print(d['model'],d['effort'])")" = "$(cat /tmp/fh16/w/home/.config/dxb/fast-hand/brain)" ] || { echo "his brain is another now"; exit 1; }
touch -c $H/brain.json; install -m 600 $H/brain.json $F/brain.json
