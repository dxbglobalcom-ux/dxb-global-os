#!/bin/bash
# what the key starts: one line for each start, then the command itself
date +%s.%N >> /tmp/fh13/starts.txt
. /tmp/fh13/box.env
exec python3 -B "/home/dxb/DxB Global OS/tools/fast-hand/direct.py" >>/tmp/fh13/direct.log 2>&1
