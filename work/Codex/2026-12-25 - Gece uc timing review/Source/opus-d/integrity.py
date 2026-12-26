from pathlib import Path
import numpy as np,subprocess
from PIL import Image,ImageFilter,ImageChops,ImageDraw,ImageFont
from concurrent.futures import ThreadPoolExecutor
P=Path('../dxb-gece-uc-20s')
D=Path('frames')
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
def bloom(im):
    x=im.resize((320,180),Image.Resampling.BOX).point(lambda v:max(0,v-132)*1.24).filter(ImageFilter.GaussianBlur(4.5))
    return ImageChops.screen(im,x.resize(im.size).point(lambda v:round(v*.52)))
def check(i):
    m=D/f'{i-18:04d}.png' if i<568 else Path("../astra-c/frames")/f'{i:04d}.png' if i<698 else P/'work/mark'/f'{min(75,i-688):04d}.png'
    with Image.open(m) as b:
        assert b.size==(1280,720)
        b.verify()
    im=Image.open(m).convert('RGB')
    if i<698:im=bloom(im)
    if i<12:
        import math
        im=im.point(lambda v:round(v*(.16+.84*math.sin(math.pi*i/24))))
    d=ImageDraw.Draw(im,'RGBA');d.text((24,23),'M A K E T',font=font,fill=(245,244,241,165),stroke_width=1,stroke_fill=(0,0,0,72))
    return np.asarray(im.resize((160,90)),np.float32)
with ThreadPoolExecutor(max_workers=5) as pool:
    src=np.stack(list(pool.map(check,range(768))))
print('768/768 PNG sources verified including 698 moving frames',flush=True)
import time
for _ in range(300):
    if Path('D.mp4').is_file():break
    time.sleep(.5)
buf=subprocess.check_output(['ffmpeg','-hide_banner','-v','error','-i','D.mp4','-vf','scale=160:90:in_color_matrix=bt709','-pix_fmt','rgb24','-f','rawvideo','-'])
v=np.frombuffer(buf,np.uint8).reshape((768,90,160,3))
err=np.abs(v-src).mean(axis=(1,2,3))
print('768/768 decoded. RGB MAE mean',float(err.mean()),'max',float(err.max()),'at',err.argmax())
print('Frames with lower error at any adjacent index',[(int(i),round(float(err[i]),2)) for i in range(1,767) if err[i]>min(np.abs(v[i]-src[i-1]).mean(),np.abs(v[i]-src[i+1]).mean())+.10])
print('Resume point',err[364:370].tolist())
