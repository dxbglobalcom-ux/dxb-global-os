from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import subprocess,sys
def get(path,n):
 return Image.frombytes('RGB',(480,270),subprocess.check_output(['ffmpeg','-loglevel','error','-ss',str(n/24),'-i',str(path),'-frames:v','1','-vf','scale=480:270','-pix_fmt','rgb24','-f','rawvideo','-']))
frames=[24,147,200,273,394,455,542,624,685,797,818,873,923,1040]
for j in range(0,len(frames),5):
 sheet=Image.new('RGB',(1440,270*min(5,len(frames)-j)))
 for i,n in enumerate(frames[j:j+5]):
  for k,path in enumerate(['../opus-c4/C4-EN-Breeze.mp4','../astra-c4-clay/Clay.mp4',sys.argv[1]]):
   if k==2 and Path(path).is_dir():
    f=Path(path)/f'{n:04}.jpg'
    if not f.exists():continue
    im=Image.open(f).resize((480,270))
   else:im=get(path,n)
   sheet.paste(im,(480*k,270*i))
 sheet.save(f'check{j}.jpg',quality=90)
