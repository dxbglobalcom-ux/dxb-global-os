"""Has the writing mark left the place behind the last letter? From pictures alone. Squares of 4 x 4 screen pixels, 32 levels, as `scene`'s."""
from PIL import Image, ImageChops
S=4; T=[255 if v>=32 else 0 for v in range(256)]
def news(a,b,box=None):
    d=ImageChops.difference(a,b).point(T)
    if box: m=Image.new("L",d.size); m.paste(d.crop(box),box[:2]); d=m
    return d
def patches(mask,gap=3):
    px=mask.load(); bb=mask.getbbox()
    if not bb: return []
    left={(x,y) for x in range(bb[0],bb[2]) for y in range(bb[1],bb[3]) if px[x,y]}; out=[]
    while left:
        p=[left.pop()]
        for x,y in p:
            n={(x+i,y+j) for i in range(-gap,gap+1) for j in range(-gap,gap+1)}&left; left-=n; p.extend(n)
        xs,ys=zip(*p); out.append((min(xs),min(ys),max(xs)+1,max(ys)+1))
    return sorted(out)
def near(a,b,g=4): return a[0]-g<b[2] and b[0]-g<a[2] and a[1]-g<b[3] and b[1]-g<a[3]
