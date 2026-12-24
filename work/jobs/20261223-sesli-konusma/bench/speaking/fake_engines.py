"""Fake streaming voices whose truth is known, for proving the harness.

POST /timed    first loud chunk leaves exactly DELAY_MS after the request arrived, behind LEAD_MS of near-silence
POST /stops    produces audio at a real CPU cost and stops when the caller goes away
POST /runaway  the same engine, but it goes on producing to the end whether or not anybody listens
"""
import json
import queue
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import numpy as np

SAMPLE_RATE = 48000
DELAY_MS = 250
LEAD_MS = 80
ENGINE_CHUNKS = 160  # 160 chunks at about 20 ms of work each: about 3 s of production
CHUNK_AUDIO_S = 0.04


def pcm(seconds, level_db):
    t = np.arange(int(seconds * SAMPLE_RATE)) / SAMPLE_RATE
    wave = np.sin(2 * np.pi * 220 * t) * np.sqrt(2) * 10 ** (level_db / 20)
    return (wave * 32767).astype("<i2").tobytes()


def work(seconds):
    end = time.perf_counter() + seconds
    while time.perf_counter() < end:
        np.fft.rfft(np.ones(4096))


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_POST(self):
        arrived = time.perf_counter()
        self.rfile.read(int(self.headers["Content-Length"]))
        self.connection.setsockopt(6, 1, 1)  # TCP_NODELAY
        self.send_response(200)
        self.send_header("Transfer-Encoding", "chunked")
        self.end_headers()
        if self.path == "/timed":
            self.timed(arrived)
        else:
            self.engine(stops_when_dropped=self.path == "/stops")

    def timed(self, arrived):
        time.sleep(max(0, (DELAY_MS - LEAD_MS) / 1000 - (time.perf_counter() - arrived)))
        self.chunk(pcm(LEAD_MS / 1000, -65))
        time.sleep(max(0, DELAY_MS / 1000 - (time.perf_counter() - arrived)))
        self.chunk(pcm(0.5, -20))
        self.chunk(b"")

    def engine(self, stops_when_dropped):
        made, dropped = queue.Queue(), threading.Event()

        def produce():
            for _ in range(ENGINE_CHUNKS):
                if dropped.is_set() and stops_when_dropped:
                    break
                work(0.02)
                made.put(pcm(CHUNK_AUDIO_S, -20))
            made.put(b"")

        threading.Thread(target=produce, daemon=True).start()
        try:
            while data := made.get():
                self.chunk(data)
            self.chunk(b"")
        except OSError:
            dropped.set()
            self.close_connection = True

    def chunk(self, data):
        self.wfile.write(b"%x\r\n%s\r\n" % (len(data), data))

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), Handler).serve_forever()
