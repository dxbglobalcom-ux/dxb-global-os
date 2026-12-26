set -eu
frames=74,155,183,203,222,238,270,296,319,350,375,398,420,453,480,519,535,549
python3 -B art.py > art.log 2>&1 || { tail -12 art.log; exit 1; }
bash run.sh "$frames" --replace > pre.log 2>&1 || { tail -14 pre.log; exit 1; }
python3 -B framecheck.py "$frames"
tail -5 pre.log
