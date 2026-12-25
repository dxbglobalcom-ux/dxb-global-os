set -eu
name=$1; body=$2; tag=$3
python3 -B independent/assemble.py independent/treatment.json "$body" "$tag" "$name-dry.wav"
ffmpeg -v error -n -i "$name-dry.wav" -af 'highpass=f=66,equalizer=f=165:t=q:w=0.94:g=1.6,equalizer=f=910:t=q:w=1.6:g=-2.8,equalizer=f=3400:t=q:w=1.2:g=1.2,treble=g=1.4:f=7300,acompressor=threshold=0.15:ratio=1.6:attack=18:release=145:makeup=1.14,alimiter=limit=0.85:latency=1:level=0' -ar 48000 -c:a pcm_s24le "$name-open.wav"
PYTHONPATH=.. ../../round2/venv/harness/bin/python -B mixad.py "$name-open.wav" "$name-final.wav"
