#!/usr/bin/env bash
# Piece 14, hand B — items 1-3 of SPEC §6.2, measured before any code (the hand's brief, "NOTES ON YOUR ITEMS").
# One command under the bench's flock:
#   flock -w 30 /tmp/claude-1000/bench-14.flock bash <this file> > 14fix-B-measured.out 2>&1
# It ends with no instance standing. The one Docker object it makes and removes by name is its own throwaway network
# (part B), and, in part C, the bench's network made beforehand WITH the label — the make then uses it and today's
# `down` removes it; if anything of it is left, it is removed here by its literal name.
set -u
R="/home/dxb/DxB Global OS"
cd "$R" || exit 1
LABEL_KEY=com.supabase.cli.project
PROJECT=DxB_Foundation
THROWAWAY=dxb_foundation_measure_14b
BINDING=com.docker.network.bridge.host_binding_ipv4
CLI=(env -i PATH="$PATH" HOME="$HOME" node foundation/bench/src/cli.ts)
LIST="$HOME/.local/state/dxb/foundation-bench/instances.json"
# The commands' own outputs, kept beside nothing of the repository's.
WORK=/tmp/claude-1000/s/639546449542/scratchpad/measure-14b
mkdir -p /tmp/claude-1000/s/639546449542/scratchpad/measure-14b

section() { printf '\n== %s — %s\n' "$1" "$(date -Iseconds)"; }
benchIds() { docker ps -a --no-trunc --filter "label=$LABEL_KEY=$PROJECT" --format '{{.ID}}'; }
standing() {
  echo "-- status"; "${CLI[@]}" status 2>/dev/null; echo "   exit=$?"
  echo "-- networks whose name holds dxb_foundation_bench (name= matches a part)"
  docker network ls --filter name=dxb_foundation_bench --format '{{.ID}} {{.Name}} {{.Driver}} labels=[{{.Labels}}]'
  echo "-- networks carrying $LABEL_KEY=$PROJECT"
  docker network ls --filter "label=$LABEL_KEY=$PROJECT" --format '{{.ID}} {{.Name}} labels=[{{.Labels}}]'
  echo "-- volumes carrying $LABEL_KEY=$PROJECT"
  docker volume ls --filter "label=$LABEL_KEY=$PROJECT" --format '{{.Name}} labels=[{{.Labels}}]'
  echo "-- volumes whose name holds dxb_foundation, any case"
  docker volume ls --format '{{.Name}}' | grep -i dxb_foundation
  echo "-- containers carrying $LABEL_KEY=$PROJECT"
  docker ps -a --filter "label=$LABEL_KEY=$PROJECT" --format '{{.ID}} {{.Names}}'
  echo "-- the list file's instances and pending"
  node -e 'const f=process.argv[1];try{const l=JSON.parse(require("fs").readFileSync(f,"utf8"));console.log(JSON.stringify({instances:l.instances.length,pending:l.pending??null}))}catch(e){console.log("unreadable or missing: "+e.code)}' "$LIST"
}

section "0. the machine"
docker version --format 'docker server {{.Server.Version}} api {{.Server.APIVersion}}'
node --version
git -C "$R" rev-parse --short HEAD

section "A. what of the bench stands now, with no instance"
standing

section "B. a network's label: honoured by create, listed by ls --filter label=, given by inspect (a throwaway network)"
docker network create --label "$LABEL_KEY=${PROJECT}_measure_14b" --opt "$BINDING=127.0.0.1" "$THROWAWAY"
echo "-- ls --filter label=$LABEL_KEY=${PROJECT}_measure_14b"
docker network ls --filter "label=$LABEL_KEY=${PROJECT}_measure_14b" --format '{{.ID}} {{.Name}}'
echo "-- ls --filter label=$LABEL_KEY=$PROJECT (must NOT list the throwaway: is the value matched whole?)"
docker network ls --filter "label=$LABEL_KEY=$PROJECT" --format '{{.ID}} {{.Name}}'
echo "-- ls --filter label=$LABEL_KEY (the key alone)"
docker network ls --filter "label=$LABEL_KEY" --format '{{.ID}} {{.Name}} labels=[{{.Labels}}]'
echo "-- inspect"
docker network inspect "$THROWAWAY" --format '{{.Name}} id={{.Id}} created={{.Created}} labels={{json .Labels}} options={{json .Options}} attached={{len .Containers}}'
docker network rm "$THROWAWAY"

section "C. a make by today's code on the bench's network made beforehand WITH the label"
docker network create --label "$LABEL_KEY=$PROJECT" --opt "$BINDING=127.0.0.1" dxb_foundation_bench
docker network inspect dxb_foundation_bench --format '{{.Name}} id={{.Id}} created={{.Created}} labels={{json .Labels}} options={{json .Options}} attached={{len .Containers}}'
STARTED=$(date -u +%Y-%m-%dT%H:%M:%S.%NZ)
echo "the make starts at $STARTED"
"${CLI[@]}" up > "$WORK/up.out" 2> "$WORK/up.err"
echo "up exit=$?; its last line: $(tail -n 1 "$WORK/up.out")"
echo "-- its progress lines"
cat "$WORK/up.err"

section "C1. each container of the project: its creation and what it mounts"
for id in $(benchIds); do
  docker inspect --format '{{.Name}} created={{.Created}} mounts:{{range .Mounts}} [{{.Type}} name={{.Name}} dest={{.Destination}}]{{end}}' "$id"
done

section "C2. each volume a container mounts: its creation against the make's start ($STARTED), and its labels"
for v in $(for id in $(benchIds); do docker inspect --format '{{range .Mounts}}{{if eq .Type "volume"}}{{.Name}} {{end}}{{end}}' "$id"; done | tr ' ' '\n' | sort -u); do
  docker volume inspect --format '{{.Name}} created={{.CreatedAt}} labels={{json .Labels}}' "$v"
done

section "C3. the network after the start"
docker network inspect dxb_foundation_bench --format '{{.Name}} id={{.Id}} created={{.Created}} labels={{json .Labels}} options={{json .Options}} attached={{len .Containers}}'
echo "-- networks carrying the label now"
docker network ls --filter "label=$LABEL_KEY=$PROJECT" --format '{{.ID}} {{.Name}}'
echo "-- every network whose name holds DxB_Foundation or dxb_foundation"
docker network ls --format '{{.Name}}' | grep -i dxb_foundation

section "C4. the record the make wrote: its volumes, its containers' count"
node -e 'const l=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const r=l.instances[0];console.log(JSON.stringify({volumes:r?.volumes,containers:r?.containers.length,madeAt:r?.madeAt,pending:l.pending??null}))' "$LIST"

section "D. down by today's code, and what stands after"
"${CLI[@]}" down > "$WORK/down.out" 2> "$WORK/down.err"
echo "down exit=$?; its last line: $(tail -n 1 "$WORK/down.out")"
cat "$WORK/down.err"
if docker network ls --format '{{.Name}}' | grep -qx dxb_foundation_bench; then
  echo "-- the network made in part C was left: removed here by its literal name"
  docker network rm dxb_foundation_bench
fi
standing
