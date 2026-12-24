"""python services.py CANDIDATE... [--only SCRIPT...] [--takes N] : the agent's lines from the services reached through the net.

The same folders as say.py makes. The keys come from the environment and go nowhere else; load them in the same command:
    set -a; . ~/.config/dxb/elevenlabs.env; . ~/.config/dxb/rime.env; set +a; python services.py ...
No plan is changed and nothing is bought: ElevenLabs works off its free credits, and a set they cannot carry is not begun.
"""
import argparse
import json
import os
import urllib.request

from say import fill, lines, write_take

ELEVEN = "https://api.elevenlabs.io"
RIME = "https://coda.api.rime.ai/"
RAW_RATE = 24000
ELEVEN_CREDITS = {"eleven_v4_turbo": 0.5, "eleven_v3_conversational": 0.5, "eleven_v4": 1.0}  # a character; GET /v1/models
# the free plan's API refuses the voice library (402), so no native Turkish, German or Arabic man: the built-in men speak all four
CHRIS = dict.fromkeys(("en", "de", "tr", "ar"), ("iP95p4xoKVk53GoZ742B", "Chris - Charming, Down-to-Earth, American, middle-aged, casual"))
WILL = dict.fromkeys(("en", "de", "tr", "ar"), ("bIHbv24MWmeRgasZH58o", "Will - Relaxed Optimist, American, young, conversational"))
RIME_VOICES = {
    "en": ("beatty", "beatty - easygoing, casual, American, young"),
    "de": ("baldur", "baldur - grounded, calm, low"),
    "ar": ("qadir", "qadir - warm Egyptian voice, calm"),
}


def posted(url, headers, body):
    request = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json", **headers})
    return urllib.request.urlopen(request, timeout=120).read()


class Eleven:
    laugh = "[laughs]"
    licence = "paid service: commercial use needs a paid plan (from $6 a month); v4 Turbo about $0.03 a minute of speech"

    def __init__(self, model, voices):
        self.model, self.voices = model, voices
        self.key = {"xi-api-key": os.environ["ELEVENLABS_API_KEY"]}
        self.engine, self.settings = "ElevenLabs " + model, "service defaults (stability 0.5, similarity 0.75), language named, 24 kHz"

    def credits_left(self):
        request = urllib.request.Request(ELEVEN + "/v1/user", headers=self.key)
        plan = json.load(urllib.request.urlopen(request, timeout=30))["subscription"]
        return plan["character_limit"] - plan["character_count"]

    def begin(self, characters):
        cost, left = characters * ELEVEN_CREDITS[self.model], self.credits_left()
        print(self.engine, "will take about", round(cost), "of", left, "credits", flush=True)
        if cost > left:
            raise SystemExit("not begun: the free credits do not carry it")

    def audio(self, text, language, seed):
        body = {"text": text, "model_id": self.model, "language_code": language, "seed": seed}
        return posted(f"{ELEVEN}/v1/text-to-speech/{self.voices[language][0]}?output_format=pcm_{RAW_RATE}", self.key, body)


class Rime:
    laugh = "Haha."  # its documentation knows no mark for a laugh
    licence = "paid service: commercial use by its terms, about $0.05 per 1,000 characters (from a search extract, not checked)"
    engine, settings = "Rime Coda", "service defaults, language named, 24 kHz"

    def __init__(self):
        self.voices = RIME_VOICES
        self.key = {"Authorization": "Bearer " + os.environ["RIME_API_KEY"], "Accept": "audio/L16"}

    def begin(self, characters):
        print(self.engine, "will read", characters, "characters", flush=True)

    def audio(self, text, language, seed):  # it takes no seed; each request comes out a little different
        body = {"text": text, "speaker": self.voices[language][0], "modelId": "coda", "lang": language, "samplingRate": RAW_RATE}
        return posted(RIME, self.key, body)


SERVICES = {
    "eleven-v4-turbo-chris": lambda: Eleven("eleven_v4_turbo", CHRIS),
    "eleven-v4-turbo-will": lambda: Eleven("eleven_v4_turbo", WILL),
    "eleven-v3-conversational-chris": lambda: Eleven("eleven_v3_conversational", CHRIS),
    "rime-coda": Rime,
}


def main():
    asked = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    asked.add_argument("candidates", nargs="+", choices=SERVICES)
    asked.add_argument("--only", nargs="+", default=[], metavar="SCRIPT")
    asked.add_argument("--takes", type=int, default=2)
    asked = asked.parse_args()
    for name in asked.candidates:
        service = SERVICES[name]()
        spoken = {code: [] for code in service.voices}
        for script, _, text, _, code, _ in lines(asked.only):
            if code in spoken:
                spoken[code].append((script, text.replace("{laugh}", service.laugh)))
        service.begin(asked.takes * sum(len(text) for said in spoken.values() for _, text in said))

        def speak(path, text, language, _, seed, service=service):
            write_take(path, service.audio(text.replace("{laugh}", service.laugh), language, seed), RAW_RATE)
        scripts = sorted({script for said in spoken.values() for script, _ in said})
        fill(name, {"engine": service.engine, "version": "as served on 2026-12-24", "settings": service.settings,
                    "licence": service.licence, "ran": "reached through the service",
                    "references": {code: "the service's own voice " + voice for code, (_, voice) in service.voices.items()}},
             scripts, asked.takes, speak)
        if hasattr(service, "credits_left"):
            print("credits left:", service.credits_left(), flush=True)


if __name__ == "__main__":
    main()
