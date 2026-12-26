from pathlib import Path
import math
ranges=[(0,99),(100,199),(200,351),(352,503),(504,671),(672,807)]
errs=[]
for start,end in ranges:
 d=[list(map(float,l.split())) for l in Path(f'final/camera-{start}.txt').read_text().splitlines() if start<=int(l.split()[0])<=end]
 assert [r[0] for r in d]==list(range(start,end+1))
 errs.extend([r[-3:] for r in d])
print(len(errs),'Camera maximum differences (location, angle radians, lens mm):',list(map(max,zip(*errs))))
assert all(x<1e-4 and y<.001 and z<1e-4 for x,y,z in errs)
