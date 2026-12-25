import numpy as np,soundfile as sf, glob,sys
from blind import loudness,loaded
s=48000
m,sr=sf.read(glob.glob('../brand60/music*.wav')[0])
assert sr==s
v=loaded(sys.argv[1])
d=min(20,round(len(v)/s+.85,2))
assert len(v)/s<d
m=m[-int(d*s):].copy()
m*=10**((-27-loudness(m.mean(axis=1)))/20)
t=np.arange(len(m))/s
m*=np.interp(t,[0,.36,.78, d-3.3,d-2.6,d-.6,d],[0,1.45,1,1.2,1,1.6,0])[:,None]
start=min(round(.44*s),len(m)-len(v))
m[start:start+len(v)] += v[:,None]*10**((-17.2-loudness(v))/20)
m*=min(.85/abs(m).max(),10**((-17-loudness(m.mean(axis=1)))/20))
sf.write(sys.argv[2],m,s,subtype='PCM_24')
print(d,loudness(m.mean(axis=1)))
