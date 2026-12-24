"""python voices.py NAME=CLIP.wav ... : encode reference clips for the VoxCPM2 engines, through any running one of them.

Every clip is the output of the engines themselves; no real person's recording is used.
"""
import base64
import json
import sys
import urllib.request
from pathlib import Path

from engines import BASE, BENCH

for pair in sys.argv[1:]:
    name, clip = pair.split("=", 1)
    body = json.dumps({"wav_base64": base64.b64encode(Path(clip).read_bytes()).decode(), "wav_format": "wav"}).encode()
    request = urllib.request.Request(BASE + "/encode_latents", body, {"Content-Type": "application/json"})
    encoded = json.load(urllib.request.urlopen(request, timeout=60))
    latents = base64.b64decode(encoded["prompt_latents_base64"])
    (BENCH / "voices").mkdir(exist_ok=True)
    (BENCH / "voices" / f"{name}.f32").write_bytes(latents)
    (BENCH / "voices" / f"{name}.wav").write_bytes(Path(clip).read_bytes())
    print(name, len(latents) // 4 // encoded["feat_dim"], "frames")
