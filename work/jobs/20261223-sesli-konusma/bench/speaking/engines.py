"""The engines under test: how each is served, and how its caller asks."""
import base64
import json
import re
from dataclasses import dataclass, replace
from pathlib import Path

from stream_client import Endpoint

BENCH = Path.home() / ".local/share/dxb/voice-bench-20261224"
PORT = 8791
BASE = f"http://127.0.0.1:{PORT}"
RUNAWAY_STEPS = 300  # 48 s of audio: far above any sentence here, so a voice that babbles is seen to babble


@dataclass(frozen=True)
class Engine:
    serve: list
    ready_path: str
    path: str
    ask: dict
    text_field: str
    sample_rate: int
    settings: dict
    once_ready: tuple | None = None  # (path, body) posted when the server is up
    respell: bool = False  # write the English words of respellings.json the Turkish way before asking

    def endpoint(self):
        reading = respelled if self.respell else str
        return Endpoint(BASE + self.path, lambda text: {**self.ask, self.text_field: reading(text)}, self.sample_rate)


def respelled(text):
    for word, turkish in json.loads((Path(__file__).parent / "respellings.json").read_text()).items():
        text = re.sub(rf"\b{word}\b", turkish, text, flags=re.IGNORECASE)
    return text


def voxcpm(weights, reference, steps=10, prefix_cache=False, adapter=None):
    """VoxCPM2 weights behind nanovllm-voxcpm's own HTTP server; `reference` names the voice's encoded clip."""
    env = {
        "NANOVLLM_MODEL_PATH": BENCH / "weights" / weights,
        "NANOVLLM_SERVERPOOL_INFERENCE_TIMESTEPS": steps,
        "NANOVLLM_SERVERPOOL_MAX_NUM_SEQS": 2,
        "NANOVLLM_SERVERPOOL_MAX_MODEL_LEN": 1024,
        "NANOVLLM_SERVERPOOL_MAX_NUM_BATCHED_TOKENS": 1024,
        "NANOVLLM_SERVERPOOL_NUM_KVCACHE_BLOCKS": 8,
        "NANOVLLM_PREFIX_CACHE": int(prefix_cache),
        "PYTORCH_CUDA_ALLOC_CONF": "expandable_segments:True",
    }
    ask = {"cfg_value": 2.0, "response_format": "pcm", "max_generate_length": RUNAWAY_STEPS}
    register = None
    if adapter:
        register = ("/loras", {"name": adapter, "path": str(BENCH / "weights/trendyol/lora_adapter")})
        env |= {"NANOVLLM_LORA_ENABLED": "true", "NANOVLLM_LORA_MAX_LORA_RANK": 64}
        ask["lora_name"] = adapter
    if reference:
        latents = (BENCH / "voices" / f"{reference}.f32").read_bytes()
        ask["ref_audio_latents_base64"] = base64.b64encode(latents).decode()
    source = BENCH / "src/nanovllm-voxcpm/deployment"
    serve = ["env", *(f"{k}={v}" for k, v in env.items()), BENCH / "venv/nano/bin/python", "-m", "uvicorn",
             "app.main:app", "--app-dir", source, "--port", PORT, "--no-access-log"]
    settings = {"weights": weights, "reference_voice": reference, "cfg_value": 2.0,
                **{k.removeprefix("NANOVLLM_").removeprefix("SERVERPOOL_").lower(): v
                   for k, v in env.items() if k != "NANOVLLM_MODEL_PATH"}}
    return Engine(serve, "/ready", "/generate", ask, "target_text", 48000, settings, register)


def ema():
    """EMA Lightning on the processor, behind its own OpenAI-shaped server."""
    env = {"EMA_DEVICE": "cpu", "EMA_PORT": PORT}
    ask = {"response_format": "pcm", "sample_rate": 48000}
    serve = ["env", *(f"{k}={v}" for k, v in env.items()), BENCH / "venv/ema/bin/ema-server"]
    return Engine(serve, "/ready", "/v1/audio/speech", ask, "input", 48000, {"device": "cpu"})


