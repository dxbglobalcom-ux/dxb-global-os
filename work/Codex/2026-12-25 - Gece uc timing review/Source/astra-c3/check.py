#!/usr/bin/env python3
"""Check C3 playback and visual changes against the C2 English master. Frames are zero-based."""
import argparse
from contextlib import contextmanager
import hashlib
import json
from pathlib import Path
import subprocess
import sys

import numpy as np


SOURCE = Path(__file__).resolve().parent.parent / "astra-c2-en/C2-EN-Breeze.mp4"
FLOORS = ((198, 359), (368, 455), (462, 567))
PRESERVED = ((0, 72), (568, 839))
FRAME_BYTES = 320 * 180 * 3
FFMPEG = ["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-max_error_rate", "0"]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_format(path):
    info = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", path
    ]))
    fmt = info["format"]
    require("mp4" in fmt["format_name"].split(",") and float(fmt["duration"]) == 35,
            "Expected a 35-second MP4")
    expected = {
        "video": dict(codec_name="h264", width=1280, height=720, nb_frames="840",
                      avg_frame_rate="24/1", r_frame_rate="24/1", color_space="bt709"),
        "audio": dict(codec_name="aac", channels=2, channel_layout="stereo", sample_rate="48000"),
    }
    streams = info["streams"]
    require(sorted(s["codec_type"] for s in streams) == ["audio", "video"],
            "Expected one video and one audio stream")
    for s in streams:
        kind = s["codec_type"]
        for key, value in expected[kind].items():
            require(s.get(key) == value, f"{kind} {key}: expected {value}, got {s.get(key)}")
        require(float(s["start_time"]) == 0 and float(s["duration"]) == 35,
                f"{kind} must span exactly 0–35 seconds")
    print("Format OK: 35 s, 1280x720 H.264, 24 fps, BT.709 matrix, stereo AAC 48 kHz")


def aac_packets(path):
    # Stream copy hashes compressed packet bytes, excluding MP4 metadata and packet side data.
    output = subprocess.check_output(FFMPEG + [
        "-i", path, "-map", "0:a:0", "-c:a", "copy", "-f", "framehash", "-hash", "sha256", "-"
    ], text=True)
    return [bytes.fromhex(line.split(",")[5].strip()) for line in output.splitlines()
            if line and not line.startswith("#")]


@contextmanager
def decode(path):
    # Drop any non-key, non-I or mistimed frame. The exact output count below then fails.
    filters = (r"select=key*eq(pict_type\,I)*lt(abs(t*24-n)\,0.0001),"
               "scale=320:180:flags=area,format=rgb24")
    cmd = FFMPEG + [
        "-hwaccel", "none", "-threads", "3", "-err_detect", "explode", "-i", path,
        "-filter_threads", "1", "-map", "0:v:0", "-vf", filters, "-fps_mode", "passthrough",
        "-threads:v", "1", "-f", "rawvideo", "pipe:1", "-map", "0:a:0", "-f", "null", "-"
    ]
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as proc:
        try:
            yield proc.stdout
            require(not proc.stdout.read(1), f"{path}: extra decoded video data")
            require(proc.wait() == 0, f"{path}: video or audio decode failed")
        finally:
            if proc.poll() is None:
                proc.kill()


def frame(stream, index):
    buf = stream.read(FRAME_BYTES)
    require(len(buf) == FRAME_BYTES, f"Only {index} complete, correctly timed key I-frames decoded")
    return np.frombuffer(buf, dtype=np.uint8).astype(np.int16)


def check_frames(path):
    errors = []
    differences = []
    skyline = []
    motion = []
    lit = []
    with decode(SOURCE) as original, decode(path) as candidate:
        previous = None
        for i in range(840):
            ref, cur = frame(original, i), frame(candidate, i)
            differences.append(np.abs(cur - ref).mean())
            # The three lit rooms are visible from outside. Verify the skyline
            # on both sides separately, including the final part of the approach.
            if i <= 144:
                diff = np.abs(cur-ref).reshape(180, 320, 3)
                skyline.append(max(diff[:, :80].mean(), diff[:, 240:].mean()))
            if 145 <= i <= 567:
                motion.append((np.abs(cur - previous).mean(), i))
                lit.append(((cur > 25).mean(), i))
            previous = cur
    print("CPU video and audio decode OK: 840 key I-frames on the 24 fps grid")
    print(f"0–144 worst skyline side RGB MAE: {max(skyline):.3f}/255")
    require(max(skyline) <= 1, "Skyline or approach changed")
    require(differences[144] >= 5, "Three new rooms must be visible before entry")
    for label, values, threshold in (("motion", motion, 0.05), ("nonblack fraction", lit, 0.01)):
        lowest, i = min(values)
        print(f"145–567 minimum {label}: {lowest:.4f} at {i}")
        if lowest < threshold:
            errors.append(f"{label} below {threshold} at frame {i}")
    for start, end in PRESERVED:
        worst = max(range(start, end + 1), key=differences.__getitem__)
        print(f"{start}–{end} peak RGB MAE: {differences[worst]:.3f}/255 at {worst}")
        if differences[worst] > 3:
            errors.append(f"Preserved sequence differs by over 3/255 at frame {worst}")
    for start, end in FLOORS:
        values = np.array(differences[start:end + 1])
        changed = (values >= 5).mean()
        print(f"{start}–{end} mean RGB MAE: {values.mean():.3f}/255, changed: {changed:.1%}")
        if changed < 0.8:
            errors.append(f"{start}–{end}: fewer than 80% of frames differ by at least 5/255")
    require(not errors, "\n".join(errors))


def check(path):
    check_format(path)
    packets = aac_packets(path)
    require(packets and packets == aac_packets(SOURCE), "Compressed AAC packets differ from C2")
    digest = hashlib.sha256(b"".join(packets)).hexdigest()
    print(f"AAC identical: {len(packets)} packets, SHA256 of packet digests {digest}")
    check_frames(path)
    print("PASS")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mp4", type=Path)
    try:
        check(parser.parse_args().mp4.resolve(strict=True))
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as exc:
        sys.stdout.flush()
        sys.exit(f"FAIL: {exc}")
