"""Measure the hero robot's actual world geometry against the keycaps, independent of the camera."""
from pathlib import Path
import bpy,sys
from mathutils import Vector
src=Path(__file__).with_name('floor.py')
# Build exactly the same room and animation as the first-floor render.
sys.argv=['blender','--','qa','197:360','--samples','9']
exec(compile(src.read_text().split('for f in frames:\n    target=')[0],str(src),'exec'))
hero,=[o for o in bpy.data.objects if "Crew type" in o.name and (o.location-Vector((0,9.54,40))).length<.001]
keys,=[o for o in bpy.data.objects if o.name.startswith("keyboard") and abs(o.data.vertices[0].co.x)<.3 and 9.8<o.data.vertices[0].co.y<10.1]
caps=[]
verts=keys.data.vertices
for i in range(0,len(verts),8):
    v=[keys.matrix_world@verts[i+j].co for j in range(8)]
    caps.append((min(q.x for q in v),max(q.x for q in v),min(q.y for q in v),max(q.y for q in v),max(q.z for q in v)))
digits=[o for o in hero.children_recursive if "Digit" in o.name]
assert len(digits)==8 and len(caps)==70
touches={o.name:[] for o in digits}
for frame in range(267,333):
    sc.frame_set(frame-18)
    for d in digits:
        v=[d.matrix_world@q.co for q in d.data.vertices]
        lowest=min(v,key=lambda q:q.z)
        distance=min((max(0,x0-lowest.x,lowest.x-x1)**2+max(0,y0-lowest.y,lowest.y-y1)**2+max(0,lowest.z-top)**2)**.5 for x0,x1,y0,y1,top in caps)
        touches[d.name].append((distance,lowest.z-caps[0][4]))
counts=[]
for name,distances in touches.items():
    near=[a<.001 for a,b in distances]
    count=sum(a and not b for a,b in zip(near,[False]+near))
    counts.append(count)
    print(name,count,"contacts within 1mm; height range (mm)",min(round(b*1000,2) for _,b in distances),max(round(b*1000,2) for _,b in distances))
print("Frame range 267-332; 8 fingers.",sum(counts),"distinct approaches over 2.75 seconds.")
assert sum(counts)>=12 and sum(n>0 for n in counts)>=5
