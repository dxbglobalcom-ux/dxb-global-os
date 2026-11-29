#!/bin/bash
# M2: os_engine's UPDATE on os_clock.version as column grants. usage: m2-variant.sh "<cols>" <label>
#   cols: comma list for `update (<cols>)`, or "" for no UPDATE at all. The table-level UPDATE is revoked first.
W=/tmp/claude-1000/-home-dxb-DxB-Global-OS/76178abf-b794-4cfb-ba4a-5e7ea16fb6df/scratchpad/p10-measure-2
MARK=$(grep -o 'p10-installer-[0-9]*' "$W/m1-preinstall.out" | head -1)
G=(); [ -n "$1" ] && G=("grant update ($1) on table os_clock.version to os_engine")
node "$W/sql.mjs" owner "revoke update on table os_clock.version from os_engine" "${G[@]}" \
  "select a.attname, pg_catalog.has_column_privilege('os_engine', 'os_clock.version'::regclass, a.attname, 'UPDATE') upd from pg_catalog.pg_attribute a where a.attrelid = 'os_clock.version'::regclass and a.attnum > 0 order by a.attnum" \
  "select pg_catalog.has_table_privilege('os_engine', 'os_clock.version', 'UPDATE') table_level_update"
node "$W/run.mjs" mark="$MARK" wait=75 2>&1
