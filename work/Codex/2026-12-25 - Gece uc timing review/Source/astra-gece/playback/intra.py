"""One physical crane movement. Two beginnings, two bedroom edits. SDR Rec.709 delivery."""
from pathlib import Path
import math,sys,subprocess
from PIL import Image,ImageChops,ImageDraw,ImageFilter,ImageFont
P=Path('../dxb-gece-uc-20s')
D=Path('frames')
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
def cast(s,x,y,w):
    raw=read(P/'faces/codex/lead'/f'{s}.png')
    assert x+w<=1440 and y+w*9//16<=raw.height
    return raw.crop((x,y,x+w,y+w*9//16)).resize((1280,720),Image.Resampling.LANCZOS)
def cut(tag):
    a=tag=='A'
    night=cast('asleep',0,90,1344) if a else cast('asleep',54,74,1280)
    morning=cast('awake',33,11,1392) if a else cast('awake',60,0,1312)
    extra=0 if a else 18;wake=615 if a else 626
    p=subprocess.Popen(['ffmpeg','-hide_banner','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','24','-i','-','-i',f'mix-{tag}.wav','-af','loudnorm=I=-15.5:TP=-1.7:LRA=10','-ar','48000','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-threads','6','-crf','15','-g','1','-bf','0','-refs','1','-preset','fast','-c:a','aac','-b:a','256k','-movflags','+faststart',f'playback/{tag}.mp4'],stdin=subprocess.PIPE)
    for f in range(768):
        if f<550+extra:
            im=bloom(read(D/f'{f-extra:04d}.png'))
            if f<12:im=im.point(lambda v:round(v*(.16+.84*math.sin(math.pi*f/24))))
        elif f<wake:
            im=night.copy()
        elif f<698:
            im=morning.copy()
        else:im=read(P/'work/mark'/f'{min(75,f-688):04d}.png')
        d=ImageDraw.Draw(im,'RGBA');d.text((24,23),'M A K E T',font=font,fill=(245,244,241,165),stroke_width=1,stroke_fill=(0,0,0,72))
        p.stdin.write(im.tobytes())
    p.stdin.close();assert p.wait()==0;print('Cut',tag,flush=True)
for t in sys.argv[1:]:cut(t)
