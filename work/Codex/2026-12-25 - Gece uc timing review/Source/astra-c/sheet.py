from PIL import Image,ImageDraw
from pathlib import Path
import sys
fs=sorted(Path(sys.argv[1]).glob('*.png'));w=int(sys.argv[2]) if len(sys.argv)>2 else 480
h=w*9//16;q=int(sys.argv[3]) if len(sys.argv)>3 else 3
if len(sys.argv)>4:fs=fs[::int(sys.argv[4])]
a=Image.new('RGB',(w*q,h*((len(fs)+q-1)//q)))
for i,p in enumerate(fs):
    b=Image.open(p).convert('RGB');b.thumbnail((w,h));ImageDraw.Draw(b).text((3,2),p.stem,fill='white',stroke_width=1,stroke_fill='black');a.paste(b,(i%q*w,i//q*h))
a.save('sheet.jpg',quality=93)
