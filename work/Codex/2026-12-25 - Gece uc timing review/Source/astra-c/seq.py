from PIL import Image,ImageDraw
from pathlib import Path
import sys
a,b,s=map(int,sys.argv[1:4]);ids=list(range(a,b+1,s));w,h,q=400,225,4
m=Image.new('RGB',(w*q,h*((len(ids)+q-1)//q)))
for i,j in enumerate(ids):
    pic=Image.open(Path('frames')/f'{j:04d}.png').convert('RGB').resize((w,h),Image.Resampling.LANCZOS)
    ImageDraw.Draw(pic).text((2,2),str(j),stroke_width=1,fill='white',stroke_fill='black')
    m.paste(pic,(w*(i%q),h*(i//q)))
m.save(f'seq-{a}.jpg',quality=93)
