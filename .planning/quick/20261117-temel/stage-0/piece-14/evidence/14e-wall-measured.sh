#!/bin/bash
# Part 14e (piece 14 SPEC 6.6): the wall measured after its edit, with nothing held.
#  A. the fault: on a throwaway bench instance, a socket bound to each of the four port numbers (and to a neighbour of
#     each) on the bridge gateway dials the database container - the-four-ports.py, as on 2026-12-08 04:58.
#  B. the purpose: a throwaway listener published on the four ports and on two neighbours; a throwaway container on
#     another network dials the LAN address. The four must be refused, the neighbours must connect (the control:
#     without it "refused" would prove nothing), and loopback must still reach the four.
# The rule counters are not read: listing the wall needs root.
R="/home/dxb/DxB Global OS"; T="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence/timeout-cause"
L=dxb-wall-probe-listener; N=dxb-wall-probe-net
bench() { env -i PATH="$PATH" HOME="$HOME" node "$R/foundation/bench/src/cli.ts" "$@" 2>/dev/null | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
cleanup() { docker rm -f "$L" >/dev/null 2>&1; docker network rm "$N" >/dev/null 2>&1; echo "== down: $(bench down) / $(bench status)"; }
trap cleanup EXIT
echo "== $(date -Is) HEAD $(git -C "$R" rev-parse --short HEAD); holders standing: $(ps -eo args | grep -c '[p]ort-keeper.py$'); the wall file holds the line: $(grep -c 'ct direction reply' /usr/local/share/dxb-company-wall.nft); nft_ct loaded: $(lsmod | grep -c '^nft_ct')"
echo "== A. before: $(bench status)"; echo "== up: $(bench up)"
read -r ip gw <<< "$(docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}} {{.Gateway}}{{end}}' supabase_db_DxB_Foundation)"
echo "db container ip and gateway: $ip $gw"
python3 "$T/the-four-ports.py" "$ip" "$gw"
echo "== B. the purpose"
lan="$(ip -4 route get 1.1.1.1 | sed -n 's/.* src \([0-9.]*\).*/\1/p')"; echo "LAN address: $lan"
docker run -d --rm --name "$L" -p 54321:8080 -p 54322:8080 -p 54421:8080 -p 54422:8080 -p 54323:8080 -p 54423:8080 alpine nc -lk -p 8080 -e echo here >/dev/null && echo "listener published: $(docker port "$L" | tr '\n' ' ')"
docker network create "$N" >/dev/null && echo "another network: $N $(docker network inspect -f '{{range .IPAM.Config}}{{.Subnet}}{{end}}' "$N")"
sleep 1
echo "-- from a container on $N, to $lan:"
docker run --rm --network "$N" alpine sh -c 'for p in 54321 54322 54421 54422 54323 54423; do if nc -z -w 3 '"$lan"' $p 2>/dev/null; then echo "$p CONNECTED"; else echo "$p refused"; fi; done'
echo "-- from this machine over loopback:"
for p in 54321 54322 54421 54422; do if python3 -c "import socket,sys; s=socket.create_connection(('127.0.0.1',$p),2); s.close()" 2>/dev/null; then echo "$p CONNECTED"; else echo "$p refused"; fi; done
echo "== $(date -Is) ended"
