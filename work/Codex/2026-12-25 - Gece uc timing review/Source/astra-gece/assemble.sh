set -eu
cd /home/dxb/Videos/dxb-motion/astra-gece
py=$HOME/.local/share/dxb/voice-bench-20261224/venv/voicebox/bin/python
"$py" -B edit.py A >cut-A.log 2>&1 & p=$!
"$py" -B edit.py B >cut-B.log 2>&1 & q=$!
wait "$p"
wait "$q"
bash verify.sh
