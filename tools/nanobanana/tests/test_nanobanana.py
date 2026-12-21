"""Run: python3 -m unittest discover -s tools/nanobanana/tests

A fake `agy` stands on PATH. Its error texts are agy 1.5.0's own: the sign-in answer was seen live
(2026-12-21), the quota sentence is read from the installed binary.
"""

import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

TOOL = Path(__file__).resolve().parent.parent / "nanobanana.py"

# The smallest file with a JPEG's own size header: 540 wide, 960 high.
JPEG = bytes.fromhex("ffd8" "ffe000044a46" "ffc0000b0803c0021c01011100" "ffda0002" "0102" "ffd9")

FAKE_AGY = r'''#!%s
import json, os, subprocess, sys, time
from pathlib import Path
mode = os.environ["FAKE_MODE"]
Path(os.environ["FAKE_SEEN"]).write_text(json.dumps(
    {"args": sys.argv[1:], "cwd": os.getcwd(), "files": {p.name: p.read_text() for p in Path(".").iterdir()}}))
talk = Path.home() / ".gemini/antigravity-cli/brain/talk-1"
messages = talk / ".system_generated/messages"
messages.mkdir(parents=True)
(messages / "read.json").write_text('{"m1": true}')
def message(text):
    (messages / "m1.json").write_text(json.dumps({"id": "m1", "content": text}))
answer = {"conversation_id": "talk-1", "status": "SUCCESS", "response": "I've started generating the picture."}
if mode == "success":
    message("Image path: x\nModel: Nano Banana (exact version not exposed)\nNote: none")
    late = ("import sys,time; b=bytes.fromhex(sys.argv[2]); f=open(sys.argv[1],'wb'); time.sleep(.5);"
            "f.write(b[:14]); f.flush(); time.sleep(.8); f.write(b[14:]); f.close()")
    subprocess.Popen([sys.executable, "-c", late, str(talk / "kettle_1797875017339.jpg"), os.environ["FAKE_JPEG"]],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
elif mode == "limit":
    message("Your image generation quota has been exceeded. Please try again later.")
elif mode == "refused":
    message("REFUSED: the image tool blocked this request.")
elif mode == "signed-out":
    print("Authentication required. Please visit the URL to log in:")
    answer = {"conversation_id": "", "status": "ERROR", "response": "", "error": "authentication failed or timed out"}
elif mode == "broken":
    answer = {"conversation_id": "talk-1", "status": "ERROR", "response": "", "error": "No capacity available"}
elif mode == "hangs":
    time.sleep(60)
print(json.dumps(answer))
''' % sys.executable


class NanobananaTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.home = Path(folder.name)
        self.out = self.home / "pictures" / "kettle.jpg"
        self.seen = self.home / "seen.json"
        (self.home / "bin").mkdir()
        (self.home / "bin/agy").write_text(FAKE_AGY)
        (self.home / "bin/agy").chmod(0o755)

    def run_tool(self, mode, *extra, path=None):
        env = {"HOME": str(self.home), "PATH": path or str(self.home / "bin"), "FAKE_MODE": mode,
               "FAKE_SEEN": str(self.seen), "FAKE_JPEG": JPEG.hex()}
        return subprocess.run([sys.executable, str(TOOL), "a black kettle", "--out", str(self.out), *extra],
                              env=env, capture_output=True, text=True, timeout=40)

    def assert_stopped(self, run, code, word):
        self.assertEqual(run.returncode, code, run.stderr)
        self.assertIn(word, run.stderr)
        self.assertEqual(run.stdout, "")
        self.assertFalse(self.out.exists())

    def test_picture_that_arrives_after_the_answer_is_copied_whole(self):
        run = self.run_tool("success", "--wait", "15")
        self.assertEqual(run.returncode, 0, run.stderr)
        line = json.loads(run.stdout)
        self.assertEqual(self.out.read_bytes(), JPEG)
        self.assertEqual((line["file"], line["width"], line["height"]), (str(self.out), 540, 960))
        self.assertEqual(line["model"], "Nano Banana (exact version not exposed)")
        self.assertGreater(line["seconds"], 1)

    def test_reference_and_ratio_reach_agy_in_a_folder_of_its_own(self):
        reference = self.home / "my product.jpg"
        reference.write_text("the product")
        run = self.run_tool("success", "--ref", str(reference), "--ratio", "4:5", "--wait", "15")
        self.assertEqual(run.returncode, 0, run.stderr)
        seen = json.loads(self.seen.read_text())
        self.assertEqual(seen["files"], {"reference-1.jpg": "the product"})
        prompt = seen["args"][seen["args"].index("-p") + 1]
        for part in ("a black kettle", "reference-1.jpg", "4:5"):
            self.assertIn(part, prompt)
        self.assertFalse(Path(seen["cwd"]).exists())

    def test_limit(self):
        self.assert_stopped(self.run_tool("limit"), 4, "quota has been exceeded")

    def test_refusal(self):
        self.assert_stopped(self.run_tool("refused"), 5, "blocked this request")

    def test_no_picture_in_time(self):
        self.assert_stopped(self.run_tool("silent", "--wait", "2"), 6, "no picture")

    def test_agy_that_never_answers(self):
        self.assert_stopped(self.run_tool("hangs", "--wait", "1"), 6, "no picture")

    def test_not_signed_in(self):
        self.assert_stopped(self.run_tool("signed-out"), 3, "agy login")

    def test_agy_missing(self):
        self.assert_stopped(self.run_tool("success", path="/nonexistent"), 3, "not installed")

    def test_other_agy_error_is_passed_on(self):
        self.assert_stopped(self.run_tool("broken"), 1, "No capacity available")

    def test_out_must_be_a_jpeg_name(self):
        self.out = self.out.with_suffix(".png")
        self.assert_stopped(self.run_tool("success"), 2, ".jpg")


if __name__ == "__main__":
    unittest.main()
