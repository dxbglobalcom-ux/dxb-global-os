from pathlib import Path
from PIL import Image,ImageDraw
import subprocess,io
f=[546,549,550,614,615,625,626,697,698,699,700,721,747,767]
m=Image.new('RGB',(1408,198*7))
for index,tag in enumerate('AB'):
    for idx,j in enumerate(f):
        i=idx+index*len(f)
        im=Image.open(io.BytesIO(subprocess.check_output(['ffmpeg','-loglevel','error','-ss',str(j/24),'-i',f'{tag}.mp4','-frames:v','1','-vf','scale=352:198','-f','image2pipe','-c:v','png','-']))).convert('RGB')
        ImageDraw.Draw(im).text((170,6),tag+str(j),stroke_width=1,fill='white',stroke_fill='black')
        m.paste(im,(i%4*352,i//4*198))
m.save('endcheck.jpg',quality=94)
