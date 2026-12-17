#!/usr/bin/env bash
# The older files that were red in a run of moved-run.sh, once more: moved-again.sh <the run's printed lines> <name of the new folder>. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"; L="${1:?the lines of the run}"; N="${2:?name of the folder}"
mapfile -t red < <(awk '$2 ~ /^exit=[1-9]/ {print $3}' "$L")
[ ${#red[@]} -gt 0 ] || { echo "NOTHING_RED"; exit 0; }
OUT="$N" "$D/moved-run.sh" "${red[@]}"
