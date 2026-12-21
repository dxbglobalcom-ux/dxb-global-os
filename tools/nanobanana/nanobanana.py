#!/usr/bin/env python3
"""One picture from Google's Nano Banana through the signed-in `agy` command, free of charge.

    nanobanana.py "<prompt>" --out FILE.jpg [--ref IMAGE ...] [--ratio 9:16] [--wait 180]

Prints one JSON line: file, width, height, model (as the tool states it), seconds.
Exits: 1 agy failed, 2 wrong use, 3 agy missing or not signed in, 4 limit reached, 5 refused, 6 no picture in time.
The paid model gemini-nano-banana-3 (about 0.034 $ a 1K picture) waits for the CEO's yes and is not in here.
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

LIMIT = re.compile(r"^\W*LIMIT:|quota (has been )?(exceeded|reached)|exhausted your quota|RESOURCE_EXHAUSTED", re.M)
REFUSED = re.compile(r"^\W*REFUSED:", re.M)
BRIEF = """Use your image generation tool once to make exactly ONE picture, aspect ratio {ratio}. {references}
The picture: {prompt}
Do not convert, copy or edit the file afterwards. Then answer with one line, "Model: " and the image model's name as
the tool states it. If the tool refuses the request, answer "REFUSED: " and its reason instead; if it reports a quota
or limit, answer "LIMIT: " and its words. Never try a second time. Do nothing else."""


def leave(code, reason):
    print(f"nanobanana: {reason}", file=sys.stderr)
    sys.exit(code)


def ask_agy(agy, brief, folder, wait):
    """agy's closing JSON answer, or {} when it was stopped before giving one."""
    # Signed out, agy tries to open a sign-in page: without a display nothing can come up on the screen.
    env = {k: v for k, v in os.environ.items() if k not in ("DISPLAY", "WAYLAND_DISPLAY")} | {"BROWSER": "/bin/false"}
    command = [agy, "--sandbox", "--mode", "accept-edits", "--output-format", "json",
               "--print-timeout", f"{wait}s", "-p", brief]
    with tempfile.TemporaryFile("w+") as output:
        try:
            subprocess.run(command, cwd=folder, env=env, stdin=subprocess.DEVNULL, stdout=output,
                           stderr=subprocess.STDOUT, timeout=wait + 5)
        except subprocess.TimeoutExpired:
            return {}
        output.seek(0)
        lines = output.read().splitlines()
    answers = [line for line in lines if line.startswith('{"conversation_id"')]
    return json.loads(answers[-1]) if answers else {"status": "ERROR", "error": "\n".join(lines[-5:])}


def jpeg_size(data):
    """(width, height) from the JPEG's own header, or None while the file is still being written."""
    if not data.endswith(b"\xff\xd9"):
        return None
    at = 2
    while data[at + 1] not in (0xC0, 0xC1, 0xC2):
        at += 2 + int.from_bytes(data[at + 2:at + 4])
    return int.from_bytes(data[at + 7:at + 9]), int.from_bytes(data[at + 5:at + 7])


def message_text(file):
    try:
        return json.loads(file.read_text()).get("content", "")
    except ValueError:  # still being written; the next look reads it whole
        return ""


def watch(answer, deadline):
    """Follow the conversation's folder to (picture bytes, size, what was said), or leave with the reason."""
    talk = Path.home() / ".gemini/antigravity-cli/brain" / (answer.get("conversation_id") or "none")
    while True:
        messages = map(message_text, talk.glob(".system_generated/messages/*.json"))
        said = "\n".join([*messages, answer.get("response", ""), answer.get("error", "")]).strip()
        for picture in talk.glob("*.jpg"):
            data = picture.read_bytes()
            if size := jpeg_size(data):
                return data, size, said
        if "authentication" in answer.get("error", ""):
            leave(3, f"agy is not signed in; run `agy login` once. agy said: {said}")
        if LIMIT.search(said):
            leave(4, f"limit reached: {said}")
        if REFUSED.search(said):
            leave(5, f"refused: {said}")
        if time.monotonic() > deadline:
            leave(6, f"no picture in time. agy said: {said or 'nothing'}")
        if answer.get("status") == "ERROR":
            leave(1, f"agy failed: {said}")
        time.sleep(0.3)


def main():
    parser = argparse.ArgumentParser(description="One free Nano Banana picture through the signed-in agy command.")
    parser.add_argument("prompt")
    parser.add_argument("--out", type=Path, required=True, help="a .jpg name: agy delivers JPEG")
    parser.add_argument("--ref", type=Path, nargs="+", default=[], help="pictures whose subject must stay the same")
    parser.add_argument("--ratio", default="9:16")
    parser.add_argument("--wait", type=int, default=180, help="seconds")
    args = parser.parse_args()
    if args.out.suffix.lower() not in (".jpg", ".jpeg"):
        parser.error("--out must end in .jpg: agy delivers JPEG")
    if missing := [str(ref) for ref in args.ref if not ref.is_file()]:
        parser.error(f"--ref not found: {', '.join(missing)}")
    agy = shutil.which("agy") or leave(3, "agy is not installed (not on PATH)")

    start = time.monotonic()
    with tempfile.TemporaryDirectory(prefix="nanobanana-") as folder:
        copies = [str(shutil.copy(ref, Path(folder, f"reference-{n}{ref.suffix}"))) for n, ref in enumerate(args.ref, 1)]
        references = copies and (f"Give the tool these reference pictures: {', '.join(copies)}. "
                                 "What they show must stay exactly the same object: shape, parts, colour, material.")
        brief = BRIEF.format(ratio=args.ratio, references=references or "", prompt=args.prompt)
        data, (width, height), said = watch(ask_agy(agy, brief, folder, args.wait), start + args.wait)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_bytes(data)
    model = re.search(r"Model:\W*(.+)", said)
    print(json.dumps({"file": str(args.out), "width": width, "height": height,
                      "model": model[1].strip() if model else "not stated",
                      "seconds": round(time.monotonic() - start, 1)}))


if __name__ == "__main__":
    main()
