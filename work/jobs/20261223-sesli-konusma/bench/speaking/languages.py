"""python languages.py : one base, with and without its Turkish adapter, in four languages. Needs `bench.py adapter start`."""
import json
from dataclasses import replace

from bench import HERE, save_wav
from engines import BENCH, ENGINES
from measure import timed_runs
from stream_client import speak

SENTENCES = {
    "en": "Good morning, your order left the warehouse today and it should arrive on Friday.",
    "de": "Guten Morgen, Ihre Bestellung hat heute das Lager verlassen und kommt am Freitag an.",
    "ar": "صباح الخير، لقد غادر طلبك المستودع اليوم وسيصل يوم الجمعة.",
    "tr": "Günaydın, siparişiniz bugün depodan çıktı, cuma günü elinizde olur.",
}
turkish = ENGINES["adapter"]
plain = replace(turkish, ask={k: v for k, v in turkish.ask.items() if k != "lora_name"})
found = {}
for name, engine in (("base", plain), ("adapter", turkish)):
    for language, text in SENTENCES.items():
        save_wav(BENCH / "audio/languages" / f"{language}-{name}.wav", speak(engine.endpoint(), text))
        found[f"{language}-{name}"] = timed_runs(engine.endpoint(), [text], runs=10, pause_s=0.2)["first_sound_ms"]
(HERE / "results/languages.json").write_text(json.dumps({"first_sound_ms": found}, indent=1) + "\n")
print(found)
