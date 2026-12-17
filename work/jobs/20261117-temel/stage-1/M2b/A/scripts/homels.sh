#!/bin/bash
# names and birth times only, depth 1 of ~ and ~/.config, ~/.claude (listing, nothing opened)
for d in /home/dxb /home/dxb/.config /home/dxb/.claude; do find "$d" -mindepth 1 -maxdepth 1 -printf '%B@ %p\n' 2>/dev/null; done | sort -k2
