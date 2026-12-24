"""The engines that run on this machine: how each is served, and how each candidate asks its engine for a line."""
import base64
import json
from collections.abc import Callable
from dataclasses import dataclass, field, replace

from paths import BENCH, SECOND

PORT = 8791
OMNI = SECOND / "venv/omni"
OMNI_CONFIGS = SECOND / "src/sglang-omni/examples/configs"
WEIGHTS = BENCH / "weights/round2"
NANO = BENCH / "src/nanovllm-voxcpm/deployment"
WRITTEN_LAUGH = {"*": "Haha.", "tr": "Hehe.", "ar": "هههه."}
MALE_STYLE = "(a relaxed man in his forties talking to a colleague, natural and warm)"


@dataclass(frozen=True)
class Line:
    """One thing the agent says, the way every engine is asked for it."""

    text: str  # its small sounds already in the engine's own marks
    language: str  # en, de, tr or ar
    language_name: str
    reference_wav: bytes
    reference_words: str
    seed: int
    said_before: tuple = ()  # (text, its audio file) of his earlier lines in this talk, for an engine that remembers


@dataclass(frozen=True)
class Server:
    command: list
    ready_path: str
    speak_path: str
    raw_rate: int | None = None  # the rate of headerless 16-bit audio; None: the engine answers with a WAV file
    memory: str = "13G"  # the most main memory it may take, the file pages it reads included


@dataclass(frozen=True)
class Candidate:
    server: str
    ask: Callable  # Line, and what `manner` holds -> request body
    laugh: dict  # by language, "*" for the others: how this engine is told to laugh
    engine: str
    version: str
    settings: str
    licence: str
    breath: str = ""  # its mark for a breath, if it has one
    voice: str = ""  # which of a language's human references: "", "-2", "-free", or "-NAME" of a man
    remembers: bool = False  # whether his earlier lines are sent along
    respelled: dict = field(default_factory=dict)  # a word as the script has it: as this engine must be given it
    commas: bool = True  # this family of engines makes a pause of nearly every one
    manner: dict = field(default_factory=dict)  # what its engine is asked for beside the line

    def spelled(self, text, language):
        """The line in this engine's own marks; empty if it was nothing but a mark the engine does not have."""
        for word, given in self.respelled.items():
            text = text.replace(word, given)
        text = text if self.commas else text.replace(",", "").replace("،", "")
        return text.replace("{laugh}", self.laugh.get(language, self.laugh["*"])).replace("{breath}", self.breath).strip()

    def written(self):
        """The same with every small sound as letters, no marks."""
        return replace(self, laugh=WRITTEN_LAUGH, breath="", settings=self.settings + "; small sounds written as letters")

    def in_voice(self, voice):
        return replace(self, voice=voice)

    def reference(self, language, references):
        """The name of the recording it clones: the language's own of this voice, else the one the man has for all languages."""
        own = language + self.voice
        return own if own in references else self.voice.removeprefix("-")


def nano(steps):
    environment = {
        "NANOVLLM_MODEL_PATH": BENCH / "weights/voxcpm2",
        "NANOVLLM_SERVERPOOL_INFERENCE_TIMESTEPS": steps,
        "NANOVLLM_SERVERPOOL_MAX_NUM_SEQS": 2,
        "NANOVLLM_SERVERPOOL_MAX_MODEL_LEN": 1024,
        "NANOVLLM_SERVERPOOL_MAX_NUM_BATCHED_TOKENS": 1024,
        "NANOVLLM_SERVERPOOL_NUM_KVCACHE_BLOCKS": 8,
        "NANOVLLM_PREFIX_CACHE": 0,
        "PYTORCH_CUDA_ALLOC_CONF": "expandable_segments:True",
    }
    return Server(["env", *(f"{k}={v}" for k, v in environment.items()), BENCH / "venv/nano/bin/python", "-m", "uvicorn",
                   "app.main:app", "--app-dir", NANO, "--port", PORT, "--no-access-log"], "/ready", "/generate", 48000)


