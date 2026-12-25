import os,json,numpy as np,soundfile as sf,subprocess,sys,glob
from pathlib import Path
from blind import loudness,loaded
s=48000
def fx(x,f):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(s),'-ac','1','-i','-','-af',f,'-f','f32le','-'],input=x.astype('<f4').tobytes()),'<f4').copy()
def part(src,st,ed):
 x=src[max(0,round(s*(st-.054))):round(s*(ed+.06))].copy()
 x[:560]*=np.linspace(0,1,560); x[-720:]*=np.linspace(1,0,720)
 return x
def db(g):return 10**(g/20)
def process(n,sources,alt=False):
 a=profiles[n-1]
 stem=('second-' if alt else 'style-')+str(n).zfill(2)
 assert len(sources)==8
 clips=[part(cache[k],*segments[k][1][i]) for i,k in enumerate(sources)]
 tag=part(loaded('../eng3.wav' if alt else '../english.wav'),*( (.16,1.88) if alt else (.37,1.83)))
 clips.append(tag)
 gaps=a['pause']
 parts=[]
 ratio=sum(len(x)/s/r for x,r in zip(clips,a['rate']))/(18.92-sum(gaps)+8*.114)
 ratio=min(1.09,max(1,ratio))
 for i,x in enumerate(clips):
  speed=a['rate'][i]*ratio
  if abs(speed-1)>.009:
   x=fx(x,'atempo=%.4f'%speed)
  fade=460;x[-fade:]*=np.linspace(1,0,fade)
  dst=-19+.62*np.clip(loudness(x)+19,-2.5,2.5)+a['gain'][i]
  x*=db(dst-loudness(x))
  parts.append(x)
  if i<8:parts.append(np.zeros(max(0,round((gaps[i]-.114)*s))))
 voice=np.concatenate(parts)
 tone=a['tone']
 voice=fx(voice,'highpass=f=64,equalizer=f=165:t=q:w=0.95:g=%.2f,equalizer=f=900:t=q:w=1.5:g=-2.2,equalizer=f=3350:t=q:w=1:g=%.2f,treble=g=1.2:f=7300,acompressor=threshold=0.14:ratio=1.65:attack=18:release=145:makeup=1.16,alimiter=limit=0.88:latency=1:level=0'%(1.9-tone,1.2+tone*.63))
 dur=max(15,min(20,round(len(voice)/s+.88,2)))
 m=music[-round(s*dur):].copy();t=np.arange(len(m))/s
 m*=db(-29-loudness(m.mean(axis=1)))
 m*=np.interp(t,[0,.26,.56,dur-2,dur-.65,dur],[0,1.35,1,1,1.5,0])[:,None]
 i=min(round(s*.35),len(m)-len(voice)-round(.14*s));assert i>=0,(n,len(voice)/s)
 voice*=db(-17.3-loudness(voice))
 m[i:i+len(voice)]+=voice[:,None]
 m*=db(-17.5-loudness(m.mean(axis=1)))
 m= np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-f','f32le','-ac','2','-ar','48000','-i','-','-af','alimiter=limit=0.80:attack=5:release=75:latency=1:level=0','-f','f32le','-'],input=m.astype('<f4').tobytes()),'<f4').reshape(-1,2)
 sf.write(stem+'.wav',m,s,subtype='PCM_24');sf.write(stem+'-tr.wav',voice/max(1,np.max(np.abs(voice))/.85),s)
 print(stem,round(len(m)/s,2),sources,loudness(m.mean(axis=1)),flush=True)
 json.dump(dict(takes=sources,scale=ratio,preset=n),open(stem+'.json','w'))
profiles=json.load(open('styles.json'))
segments=json.load(open('segments.json'))
cache={k:loaded(f) for k,(f,_) in segments.items()}
music,sr=sf.read(glob.glob('../../brand60/music*.wav')[0]);assert sr==s
for a in sys.argv[1:]:
 n,seq=a.split(':')
 process(int(n),[dict(a='base',f='firm',d='deep',b='bright',s='story',q='soft',x='exclaim',i='intimate',c='command')[c] for c in seq],seq=='dddddddd')
