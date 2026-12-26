from PIL import Image,ImageFont,ImageDraw,ImageFilter,ImageChops
from pathlib import Path
import math
font=ImageFont.truetype('/home/dxb/.local/share/fonts/cv/Lato-Bold.ttf',80)
txt='TECHNOLOGY HOLDING'
widths=[font.getlength(c) if c!=' ' else 64 for c in txt]
gap=(1580-sum(widths))/(len(txt)-1)
def sat(u):return min(1,max(0,u))
def smooth(u): u=sat(u);return u*u*(3-2*u)
shade=Image.new('L',(1,720))
shade.putdata([round(255*smooth((i-522)/132)) for i in range(720)])
shade=shade.resize((1280,720))
base=Image.new("RGB",(1280,720),'#06101E')
def mark(f):
    n=min(75,10+f)
    src=Image.open(Path('../dxb-gece-uc-20s/work/mark')/f'{n:04d}.png').convert('RGB')
    plate=src.crop((0,64,1280,784))
    out=Image.composite(base,plate,shade)
    # Bronze lettering comes up as the voice completes the signature.
    mask=Image.new('L',(2560,1440));d=ImageDraw.Draw(mask)
    x=490; t=f/24
    for i,c in enumerate(txt):
        k=1-(1-sat((t-2.116-.004*i)/.44))**3
        d.text((round(x),round(1257+25*(1-k))),c,font=font,anchor='lm',fill=round(255*k))
        x+=widths[i]+gap
    mask=mask.resize(out.size,Image.Resampling.LANCZOS)
    out.paste('#f5d5a5',mask=mask)
    return out
if __name__=='__main__':
    for f in [0,20,36,60,95]:mark(f).save(f'title-{f}.jpg',quality=97)
