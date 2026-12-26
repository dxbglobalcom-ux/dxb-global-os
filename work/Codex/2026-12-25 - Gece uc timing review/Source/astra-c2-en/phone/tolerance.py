from PIL import Image,ImageChops
from pathlib import Path
bounds=[]
for i in range(650,744):
    path=Path(f'frames/{i:04d}.png')
    old=Image.open(Path('../../astra-phone')/path).convert('RGB')
    new=Image.open(path).convert('RGB')
    d=ImageChops.difference(old,new)
    box=d.point(lambda v: 255 if v>3 else 0).getbbox()
    assert box is not None
    bounds.append(box)
print('Pixels varying between English and Turkish, union',tuple(f(a) for f,a in zip((min,min,max,max),zip(*bounds))))
for i in [650,660,679,702,743]:print(i,bounds[i-650])
