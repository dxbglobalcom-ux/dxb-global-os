from PIL import Image,ImageDraw
from pathlib import Path
import sys
fs=[int(n) for n in sys.argv[1].split(',')]
w=512;h=288;cols=3
out=Image.new('RGB',(cols*w,h*((len(fs)+cols-1)//cols)))
for i,n in enumerate(fs):
 f=Path('frames')/f'{n:04d}.png'
 im=Image.open(f).convert('RGB').resize((w,h),Image.Resampling.LANCZOS)
 ImageDraw.Draw(im).text((8,6),str(n),fill='white',stroke_width=1,stroke_fill='black')
 out.paste(im,((i%cols)*w,(i//cols)*h))
out.save('preview.jpg',quality=94)