def yazgi(voice):
    """yazgı-tts-1 on the processor, behind its own server."""
    serve = [BENCH / "venv/yazgi/bin/python", "-m", "yazgi_tts.serve", "--port", PORT, "--model", BENCH / "weights/yazgi"]
    return Engine(serve, "/voices", "/tts/stream", {"voice": voice}, "text", 24000, {"device": "cpu", "voice": voice})


def studio_voice(studio):
    """The id studio-voice.sh was given; empty until that has run."""
    file = BENCH / "voices" / f"{studio}.id"
    return file.read_text() if file.exists() else ""


def voicebox(engine):
    """Voicebox as its own app calls it."""
    serve = ["env", f"PYTHONPATH={BENCH / 'src/voicebox'}", "HF_HUB_DISABLE_TELEMETRY=1",
             BENCH / "venv/voicebox/bin/python", "-m", "backend.main", "--port", PORT,
             "--data-dir", BENCH / "data/voicebox"]
    ask = {"profile_id": studio_voice("voicebox"), "language": "tr", "engine": engine}
    return Engine(serve, "/health", "/generate/stream", ask, "text", 24000, {"engine": engine})


def voicestudio():
    """Voice Studio's OpenAI-shaped speech route, with its VoxCPM2 engine reading the Trendyol weights."""
    env = {
        "OMNIVOICE_PORT": PORT,
        "OMNIVOICE_DATA_DIR": BENCH / "data/voicestudio",
        "OMNIVOICE_VOXCPM_MODEL": BENCH / "weights/trendyol",
        "OMNIVOICE_PRELOAD": 0,
        "OMNIVOICE_PRELOAD_CAPTURE_ASR": 0,
        "OMNIVOICE_ANALYTICS": 0,
    }
    serve = ["env", *(f"{k}={v}" for k, v in env.items()), BENCH / "venv/voicestudio/bin/python",
             BENCH / "src/VoiceStudio/backend/main.py"]
    ask = {"model": "voxcpm2", "voice": studio_voice("voicestudio"), "language": "tr",
           "response_format": "pcm", "stream_format": "audio"}
    return Engine(serve, "/health", "/v1/audio/speech", ask, "input", 24000, {"engine": "voxcpm2, Trendyol weights"})


# The prefix cache only ever matches whole blocks of 256 steps; the short clips stay below that and never touch it.
# The -long voices (30 s of reference) are there to put the cache to work.
ENGINES = {
    "trendyol": voxcpm("trendyol", "trendyol"),
    "trendyol-16": voxcpm("trendyol", "trendyol", steps=16),
    "trendyol-long": voxcpm("trendyol", "trendyol-long"),
    "trendyol-long-cache": voxcpm("trendyol", "trendyol-long", prefix_cache=True),
    "trendyol-woman": voxcpm("trendyol", "woman"),
    "kizagan": voxcpm("kizagan", "kizagan"),
    "kizagan-woman": voxcpm("kizagan", "woman"),
    "kizagan-16": voxcpm("kizagan", "kizagan", steps=16),
    "kizagan-long-cache": voxcpm("kizagan", "kizagan-long", prefix_cache=True),
    "adapter": voxcpm("voxcpm2", "trendyol", adapter="turkish"),
    "base-woman": voxcpm("voxcpm2", "woman"),
    "ema": ema(),
    "yazgi": yazgi("male-01"),
    "yazgi-woman": yazgi("female-01"),
    "voicebox-chatterbox": voicebox("chatterbox"),
    "voicebox-omnivoice": voicebox("omnivoice"),
    "voicestudio": voicestudio(),
}
ENGINES |= {f"{name}-respelled": replace(ENGINES[name], respell=True) for name in ("trendyol", "kizagan", "ema", "yazgi")}
