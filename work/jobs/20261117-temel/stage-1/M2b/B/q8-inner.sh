echo "label: $(cat /proc/self/attr/current)"
ok=0; last=
for ((i=0;i<100;i++)); do sleep 3 2>/dev/null & p=$!; [ "$p" != "$last" ] && ok=$((ok+1)); last=$p; done 2>/tmp/err
peak=(/proc/[0-9]*); wait
echo "asked 100, started $ok; processes seen at the peak: ${#peak[@]}; fork error lines: $(grep -c fork /tmp/err)"
