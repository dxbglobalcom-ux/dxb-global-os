"""Transcribe one local recording for confirmation. Never classify or price it."""

import sys
if __name__ == "__main__" and not sys.flags.isolated:
    import os
    os.execv(sys.executable, [sys.executable, "-I", "-B", *sys.argv])

import io
import json
import os
from pathlib import Path
import stat


MODEL = (Path.home() / ".cache/huggingface/hub/models--Systran--faster-whisper-small"
         / "snapshots/536b0662742c02347bc0e980a01041f333bce120")
MAX_BYTES = 8 * 1024 * 1024
RATE = 16000
SECONDS = 90


def recording(path):
    if "://" in path or path.startswith("//"):
        raise ValueError
    flags = os.O_RDONLY | os.O_NONBLOCK | os.O_NOFOLLOW
    with os.fdopen(os.open(path, flags), "rb") as source:
        info = os.fstat(source.fileno())
        if not stat.S_ISREG(info.st_mode) or not 0 < info.st_size <= MAX_BYTES:
            raise ValueError
        data = source.read(MAX_BYTES + 1)
        if len(data) != info.st_size:
            raise ValueError
    if data[:4] == b"RIFF" and data[8:12] == b"WAVE":
        return "wav", data
    if data[:4] == b"OggS":
        return "ogg", data
    raise ValueError


def samples(fmt, data):
    import av
    import numpy as np

    # Give the decoder bytes and a fixed demuxer. No path, URL or playlist.
    output = np.empty(SECONDS * RATE, dtype=np.float32)
    count = 0
    with av.open(io.BytesIO(data), format=fmt, options={"protocol_whitelist": "none"}) as audio:
        if len(audio.streams) != 1 or len(audio.streams.audio) != 1:
            raise ValueError
        codec = audio.streams.audio[0].codec_context
        if codec.name not in ("pcm_s16le", "opus", "vorbis") or codec.channels not in (1, 2):
            raise ValueError
        codec.thread_count = 1
        resampler = av.AudioResampler(format="flt", layout="mono", rate=RATE)
        for frame in audio.decode(audio=0):
            if not 8000 <= frame.sample_rate <= 96000 or len(frame.layout.channels) > 2:
                raise ValueError
            for block in resampler.resample(frame):
                end = count + block.samples
                if end > len(output):
                    raise ValueError
                output[count:end] = block.to_ndarray().ravel()
                count = end
        for block in resampler.resample(None):
            end = count + block.samples
            if end > len(output):
                raise ValueError
            output[count:end] = block.to_ndarray().ravel()
            count = end
    sample = output[:count]
    if not count or not np.isfinite(sample).all() or not sample.any():
        raise ValueError
    return sample


def transcribe(sample):
    os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1", OMP_NUM_THREADS="2")
    from faster_whisper import WhisperModel

    if not MODEL.is_dir():
        raise ValueError
    model = WhisperModel(str(MODEL), device="cpu", compute_type="int8",
                         cpu_threads=2, local_files_only=True)
    segments, info = model.transcribe(sample, beam_size=3, temperature=0,
                                      condition_on_previous_text=False, vad_filter=True)
    parts = list(segments)
    if not info.language_probability >= 0.65 or any(s.no_speech_prob > 0.6 for s in parts):
        raise ValueError
    transcript = "".join(s.text for s in parts).strip()
    if not transcript:
        raise ValueError
    return dict(status="confirm", language=info.language, transcript=transcript,
                language_confidence=round(info.language_probability, 4))


if __name__ == "__main__":
    reason = "invalid_audio"
    try:
        if len(sys.argv) != 2:
            raise ValueError
        sample = samples(*recording(sys.argv[1]))
        reason = "review_audio"
        reply = transcribe(sample)
    except Exception:
        # Decoder errors may contain private paths or parts of the attachment.
        print(json.dumps({"status": "hold", "reason": reason}))
        raise SystemExit(2)
    print(json.dumps(reply, ensure_ascii=False))
