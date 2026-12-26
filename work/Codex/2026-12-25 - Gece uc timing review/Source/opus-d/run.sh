#!/bin/bash
set -eu
cd /home/dxb/Videos/dxb-motion/opus-d
exec /home/dxb/.local/bin/blender -b --factory-startup --python-exit-code 1 --python scene.py -- frames --frames "$@"
