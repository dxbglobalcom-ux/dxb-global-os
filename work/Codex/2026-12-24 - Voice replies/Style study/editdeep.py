import numpy as np,soundfile as sf
from blind import loaded
x=loaded('deep.wav');s=48000
sf.write('deep-tag.wav',x[round(s*19.32):],s)
x=x[:round(s*19)]
for a,b in reversed([(3.78,4.21),(5.97,6.27),(8.42,8.48),(9.63,9.76),(12.48,12.95),(14.96,15.10),(17.12,17.48)]):
 i=round(s*a);j=round(s*b);k=1200
 f=np.linspace(0,1,k)
 x=np.r_[x[:i],x[i:i+k]*(1-f)+x[j:j+k]*f,x[j+k:]]
sf.write('deep-body.wav',x,s,subtype='PCM_24')
