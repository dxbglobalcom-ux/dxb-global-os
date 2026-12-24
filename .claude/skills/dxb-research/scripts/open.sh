#!/usr/bin/env bash
# THE OPENING OF A RESEARCH IN ONE COMMAND — the sweep, then one screen of what it brought.
#
# WHY. Measured on a real research (skill loop, 2026-12-24): after the sweep the lead spent three to
# five more commands picking through its folder by hand (cat, head -c, its own python for the pages
# that a door saved inside JSON), and one of them was refused by the cost gate. This is the sweep and
# that reading, once: which channels answered, what each one found, and the lines of the pages it read.
#
#   open.sh "<3-6 words>" <outdir> [--find "word|word"] [sweep.sh's own options:
#           --kisa "<3-6 words>" --set pazar|teknik|bilim|hepsi --only a,b --skip a,b --with a]
#
# <outdir> is the sweep's raw folder, as before; the sweep's own table is kept in <outdir>.log.
# The whole command ends inside 170 seconds: a sweep still running at 150 s is stopped, and what had
# landed by then is shown, with a line saying so. Look again later: read.py --sweep <outdir>.
set -uo pipefail
R="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
Q="${1:-}"; OUT="${2:-}"
[ -n "$Q" ] && [ -n "$OUT" ] || { echo "usage: open.sh \"<3-6 words>\" <outdir> [--find \"word|word\"] [--kisa \"<words>\"] [--set pazar|teknik|bilim|hepsi] [--only a,b] [--skip a,b]" >&2; exit 2; }
shift 2
FIND=""; ARGS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --find) FIND="${2:-}"; shift 2 ;;
    *) ARGS+=("$1"); shift ;;
  esac
done
LOG="${OUT%/}.log"
T0=$(date +%s)
timeout 150 bash "$R/sweep.sh" "$Q" "$OUT" ${ARGS[@]+"${ARGS[@]}"} > "$LOG" 2>&1
RC=$?
echo "the sweep took $(( $(date +%s) - T0 )) s · its own table: $LOG"
[ "$RC" = 124 ] && echo "!! the sweep was stopped at 150 s: what follows is what had landed by then"
[ "$RC" != 0 ] && [ "$RC" != 124 ] && { echo "!! the sweep ended with code $RC; its last lines:"; tail -n 5 "$LOG"; }
if [ -n "$FIND" ]; then
  python3 "$R/read.py" --sweep "$OUT" --find "$FIND"
else
  python3 "$R/read.py" --sweep "$OUT"
fi
