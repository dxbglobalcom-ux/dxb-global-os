#!/usr/bin/env bash
# Every group in turn; the card is freed between them.   bake.sh [group side samples]...   Then pack.py <group>... lays them where the page finds them.
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; export PYTHONDONTWRITEBYTECODE=1
[ $# -eq 0 ] && set -- light 0 0 floor 2048 1000 soft 2048 900 desk 2048 900 ceiling 2048 700 shell 4096 700
while [ $# -gt 0 ]; do echo "== $1"; flock /home/dxb/.local/share/dxb/gpu.lock blender -b --factory-startup --python "$HERE/bake.py" -- "$1" "$2" "$3" 2>&1 | grep -E "^uv|light mean|vertices lit|WROTE|Error|error|line [0-9]"; shift 3; done; echo ALLDONE
