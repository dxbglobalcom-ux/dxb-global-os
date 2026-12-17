#!/usr/bin/env bash
# The older tests as hand M left them, over the code they were written for (e7dd70e6), in a copy apart. One wake for the lead.
R="/home/dxb/DxB Global OS"; W=/home/dxb/dxb-p24-red; D="$(dirname "$(readlink -f "$0")")"
git -C "$R" worktree add --detach "$W" e7dd70e6 >/dev/null 2>&1 || git -C "$W" checkout -q --detach e7dd70e6 || exit 1
rsync -a --delete --exclude birth/ --exclude node_modules "$R/foundation/tests/" "$W/foundation/tests/"
pnpm -s --dir "$W" install --offline --frozen-lockfile > /tmp/p24-install.out 2>&1 || { tail -3 /tmp/p24-install.out; exit 1; }
ROOT="$W" OUT=moved-early "$D/moved-run.sh"
