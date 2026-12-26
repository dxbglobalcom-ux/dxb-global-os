from PIL import Image
import subprocess as s
t=Image.new('RGB',(800,8*225))
for i,f in enumerate([808,855,856,889,890,943,984,1079]):
 d=s.check_output(['ffmpeg','-loglevel','error','-ss',str(f/24),'-i','../../opus-c4/C4-EN-Breeze.mp4','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'])
 t.paste(Image.frombytes('RGB',(1280,720),d).resize((400,225)),(0,225*i))
 t.paste(Image.open(f'{f:04d}.jpg').resize((400,225)),(400,225*i))
t.save('compare.jpg',quality=95)
for f in range(808,1080):
 im=Image.open(f'{f:04d}.jpg')
 assert im.size==(1280,720); im.verify()
