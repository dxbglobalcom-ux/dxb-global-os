set -eu
date +%s.%N > rstart2
for a in 0:99 100:199 200:351 352:503 504:671 672:807;do
 bash batch final "$a"
 date +%s.%N >> timing2
done
