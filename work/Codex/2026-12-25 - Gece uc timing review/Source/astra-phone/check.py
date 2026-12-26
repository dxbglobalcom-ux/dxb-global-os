from pathlib import Path
import numpy as np
from PIL import Image
files=[Path('frames')/f'{i:04d}.png' for i in range(650,744)]
assert sorted(Path('frames').glob('*.png'))==files
m=[]
samples=[]
for i,p in enumerate(files):
    im=Image.open(p)
    assert im.size==(1280,720)
    im.verify()
    raw=np.array(Image.open(p).convert('RGB'))
    if i>=24:
        area=raw[192:537,300:982,:];mask=np.min(area,axis=2)>144
        for start,end,offset in [(12,113,166),(150,245,0),(246,342,0)]:
            v=np.where(np.sum(mask[start:end,offset:],axis=1)>5)[0]
            assert len(v)>20
            if len(samples)<=i-24:samples.append([])
            samples[-1].append(int(v[-1]-v[0]+1))
    m.append(np.asarray(Image.open(p).convert('L').resize((320,180)),np.float32))
print('All',len(files),'frames decoded and verified as 1280x720. Number range',files[0].stem,files[-1].stem)
print('Glyph heights after 1 second, sender and two lines in px',np.min(samples,axis=0),np.max(samples,axis=0),'hold',len(samples)/24)
d=np.abs(np.diff(np.asarray(m),axis=0)).mean(axis=(1,2))
print('Minimum and maximum frame change, identical pairs',np.min(d),np.max(d),np.where(d==0)[0])
