#!/usr/bin/env bash
# REDDIT'S OWN SEARCH PAGE, READ THROUGH THE SIGNED-IN HIDDEN CHROME (2026-11-30).
# Reddit now answers `opencli reddit search` (its search.json) with an HTML "Blocked" page. The search page
# itself reads fine in the hidden Chrome, but its thread links are relative (/r/<sub>/comments/<id>/<slug>/);
# this prints each thread once as `- url: https://www.reddit.com/...`, the shape opencli's search printed,
# so the sweep's channel table keeps one plain command (its `|` is the table's separator).
#   reddit-search.sh "<url-encoded short query>"
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
[ -n "${1:-}" ] || { echo "usage: reddit-search.sh \"<url-encoded query>\"" >&2; exit 2; }
python3 "$HERE/hidden.py" read "https://www.reddit.com/search/?q=$1" --wait 5 \
  | grep -oE '/r/[A-Za-z0-9_]+/comments/[A-Za-z0-9]+/[^)?" ]*' \
  | awk '!seen[$0]++ { print "- url: https://www.reddit.com" $0 }'
