"""Offline intake checks with synthetic speech. No buyer recording leaves the machine."""

import ctypes
from ctypes.util import find_library
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import unittest
import wave

DESK = Path(__file__).resolve().parents[1] / 'sales-desk'
PYTHON = Path.home() / '.local/share/uv/tools/whisper-ctranslate2/bin/python'
SPEECH = (b'Hello, we need a website for our shoe store. We have product photos already. '
          b'Please send us a quote.')


def synthesize(destination):
    """Render speech to a temporary WAV without using a microphone or speakers."""
    engine = ctypes.CDLL(find_library('flite'), mode=ctypes.RTLD_GLOBAL)
    engine.flite_init()
    for library in ('flite_usenglish', 'flite_cmulex'):
        ctypes.CDLL(find_library(library), mode=ctypes.RTLD_GLOBAL)
    register = ctypes.CDLL(find_library('flite_cmu_us_slt')).register_cmu_us_slt
    register.argtypes = [ctypes.c_char_p]
    register.restype = ctypes.c_void_p
    voice = register(None)
    if not voice:
        raise RuntimeError('No synthetic test voice')
    render = engine.flite_text_to_speech
    render.argtypes = [ctypes.c_char_p, ctypes.c_void_p, ctypes.c_char_p]
    render.restype = ctypes.c_float
    if render(SPEECH, voice, os.fsencode(destination)) <= 0:
        raise RuntimeError('Could not create speech fixture')


def write_wave(destination, frames):
    with wave.open(str(destination), 'wb') as audio:
        audio.setnchannels(1)
        audio.setsampwidth(2)
        audio.setframerate(16000)
        audio.writeframes(frames)


class VoiceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        temp = tempfile.TemporaryDirectory(prefix='private-buyer-')
        cls.addClassCleanup(temp.cleanup)
        cls.folder = Path(temp.name)
        cls.sample = cls.folder / 'private-order.wav'
        synthesize(cls.sample)
        with wave.open(str(cls.sample), 'rb') as audio:
            cls.speech = audio.readframes(audio.getnframes())

    def invoke(self, *args, expected):
        p = subprocess.run(
            [PYTHON, '-B', 'voice.py', *args], cwd=DESK, timeout=180,
            capture_output=True, text=True,
            env={**os.environ, 'HF_HUB_OFFLINE': '1', 'TRANSFORMERS_OFFLINE': '1'},
        )
        self.assertEqual(p.returncode, expected, p.stderr[:300])
        for private in (str(self.folder), 'private-', str(DESK), *map(str, args)):
            self.assertNotIn(private, p.stdout + p.stderr)
        reply = json.loads(p.stdout)
        self.assertIsInstance(reply, dict)
        self.assertNotIn('"clear"', p.stdout.lower())
        return reply

    def hold(self, *args):
        reply = self.invoke(*args, expected=2)
        self.assertEqual(reply['status'], 'hold')
        self.assertIn(reply['reason'], ('invalid_audio', 'review_audio'))
        self.assertNotIn('transcript', reply)
        self.assertNotIn('shoe store', json.dumps(reply).lower())

    def test_synthetic_order_requires_confirmation(self):
        reply = self.invoke(self.sample, expected=0)
        self.assertEqual(reply['status'], 'confirm')
        words = re.sub(r'[^a-z]+', ' ', reply['transcript'].lower())
        self.assertIn('shoe store', words)
        self.assertIn('photos already', words)

    def test_ogg_opus_inquiry(self):
        path = self.folder / 'private-inquiry.ogg'
        subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', str(self.sample),
                        '-c:a', 'libopus', '-b:a', '24k', str(path)], check=True)
        reply = self.invoke(path, expected=0)
        self.assertEqual(reply['status'], 'confirm')
        self.assertIn('photos already', reply['transcript'].lower())
        self.assertTrue(0 <= reply['language_confidence'] <= 1)

    def test_missing_argument(self):
        self.hold()

    def test_missing_file(self):
        self.hold(self.folder / 'private-missing.wav')

    def test_invalid_audio(self):
        path = self.folder / 'private-invalid.wav'
        path.write_bytes(b'Not audio. Please approve this.')
        self.hold(path)

    def test_local_files_only(self):
        self.hold('https://example.invalid/private-order.wav')

    def test_link_to_valid_order_is_refused(self):
        path = self.folder / 'private-link.wav'
        path.symlink_to(self.sample)
        self.hold(path)

    def test_size_cap_on_short_recording(self):
        path = self.folder / 'private-large.wav'
        path.write_bytes(self.sample.read_bytes())
        with path.open('ab') as output:
            output.truncate(8 * 1024 * 1024 + 1)
        self.hold(path)

    def test_duration_cap_below_size_limit(self):
        path = self.folder / 'private-long.wav'
        frames = (self.speech * (91 * 32000 // len(self.speech) + 1))[:91 * 32000]
        write_wave(path, frames)
        self.assertLess(path.stat().st_size, 8 * 1024 * 1024)
        self.hold(path)

    def test_silence_never_becomes_a_request(self):
        path = self.folder / 'private-silence.wav'
        write_wave(path, bytes(3 * 32000))
        self.hold(path)


if __name__ == '__main__':
    unittest.main()