def omni(weights, *options):
    return Server(["env", "SGLANG_ENABLE_JIT_DEEPGEMM=0", f"PATH={OMNI / 'bin'}:/usr/bin:/bin",
                   f"CUDA_HOME={SECOND / 'cuda-home'}", OMNI / "bin/sgl-omni", "serve", "--model-path", WEIGHTS / weights,
                   "--port", PORT, *options],
                  "/health", "/v1/audio/speech")


# the engines' own defaults are for larger cards and many callers; here there is one caller, and the codec needs room too
FIRERED_SHARE = ("--talker.engine.mem_fraction_static", "0.5", "--talker.engine.max_running_requests", "1")
SERVERS = {
    "voxcpm2-10": nano(10),
    "voxcpm2-16": nano(16),
    "higgs": omni("higgs-tts-3-4b", "--tts_engine.gpu_memory_fraction", "0.58",
                  "--tts_engine.factory.max_running_requests", "1", "--tts_engine.factory.cuda_graph_max_bs", "1"),
    "s2-pro": omni("s2-pro", "--config", OMNI_CONFIGS / "s2pro_tts.yaml",
                   "--preprocessing.gpu", "null", "--preprocessing.total_reserve_bytes", "null",
                   "--tts_engine.engine.mem_fraction_static", "0.62", "--tts_engine.engine.max_running_requests", "1"),
    "firered-instruct": omni("FireRedTTS3-Instruct-HF", "--config", OMNI_CONFIGS / "firered_tts3_instruct.yaml", *FIRERED_SHARE),
    "firered-base": omni("FireRedTTS3-Base-HF", "--config", OMNI_CONFIGS / "firered_tts3_base.yaml", *FIRERED_SHARE),
}


def audiocpp(package, memory="13G", **options):
    """Drama 3 on audio.cpp; `options` place its experts."""
    options |= {"fish_drama3.codec_window_frames": 32, "fish_drama3.codec_encoder_chunk_samples": 65536}
    return Server([SECOND / "src/audio.cpp/build/cuda/bin/audiocpp_server", "--no-ui", "--host", "127.0.0.1", "--port", PORT,
                   "--backend", "cuda", "--threads", 10, "--task", "tts", "--family", "fish_drama3", "--model", package,
                   *(part for name, value in options.items() for part in ("--session-option", f"{name}={value}"))],
                  "/health", "/v1/audio/speech", memory=memory)


Q3_PACKAGE = WEIGHTS / "drama-3-gguf/drama-3-backbone-8bit-experts-Q3_K_S.gguf"
Q4_PACKAGE = WEIGHTS / "drama-3-gguf/drama-3-backbone-8bit-F32-routers-BF16-embed-head-experts-Q4_K_S.gguf"
# its port gives 12 processor layers for a 16 GB card; the desktop takes the rest, and since the third round the CEO's dictation may
# load beside it. They are read from the file: memory is nearly full
Q8_PACKAGE = BENCH / "weights/round3/drama-3-backbone-F16-experts-Q8_0.gguf"  # made on this machine from the published weights
SERVERS |= {
    "drama-3-q8": audiocpp(Q8_PACKAGE, "24G", **{"moe_cpu_expert_layers": 40, "moe_cpu_expert_mmap": "true", "fish_drama3.context_length": 4096}),
    "drama-3": audiocpp(Q3_PACKAGE, **{"moe_cpu_expert_layers": 20, "moe_cpu_expert_mmap": "true", "fish_drama3.context_length": 2048}),
    "drama-3-q4": audiocpp(Q4_PACKAGE, "22G", **{"moe_cpu_expert_layers": 36, "moe_cpu_expert_mmap": "true", "fish_drama3.context_length": 4096}),
    "drama-3-q3": audiocpp(Q3_PACKAGE, **{"moe_cpu_expert_layers": 22, "moe_cpu_expert_mmap": "true", "fish_drama3.context_length": 4096}),
}


