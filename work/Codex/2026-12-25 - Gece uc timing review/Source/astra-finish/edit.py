"""One physical crane movement. A city, four automated offices and a three-dimensional bedroom. SDR Rec.709 delivery."""
from pathlib import Path
import math,sys,subprocess
from PIL import Image,ImageChops,ImageDraw,ImageFilter,ImageFont
P=Path('../dxb-gece-uc-20s')
from identity import mark
D=Path('../astra-c/frames')
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
def bloom(im):
    x=im.resize((320,180),Image.Resampling.BOX).point(lambda v:max(0,v-132)*1.24).filter(ImageFilter.GaussianBlur(4.5))
    return ImageChops.screen(im,x.resize(im.size).point(lambda v:round(v*.52)))
def read(im):
    import time
    for _ in range(1200):
        if im.exists() and (im.parent != D or im.stat().st_size>3693400):break
        time.sleep(.15)
    return Image.open(im).convert("RGB")
def cut(tag):
    extra=18
    p=subprocess.Popen(['ffmpeg','-hide_banner','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','24','-i','-','-i','mix-C2.wav','-af','loudnorm=I=-15.5:TP=-1.7:LRA=10','-ar','48000','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-threads','6','-crf','15','-g','1','-bf','0','-refs','1','-preset','fast','-c:a','aac','-b:a','256k','-movflags','+faststart',f'{tag}-encoding.mp4'],stdin=subprocess.PIPE)
    for f in range(840):
        if f<550+extra:
            im=bloom(read(D/f'{f-extra:04d}.png'))
            if f<12:im=im.point(lambda v:round(v*(.16+.84*math.sin(math.pi*f/24))))
        elif f<650:im=bloom(read(D/f"{f:04d}.png"))
        elif f<744:im=read(Path('../astra-phone/frames')/f'{f:04d}.png')
        else:im=mark(f-744)
        d=ImageDraw.Draw(im,'RGBA');d.text((24,23),'M A K E T',font=font,fill=(245,244,241,165),stroke_width=1,stroke_fill=(0,0,0,72))
        p.stdin.write(im.tobytes())
    p.stdin.close();assert p.wait()==0;print('Cut',tag,flush=True)
cut("C2")

Path("C2-encoding.mp4").replace("C2.mp4")
