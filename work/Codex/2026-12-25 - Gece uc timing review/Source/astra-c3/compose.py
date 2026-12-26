"""Conform the animated tower to the existing C2 cut and keep its last shots and AAC."""
import math,subprocess,sys
from pathlib import Path
from PIL import Image,ImageChops,ImageDraw,ImageFilter,ImageFont
src=Path('../astra-c2-en/C2-EN-Breeze.mp4')
ff=['ffmpeg','-nostdin','-v','error','-xerror','-y']
def run(*a):subprocess.run(ff+list(a),check=True)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
original=Path('../astra-c2-en/edit.py').read_text()
exec('def bloom('+original.split('def bloom(')[1].split('def read(')[0])
def frame(i):
    im=bloom(Image.open(f'frames/{i:04d}.png').convert('RGB'))
    if i<12:im=im.point(lambda v:round(v*(.16+.84*math.sin(math.pi*i/24))))
    ImageDraw.Draw(im,'RGBA').text((24,23),'P R E V I S',font=font,fill=(245,244,241,165),stroke_width=1,stroke_fill=(0,0,0,72))
    return im.tobytes()
def encode():
    proc=subprocess.Popen(ff+['-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','24','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-c:v','libx264','-threads','6','-crf','15','-g','1','-bf','0','-refs','1','-preset','fast','qa/tower.mp4'],stdin=subprocess.PIPE)
    try:
        for i in range(568):proc.stdin.write(frame(i))
    finally:proc.stdin.close()
    if proc.wait():raise RuntimeError('Tower encode failed')
def attach():
    run('-ss',f'{568/24:.9f}','-i',src,'-map','0:v:0','-c','copy','qa/dawn.mp4')
    Path('qa/sequence.txt').write_text("file 'tower.mp4'\nduration 23.666666667\nfile 'dawn.mp4'\n")
    run('-f','concat','-safe','1','-i','qa/sequence.txt','-i',src,'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart','C3-EN-Breeze.mp4')
if __name__=='__main__':
    if 'join' not in sys.argv:encode()
    attach()
