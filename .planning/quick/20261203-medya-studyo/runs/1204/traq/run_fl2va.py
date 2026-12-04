#!/usr/bin/env python3
"""One MiniMax H3 FL2VA take (first frame + optional last frame -> video with its own sound) through the local ComfyUI.

The graph is the construction tool /home/dxb/tools/h3/workflow.py build(): fl2va fp8 denoiser, the fl2v 4-step 768p turbo
LoRA, SigmaShift 12/3, KSampler euler/simple, cfg 1 — the road the studio's ORVO and EYW films ran on.
Usage: run_fl2va.py --prompt FILE --prefix NAME --first IMG [--last IMG] [--seconds 10] [--w 704 --h 1248] [--steps 8]
"""
import argparse, json, shutil, sys, time, urllib.request, uuid
from pathlib import Path
sys.path.insert(0, "/home/dxb/tools/h3")
from workflow import build, align_frames  # noqa: E402

API = "http://127.0.0.1:8188"
COMFY_INPUT = Path("/home/dxb/tools/ComfyUI/input")


def call(path, body=None):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def stage(img):
    if not img:
        return None
    name = f"dxb-traq-{Path(img).name}"
    shutil.copy(img, COMFY_INPUT / name)
    return name


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--prompt", required=True)
    ap.add_argument("--prefix", required=True)
    ap.add_argument("--first", required=True)
    ap.add_argument("--last")
    ap.add_argument("--seconds", type=float, default=10)
    ap.add_argument("--w", type=int, default=704)
    ap.add_argument("--h", type=int, default=1248)
    ap.add_argument("--steps", type=int, default=8)
    ap.add_argument("--seed", type=int, default=20261204)
    a = ap.parse_args()
    length = align_frames(a.seconds)
    g = build(Path(a.prompt).read_text(), a.w, a.h, length, steps=a.steps, seed=a.seed, prefix=a.prefix,
              first_frame=stage(a.first), last_frame=stage(a.last))
    t0 = time.time()
    pid = call("/prompt", {"prompt": g, "client_id": str(uuid.uuid4())})["prompt_id"]
    print(f"queued {pid} frames={length} {a.w}x{a.h} steps={a.steps} seed={a.seed}", flush=True)
    while True:
        time.sleep(15)
        h = call(f"/history/{pid}")
        if pid in h:
            st = h[pid]["status"]
            print(f"status={st.get('status_str')} minutes={(time.time()-t0)/60:.1f}", flush=True)
            for m in st.get("messages", []):
                if m[0] in ("execution_error", "execution_interrupted"):
                    print(json.dumps(m[1])[:3000], flush=True)
            for node in h[pid]["outputs"].values():
                for k in ("images", "videos", "gifs"):
                    for f in node.get(k, []):
                        print("OUTPUT", json.dumps(f), flush=True)
            sys.exit(0 if st.get("status_str") == "success" else 1)


if __name__ == "__main__":
    main()
