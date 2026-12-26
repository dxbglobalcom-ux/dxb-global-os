import os,subprocess
from PIL import Image,ImageChops,ImageStat
import numpy as np
from pathlib import Path
w,h=320,180
cmd=['ffmpeg','-nostdin','-v','error','-i','D.mp4','-vf',f'scale={w}:{h}','-pix_fmt','gray','-f','rawvideo','-']
frames=np.frombuffer(subprocess.check_output(cmd),np.uint8).reshape((-1,h,w))
diff=np.abs(np.diff(frames.astype('float32'),axis=0)).mean(axis=(1,2))
print('Frame count',len(frames))
print('Potential blank frames',np.flatnonzero(frames.std(axis=(1,2))<4))
print('Repeated frames before end mark',np.flatnonzero(diff[:697]<.001))
for i,j in [(0,568),(568,616),(616,698),(698,768)]:
    print('Moving shot',i,j,'minimum, average, maximum frame change',*[round(float(f(diff[i:j-1])),3) for f in (np.min,np.mean,np.max)])
print('Largest changes at',[(i+1,round(float(diff[i]),2)) for i in np.argsort(diff)[::-1][:12]])
