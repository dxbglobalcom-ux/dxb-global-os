import json,time,wave,glob,os,numpy as np
from faster_whisper import WhisperModel
import ctranslate2; O="/tmp/fhd-work/voice/"; S=json.load(open(O+"set.json"))
def rd(f): w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),"<i2").astype("f4")/32768
os.system("nvidia-smi --query-gpu=memory.used --format=csv,noheader")
t=time.monotonic(); m=WhisperModel(glob.glob(os.path.expanduser("~/.cache/huggingface/hub/models--turkish-sa-asr--bitig-large-v1.0-ct2/snapshots/*/"))[0],device="cuda",compute_type="int8_float16",local_files_only=True); print("ct2",ctranslate2.__version__,"load",round(time.monotonic()-t,2))
def hear(a,l):
    t=time.monotonic(); s,i=m.transcribe(a,language=l,beam_size=1,temperature=0,condition_on_previous_text=False,without_timestamps=True,vad_filter=False); s=list(s); return " ".join(x.text.strip() for x in s),i.language,round(i.language_probability,2),round(time.monotonic()-t,2),[(round(x.no_speech_prob,2),round(x.avg_logprob,2)) for x in s]
hear(np.zeros(16000,"f4"),"tr"); os.system("nvidia-smi --query-gpu=memory.used --format=csv,noheader")
for l in(None,"tr"):
    for s in S:
        if s["f"] in("cv00","cv05","cv11","M01","M08","M11","en-2"): print(l,s["f"],hear(rd(O+s["f"]+".wav"),l))
r=np.random.default_rng(1)
print("silence",hear(np.zeros(48000,"f4"),"tr")); print("hiss",hear((r.normal(0,.003,48000)).astype("f4"),"tr")); print("loud hiss",hear((r.normal(0,.05,48000)).astype("f4"),"tr"))
from faster_whisper.vad import VadOptions, get_speech_timestamps
V=VadOptions(threshold=0.46,min_speech_duration_ms=180); t=time.monotonic()
print("speech found in silence, hiss, loud hiss, cv05:",[len(get_speech_timestamps(a,V)) for a in(np.zeros(48000,"f4"),r.normal(0,.003,48000).astype("f4"),r.normal(0,.05,48000).astype("f4"),rd(O+"cv05.wav"))],round(time.monotonic()-t,2),"s")
