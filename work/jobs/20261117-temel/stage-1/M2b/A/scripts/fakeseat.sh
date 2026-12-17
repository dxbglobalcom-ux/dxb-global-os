#!/bin/bash
# stand-in seat: a tree shaped like a shell that tries to outlive its runner. $1 = run tag (digits), $2 = pid file
R=$1; P=$2
sleep 4101.$R & echo "plain $!" >> $P
setsid sleep 4102.$R & echo "setsid $!" >> $P
( setsid sh -c "sleep 4103.$R & echo \"doublefork \$!\" >> $P" & )
nohup sleep 4104.$R >/dev/null 2>&1 & echo "nohup $!" >> $P
setsid sh -c "trap '' TERM HUP INT; echo \"ignoreterm \$\$\" >> $P; sleep 4105.$R; sleep 4105.$R" &
echo "seatmain $$" >> $P
wait
