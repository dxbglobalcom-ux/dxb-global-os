#!/usr/bin/env bash
# Piece 14 (B85, stage 0), hand C, item 2 (SPEC §6.4 item 2): the guard the rows' giving sends first, measured on a real
# instance before it is written into the command — the same text, the same psql words as step 19 gives them
# (`docker exec -i <id> psql -X -q -v ON_ERROR_STOP=1 -U supabase_admin -d postgres -f -`): once carrying the sysid the
# instance's `up` answered, then carrying another (its last digit changed). After each guard one plain statement stands
# in for the rows: whether it ran shows whether anything after the guard was given.
#
# Run as ONE command under the bench's flock, from anywhere:
#   flock -w 30 /tmp/claude-1000/bench-14.flock bash "<this file>" > "<this file's name>.out" 2>&1
# It starts nothing when an instance stands, and it ends with none standing (status → INSTANCE_ABSENT).
set -u
REPO="/home/dxb/DxB Global OS"
BENCH="$REPO/foundation/bench/src/cli.ts"
bench() { env -i PATH="$PATH" HOME="$HOME" node "$BENCH" "$@"; }
stamp() { date -u +%Y-%m-%dT%H:%M:%S.%3NZ; }
guard() {
  printf '%s\n' \
    'do $guard$' \
    'begin' \
    "  if (select system_identifier::pg_catalog.text from pg_catalog.pg_control_system()) is distinct from '$1' then" \
    "    raise exception 'the rows refused: this cluster is not the instance the upgrade-up of this run made';" \
    '  end if;' \
    'end' \
    '$guard$;'
}
give() {
  local container="$1" sysid="$2"
  { guard "$sysid"; printf '%s\n' "select 'after the guard' as given;"; } > "$WORK/input.sql"
  echo "--- the input, whole:"; cat "$WORK/input.sql"
  env -i PATH="$PATH" HOME="$HOME" docker exec -i "$container" psql -X -q -v ON_ERROR_STOP=1 -U supabase_admin -d postgres -f - \
    < "$WORK/input.sql" > "$WORK/given.stdout" 2> "$WORK/given.stderr"
  local code=$?
  echo "--- psql's stdout:"; cat "$WORK/given.stdout"
  echo "--- psql's stderr:"; cat "$WORK/given.stderr"
  echo "--- psql's exit: $code"
}
WORK="/tmp/claude-1000/s/639546449542/scratchpad/14fix-C-guard"
mkdir -p "$WORK"

echo "$(stamp) node $(node --version), HEAD $(git -C "$REPO" rev-parse HEAD)"
first="$(bench status)"; echo "$(stamp) status first: $first (exit $?)"
if [ "$first" != "INSTANCE_ABSENT" ]; then echo "$(stamp) an instance stands, or status did not answer: nothing started"; exit 1; fi

up="$(bench up 2>/dev/null)"; echo "$(stamp) up: $up"
sysid="$(printf '%s\n' "$up" | sed -n 's/^INSTANCE_UP sysid=\([0-9][0-9]*\) .*$/\1/p' | tail -1)"
container="$(env -i PATH="$PATH" HOME="$HOME" docker ps --no-trunc --filter label=com.supabase.cli.project=DxB_Foundation --format '{{.ID}} {{.Names}}' | sed -n 's/^\([0-9a-f]\{64\}\) supabase_db_DxB_Foundation$/\1/p')"
echo "$(stamp) the sysid up answered: $sysid; the database container: $container"

if [ -n "$sysid" ] && [ -n "$container" ]; then
  echo "$(stamp) 1. the guard carrying the sysid up answered:"
  give "$container" "$sysid"
  last="${sysid: -1}"; other="${sysid:0:${#sysid}-1}$(( (last + 1) % 10 ))"
  echo "$(stamp) 2. the guard carrying another sysid ($other):"
  give "$container" "$other"
else
  echo "$(stamp) no sysid or no container: nothing given"
fi

echo "$(stamp) down:"; bench down 2>/dev/null; echo "exit=$?"
echo "$(stamp) status after it:"; bench status; echo "exit=$?"
echo "$(stamp) done"