def voxcpm2(steps, cfg, style=""):
    """With the reference's transcript the clip is continued, which leaves no room for a style line; with one, it is copied."""
    def ask(line):
        clip = base64.b64encode(line.reference_wav).decode()
        body = {"target_text": style + line.text, "ref_audio_wav_base64": clip, "ref_audio_wav_format": "wav",
                "cfg_value": cfg, "seed": line.seed, "response_format": "pcm", "max_generate_length": 200}
        if not style:
            body |= {"prompt_wav_base64": clip, "prompt_wav_format": "wav", "prompt_text": line.reference_words}
        return body
    return Candidate(f"voxcpm2-{steps}", ask, {"*": "[laughing]"}, "VoxCPM2, base weights",
                     "openbmb/VoxCPM2 7936080b on nanovllm-voxcpm b839543",
                     f"CFG {cfg}, {steps} steps, " + (f"clip without transcript, style line {style}" if style
                                                      else "clip with its transcript"),
                     "Apache-2.0: commercial use free")


def cloned(settings):
    """SGLang-Omni's speech route: the clip travels inside the request."""
    def ask(line):
        clip = "data:audio/wav;base64," + base64.b64encode(line.reference_wav).decode()
        body = {"input": line.text, "references": [{"audio_path": clip, "text": line.reference_words}], "seed": line.seed}
        return body | (settings(line) if callable(settings) else settings)
    return ask


def drama3(line, temperature=1.0, direction=""):
    clip = {"type": "base64", "data": base64.b64encode(line.reference_wav).decode()}
    options = {"temperature": temperature, "top_p": 0.9, "text_chunk_size": 400}  # a line in one breath, never cut in two
    if line.said_before:
        options["previous_takes"] = json.dumps([{"text": text, "audio_path": str(file)} for text, file in line.said_before])
    return {"model": "fish_drama3", "input": direction + line.text, "voice_ref": clip, "reference_text": line.reference_words,
            "seed": line.seed, "options": options}


OMNI_VERSION = "on sglang-omni 0.3.0 at 966c8df8"
FIRERED_LICENCE = "Apache-2.0: commercial use free by the licence; its card asks that cloning be used for research, open question"
CANDIDATES = {
    "voxcpm2-cfg15-10": voxcpm2(10, 1.5),
    "voxcpm2-cfg20-10": voxcpm2(10, 2.0),
    "voxcpm2-cfg15-16": voxcpm2(16, 1.5),
    "voxcpm2-cfg20-16": voxcpm2(16, 2.0),
    "voxcpm2-style": voxcpm2(10, 2.0, MALE_STYLE),
    "higgs": Candidate(
        "higgs", cloned({"temperature": 0.8, "top_k": 50, "max_new_tokens": 1024}),
        {"*": "<|sfx:laughter|>Haha,", "ar": "<|sfx:laughter|>ههه،"}, "higgs-tts-3-4b",
        f"bosonai/higgs-tts-3-4b 239f63fb {OMNI_VERSION}", "temperature 0.8, top-k 50 (its card), clip with its transcript",
        "Boson research and non-commercial licence: a commercial licence must be bought from Boson, price not public"),
    "s2-pro": Candidate(
        "s2-pro", cloned({"temperature": 0.8, "top_p": 0.8, "top_k": 30, "max_new_tokens": 1024}),
        {"*": "[chuckle]"}, "Fish S2 Pro", f"fishaudio/s2-pro 1de9996b {OMNI_VERSION}",
        "temperature 0.8, top-p 0.8, top-k 30 (the server's own), clip with its transcript",
        "Fish Audio Research License: commercial use needs a separate written licence from Fish", breath="[inhale]"),
    "firered-instruct": Candidate(
        "firered-instruct", cloned({}), WRITTEN_LAUGH, "FireRedTTS3 Instruct",
        f"FireRedTeam/FireRedTTS3-Instruct-HF 1fa25f92 {OMNI_VERSION}", "CFG 2.0, 10 steps (its card), clip with its transcript",
        FIRERED_LICENCE),
    "firered-base": Candidate(
        "firered-base", cloned(lambda line: {"language": line.language_name}), WRITTEN_LAUGH, "FireRedTTS3 Base",
        f"FireRedTeam/FireRedTTS3-Base-HF e4133ef7 {OMNI_VERSION}",
        "CFG 2.0, 10 steps (its card), language named, clip with its transcript", FIRERED_LICENCE),
    "drama-3": Candidate(
        "drama-3", drama3, {"*": "[laughs]"}, "Fish Drama 3, open weights",
        "Jmica/Drama-3-GGUF 060acc8e (fishaudio/drama-3 78e5ab7) on audio.cpp f59704f8",
        "8-bit backbone, 3-bit experts, 20 of 40 expert layers on the processor; temperature 1.0, top-p 0.9 (its port's), "
        "clip with its transcript", "Fish Audio Community License: commercial use free only while the holding, and any client it is run "
        "for, each earn under $500,000 a year, with the notice \"Built with Fish Audio\"; else a licence from Fish", breath="[inhale]"),
}

