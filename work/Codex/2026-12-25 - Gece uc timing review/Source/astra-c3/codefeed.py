"""Orbis product page, filmed while the product component is written."""
import cairo as ca
from bisect import bisect_right
from pathlib import Path
out=Path('art')
out.mkdir(exist_ok=True)
src=['import { Lamp } from "./Orbis";','','export function Product() {','  return (','    <article>', '      <Lamp finish="brass" />','      <h1>Orbis</h1>', '      <p>Brass · 2700 K</p>', '      <button>', '        Add to cart', '      </button>', '    </article>', '  );', '}']
def color(h): c.set_source_rgb(*[int(h[i:i+2],16)/255 for i in [0,2,4]])
def rect(x,y,w,h,t):
    color(t); c.rectangle(x,y,w,h); c.fill()
def txt(x,y,text,t,size=27):
    color(t); c.move_to(x,y); c.set_font_size(size);c.show_text(text)
for f in range(248,339):
    a=ca.ImageSurface(ca.FORMAT_RGB24,900,620)
    c=ca.Context(a);c.select_font_face('DejaVu Sans Mono',0,0)
    rect(0,0,900,620,'101b25');rect(0,0,900,68,'1d2c37')
    txt(36,46,'Orbis.tsx','f0d7b1',30)
    # Match the keystrokes to the lamp, heading, spec and button cues.
    ends=[235,236,243,250,256,268,277,281,287,293,298,303,307,308]
    idx=bisect_right(ends,f)
    count=sum(map(len,src[:idx]))
    done=int(idx==len(src))
    if not done:count+=int(len(src[idx])*(f-ends[idx-1])/(ends[idx]-ends[idx-1]))
    for j,s in enumerate(src):
        y=114+j*36
        if count<=len(s):
            rect(0,y-27,900,34,'253746')
            rect(85+count*16.26,y-25,3,29,'ede8d0')
        txt(20,y,str(j+1).rjust(2),'76909f',23)
        txt(85,y,s[:count],('c9b9f4' if j in [0,2,3] else 'e9ce96' if j in (5,7,9) else '8ed9c1'))
        count-=len(s)
        if count<=0:break
    if done==1: txt(672,45,'✓  Ready','9bdac3',27)
    a.write_to_png(str(out/f'live-{f:04d}.png'))
# The first pass of the page shows its wireframe.
for f in range(254,269):
    a=ca.ImageSurface.create_from_png(str(Path('../astra-c2-en/art/web-0254.png')))
    c=ca.Context(a)
    c.select_font_face('Lato',0,0)
    rect(0,91,570,637,'e6dfd0')
    color('c8bda7')
    c.arc(282,351,188,0,6.284)
    c.set_line_width(3);c.stroke()
    c.arc(282,351,92,0,6.284);c.stroke()
    rect(143,591,280,4,'c8bda7')
    rect(281,539,4,52,'c8bda7')
    for j,w in enumerate([286,326,168]):rect(630,210+69*j,w,25,'ded7cb')
    rect(630,501,326,4,'d4c8b5')
    rect(630,501,35+19*(f-254),4,'376c62')
    a.write_to_png(str(out/f'build-{f:04d}.png'))
for f in range(269,289):
    a=ca.ImageSurface.create_from_png('art/build-0268.png')
    c=ca.Context(a)
    reveal=ca.ImageSurface.create_from_png(f'../astra-c2-en/art/web-{f:04d}.png')
    c.set_source_surface(reveal)
    c.rectangle(0,0,570,100+(f-268)*31.4)
    if f>=282:c.rectangle(570,0,510,728)
    c.fill()
    a.write_to_png(str(out/f'build-{f:04d}.png'))
