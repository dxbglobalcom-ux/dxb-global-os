#!/usr/bin/env bash
# The red run on the copy that has the cases and not the code, then the code's first run on a copy taken exactly as it was left. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"
echo RED; TREE=/home/dxb/dxb-p26-red "$D/run-artifacts.sh" artifacts-red; [ $? -eq 2 ] && exit 2
echo FIRST; TREE=/home/dxb/dxb-p26-first "$D/run-artifacts.sh" first-run