for base in ("voxcpm2-cfg20-16", "higgs", "s2-pro", "drama-3"):
    CANDIDATES[f"{base}-written"] = CANDIDATES[base].written()
for base in ("voxcpm2-cfg20-16", "higgs", "s2-pro", "firered-base", "drama-3"):
    CANDIDATES[f"{base}-voice2"] = CANDIDATES[base].in_voice("-2")
for base in ("higgs", "s2-pro", "drama-3", "firered-base"):  # Turkish and Arabic only
    CANDIDATES[f"{base}-free"] = CANDIDATES[base].in_voice("-free")
CANDIDATES["drama-3-soft"] = replace(CANDIDATES["drama-3"], laugh={"*": "[chuckles softly]"}, breath="",
                                     settings=CANDIDATES["drama-3"].settings + "; softer laugh, no mark for a breath")
CANDIDATES["drama-3-remembering"] = replace(CANDIDATES["drama-3-soft"], remembers=True,
                                            settings=CANDIDATES["drama-3-soft"].settings + "; his earlier lines sent along")


def with_manner(candidate, said, **manner):
    """The candidate asked for something more, and `said` of it in its settings."""
    return replace(candidate, manner=candidate.manner | manner, settings=f"{candidate.settings}; {said}")


EASY = "[casual and low-key, an ordinary phone call with a colleague, thinking while he talks, not performing]"
MANNERS = {  # what can be joined to the name of a Drama 3 candidate, in any number: drama-3-q4+loose+easy
    "written": Candidate.written,
    "easy": lambda c: with_manner(c, f"told before every line: {EASY}", direction=EASY + " "),
    "loose": lambda c: replace(c, commas=False, settings=c.settings + "; the line is given without its commas"),
    "cool": lambda c: with_manner(c, "temperature lowered to 0.7", temperature=0.7),
}
# "Hı hı" comes out of it as a giggle, 6 takes of 6 by the machine ear; "Mm-hmm" as the hum that is meant, 4 of 4
HUM = {"Hı hı.": "Mm-hmm."}
for precision, stored in {"q3": "8-bit backbone, 3-bit experts", "q4": "8-bit backbone, 4-bit experts, routers, embedding and head as published",
                          "q8": "everything in 16 bits but the experts, those in 8 bits as they are published"}.items():
    CANDIDATES[f"drama-3-{precision}"] = replace(CANDIDATES["drama-3"], server=f"drama-3-{precision}", respelled=HUM, settings=(
        f"{stored}; temperature 1.0, top-p 0.9 (its port's), clip with its transcript; \"Hı hı\" given to it as \"Mm-hmm\""))


def candidate(name):
    """BASE, BASE+MANNER..., and either with @VOICE: the reference named VOICE in references.json."""
    base, _, voice = name.partition("@")
    base, *manners = base.split("+")
    found = CANDIDATES[base]
    for manner in manners:
        found = MANNERS[manner](found)
    return found.in_voice(f"-{voice}") if voice else found
