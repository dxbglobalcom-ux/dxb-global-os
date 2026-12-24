import json,sys,time,re,os,numpy as np,soundfile as sf
sys.path.insert(0,"/tmp/fhd-work/voice"); O="/tmp/fhd-work/voice/"
S=json.load(open(O+"set.json")); name=sys.argv[1]; dev=sys.argv[2]; kind=sys.argv[3]; th=int(sys.argv[4]); beam=int(sys.argv[5])
def norm(t):
    for a,b in zip('âîû','aiu'): t=t.replace(a,b)
    t=t.replace("İ","i").replace("I","ı").lower() if not norm.en else t.lower(); return re.sub(r"[^\w\s]"," ",t.replace("'","" ).replace("’","")).split()
def dist(a,b):
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p,d[0]=d[0],i
        for j,y in enumerate(b,1): p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1]
t=time.monotonic()
if name=="zip":
    from zip import Zip; m=Zip(th); hear=lambda a,l:m(a)
else:
    from faster_whisper import WhisperModel
    import glob; p=glob.glob(os.path.expanduser(f"~/.cache/huggingface/hub/models--{name}/snapshots/*/"))[0]
    m=WhisperModel(p,device=dev,compute_type=kind,cpu_threads=th,local_files_only=True)
    def hear(a,l):
        s,_=m.transcribe(a,language=l,beam_size=beam,temperature=0,condition_on_previous_text=False,without_timestamps=True); return "".join(x.text for x in s).strip()
load=time.monotonic()-t; hear(np.zeros(16000,"f4")+1e-4,"tr"); rows=[]
for s in S:
    a,_=sf.read(O+s["f"]+".wav",dtype="float32"); t=time.monotonic(); w=hear(a,s["lang"]); dt=time.monotonic()-t
    norm.en=s["lang"]=="en"; ref=norm(s["text"]); e=dist(ref,norm(w)); rows.append(dict(s,heard=w,sec=dt,err=e,n=len(ref)))
import resource
print(f"## {name} {dev} {kind} threads={th} beam={beam}: load {load:.2f} s, memory {resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1e6:.2f} GB, machine load {os.getloadavg()[0]:.0f}")
for k in("cv","M","en"):
    r=[x for x in rows if x["f"].startswith(k)]
    if r: q=sorted(x["sec"] for x in r); print(f"  {k}: wrong words {sum(x['err'] for x in r)}/{sum(x['n'] for x in r)}, whole sentences right {sum(x['err']==0 for x in r)}/{len(r)}, seconds median {q[len(q)//2]:.2f} longest {q[-1]:.2f}")
if len(sys.argv)>6:
    for x in rows:
        if x["err"]: print("   ",x["f"],x["err"],"|",x["text"][:90],"|",x["heard"][:110])
json.dump(rows,open(O+f"r-{name[:14].replace('-','')}-{dev}-{kind}-{beam}.json","w"),ensure_ascii=False)
