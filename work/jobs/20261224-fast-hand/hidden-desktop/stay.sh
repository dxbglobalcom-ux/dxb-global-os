#!/bin/bash
# Keeps a hidden desktop up, so that many programs can be run inside it one after another (inside.sh).
#   hidden.sh <base folder> stay.sh     start it in the background; it ends when <base folder>/stop appears
export -p > "$HOME/../env.sh"
touch "$HOME/../ready"
while [ ! -e "$HOME/../stop" ]; do sleep 0.5; done
