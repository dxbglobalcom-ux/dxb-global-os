import numpy as np,soundfile as sf,json,math,sys,subprocess
from scipy.signal import resample_poly,fftconvolve
from scipy.ndimage import uniform_filter1d
from pathlib import Path
SR=48000;N=35*SR
P=Path('../dxb-gece-uc-20s')
def read(path):
    x,r=sf.read(path,always_2d=True);x=x.mean(axis=1)
    return resample_poly(x,SR,r)
def ff(x,flt):
    cmd=['ffmpeg','-nostdin','-v','error','-f','f32le','-ar','48000','-ac','1','-i','-','-af',flt,'-f','f32le','-']
    return np.frombuffer(subprocess.run(cmd,input=x.astype('f').tobytes(),capture_output=True,check=True).stdout,'f').astype(float)
def volume(x):
    rms=np.sqrt(np.maximum(0,uniform_filter1d(x*x,2400)))
    return np.percentile(rms,81)
def music():
    x,r=sf.read('music.wav');assert r==SR and len(x)==N;return x
def mix(tag,edits):
    v=np.zeros(N);mu=music()
    for path,start,end,pos,speed in [*edits,('natural-19',0,3.722,31.23,1.055)]:
        raw=read(P/'voice/o-19-en.wav' if path=='logo' else (Path('voice') if path.startswith('natural-') else Path('../astra-gece/voice'))/(path+'.wav'))
        x=raw[int(SR*start):None if end is None else int(SR*end)].copy()
        if speed!=1:x=ff(np.pad(x,(0,4320)),'atempo='+str(speed))
        x*=.143/max(.001,volume(x))
        x[:480]*=np.linspace(0,1,480);x[-2160:]*=np.linspace(1,0,2160)**1.4
        m=round(pos*SR);print(tag,path,pos,'to',round(pos+len(x)/SR,2));assert m+len(x)<=N
        v[m:m+len(x)]+=x
    v=ff(v,'highpass=f=49,equalizer=f=232:t=q:w=1.15:g=-1.4,equalizer=f=3650:t=q:w=.9:g=1.2,treble=g=1.5:f=8600,deesser=i=0.11:m=0.4:f=0.5,acompressor=threshold=0.145:ratio=2:attack=13:release=126:makeup=1.2,alimiter=limit=0.83:level=0:latency=1')
    v=np.pad(v[:N],(0,max(0,N-len(v))))
    e=np.sqrt(np.maximum(0,uniform_filter1d(v**2,3360)))
    kernel=np.hanning(24001);duck=np.minimum(1,fftconvolve(np.minimum(1,e/.029),kernel/kernel.sum(),'same')*1.52)
    total=v[:,None]+mu*10**((-1.4-duck[:,None]*7.2)/20)
    sf.write(f'voice-{tag}.wav',v,SR,subtype='PCM_24');sf.write(f'mix-{tag}.wav',total/max(1,np.abs(total).max()*1.04),SR,subtype='PCM_24')
for t in sys.argv[1:]:mix(t,json.load(open('edits.json'))[t])
