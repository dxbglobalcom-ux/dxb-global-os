import numpy as np
from pathlib import Path
from PIL import Image
import sys
n=int(sys.argv[1]) if len(sys.argv)>1 else 550
a=[]
for i in range(-18,n):
    p=Path('frames')/f'{i:04d}.png'
    a.append(np.asarray(Image.open(p).convert('L').resize((160,90)),np.float32))
a=np.asarray(a)
diff=np.abs(np.diff(a,axis=0)).mean(axis=(1,2))
print('Motion energy min',diff.min(),'at',diff.argmin()-17,'max',diff.max(),'at',diff.argmax()-17)
print('Most motion by frame',[(int(i-17),round(float(diff[i]),1)) for i in np.argsort(diff)[::-1][:16]])
print('Potential blank frames',np.flatnonzero(a.std(axis=(1,2))<5)-18)
print('Adjacent identical frames',np.flatnonzero(diff<.001)-17)
for start,end in [(125,190),(234,277),(323,363),(424,465)]:
    if end<=n:print(start,'-',end,':',' '.join('%d'%v for v in diff[start+17:end+17]))
