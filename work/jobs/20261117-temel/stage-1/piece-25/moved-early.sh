#!/usr/bin/env bash
# The older tests as hand M left them, over the code they were written for (the audited commit), in a copy apart. One wake for the lead.
R="/home/dxb/DxB Global OS"; W=/home/dxb/dxb-p25-red; D="$(dirname "$(readlink -f "$0")")"; C="${1:?the audited commit}"; shift
git -C "$R" worktree add --detach "$W" "$C" >/dev/null 2>&1 || git -C "$W" checkout -qf --detach "$C" || exit 1
rsync -a --delete --exclude node_modules "$R/foundation/tests/" "$W/foundation/tests/"
pnpm -s --dir "$W" install --offline --frozen-lockfile > /tmp/p25-install.out 2>&1 || { tail -3 /tmp/p25-install.out; exit 1; }
ROOT="$W" OUT=moved-early "$D/moved-run.sh" "$@"
