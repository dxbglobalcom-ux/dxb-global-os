"""One spoken request as a caller sees it: when the audio arrived, when it became audible, whether it kept up."""
import http.client
import json
import time
from dataclasses import dataclass, field
from typing import Callable
from urllib.parse import urlsplit

import numpy as np

SILENCE_DB = -45  # a 10 ms window below this is silence
WINDOW_S = 0.01
SAME_CHUNK_S = 0.002  # reads this close together are one chunk the socket handed over in pieces


@dataclass(frozen=True)
class Endpoint:
    """A streaming voice server. A WAV header at the start of the stream overrides rate and format."""
    url: str
    body: Callable[[str], dict]
    sample_rate: int
    sample_format: str = "<i2"


@dataclass
class Utterance:
    sample_rate: int
    sample_format: str
    arrivals: list = field(default_factory=list)  # (seconds after the request left, bytes)
    finished: bool = False
    dropped_at: float | None = None  # time.perf_counter() of the drop

    def _payload(self):
        """Raw samples, and per chunk its arrival and the sample index where it ends."""
        raw = b"".join(data for _, data in self.arrivals)
        header = 0
        if raw[:4] == b"RIFF":
            fmt = raw.index(b"fmt ")
            self.sample_rate = int.from_bytes(raw[fmt + 12:fmt + 16], "little")
            is_float = raw[fmt + 8:fmt + 10] == b"\x03\x00"
            self.sample_format = "<f4" if is_float else "<i2"
            header = raw.index(b"data") + 8
        width = np.dtype(self.sample_format).itemsize
        usable = (len(raw) - header) // width * width
        samples = np.frombuffer(raw[header:header + usable], self.sample_format)
        if self.sample_format == "<i2":
            samples = samples / 32768
        ends, total = [], -header
        for at, data in self.arrivals:
            total += len(data)
            ends.append((at, max(total, 0) // width))
        return samples.astype(np.float32), ends

    @property
    def samples(self):
        return self._payload()[0]

    @property
    def audio_s(self):
        return len(self.samples) / self.sample_rate

    def _first_loud_sample(self, samples, silence_db):
        size = int(self.sample_rate * WINDOW_S)
        windows = samples[: len(samples) // size * size].reshape(-1, size)
        loud = np.flatnonzero(np.sqrt((windows**2).mean(axis=1)) >= 10 ** (silence_db / 20))
        return int(loud[0]) * size if len(loud) else None

    def first_sound_ms(self, silence_db=SILENCE_DB):
        """Arrival of the first chunk that carries sound."""
        samples, ends = self._payload()
        loud = self._first_loud_sample(samples, silence_db)
        return None if loud is None else next(at for at, end in ends if end > loud) * 1000

    def heard_ms(self):
        """When a player that starts at the first sample reaches the first sound: arrival plus leading silence."""
        samples, ends = self._payload()
        loud = self._first_loud_sample(samples, SILENCE_DB)
        start = next(at for at, end in ends if end > 0)
        return None if loud is None else max(start + loud / self.sample_rate, self.first_sound_ms() / 1000) * 1000

    def slack_ms(self):
        """Smallest lead of the audio over a player that started at the first sample; below 0 the player starved."""
        _, ends = self._payload()
        ends = [(at, end) for at, end in ends if end > 0]
        start = ends[0][0]
        lead = [start + played / self.sample_rate - at for (_, played), (at, _) in zip(ends, ends[1:])]
        return min(lead) * 1000 if lead else None

    def speed(self):
        """Seconds of audio per second of waiting, request to last byte."""
        return self.audio_s / self.arrivals[-1][0]


def speak(endpoint, text, drop_after_s=None):
    """Ask for `text`; with drop_after_s, hang up that many seconds after the request left."""
    url = urlsplit(endpoint.url)
    payload = json.dumps(endpoint.body(text)).encode()
    conn = http.client.HTTPConnection(url.hostname, url.port, timeout=120)
    conn.connect()
    sock = conn.sock
    said = Utterance(endpoint.sample_rate, endpoint.sample_format)
    path = url.path + (f"?{url.query}" if url.query else "")
    sent = time.perf_counter()
    conn.request("POST", path, payload, {"Content-Type": "application/json"})

    def wait_no_longer_than_the_drop():
        if drop_after_s is not None:
            sock.settimeout(max(sent + drop_after_s - time.perf_counter(), 1e-4))

    try:
        wait_no_longer_than_the_drop()
        response = conn.getresponse()
        if response.status != 200:
            raise RuntimeError(f"{response.status} {response.read(500)!r}")
        while True:
            wait_no_longer_than_the_drop()
            data = response.read1(1 << 20)
            if not data:
                said.finished = True
                break
            at = time.perf_counter() - sent
            if said.arrivals and at - said.arrivals[-1][0] < SAME_CHUNK_S:
                data = said.arrivals.pop()[1] + data
            said.arrivals.append((at, data))
            if drop_after_s is not None and time.perf_counter() - sent >= drop_after_s:
                break
    except TimeoutError:
        if drop_after_s is None:
            raise
    if not said.finished:
        said.dropped_at = time.perf_counter()
        sock.close()
        if "response" in locals():
            response.close()
    conn.close()
    return said
