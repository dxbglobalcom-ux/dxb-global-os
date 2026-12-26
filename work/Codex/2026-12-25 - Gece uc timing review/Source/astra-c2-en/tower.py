exec((P/'city.py').read_text())
exec((P/'studio.py').read_text())
# Real texture feeds are synchronized to the camera clock.
def portal(name,x,y,z,w,h,lum=1.35,lo=None,hi=None,back=True):
    if back:
        bevel(box(x,y+.109,z-h*.5-.057,w+.12,.20,h+.114,steel),.046)
        bevel(box(x,y+.026,z-h*.5-.035,w+.07,.04,h+.07,DARK),.018)
    path=('../feed/' if name=='feed' else name+'-') if lo is not None else name
    q=panel(path+f'{lo:04d}' if lo is not None else path,x,y,z,w,h,lum)
    if lo is not None:
        t=next(n for n in q.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE')
        refresh.append((t.image,path,lo,hi))
    return q
def sign(heading,x,y,z,sz):
    cu=bpy.data.curves.new('sign','FONT');cu.body='DxB   /   '+heading;cu.align_x='CENTER';cu.size=sz;cu.extrude=.01;cu.bevel_depth=.0018
    cu.font=bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')
    o=bpy.data.objects.new('office',cu);C.objects.link(o);o.rotation_euler.x=math.pi/2;o.location=(x,y,z);cu.materials.append(mat('name',(1,.6,.28),emit=2.0))
    bevel(box(x,y+.084,z-.081,3.54,.085,.38,DARK),.023)
for n in [8,9,10,11]:
    z=Z(n)
    box(0,13,z,20,.17,4.61,[wall,glazing,DARK,wall][n-8])
    boxes('fins',[(i*.146,12.85,z,.06,.17,4.51) for i in range(-65,66) if abs(i)>13],wood if n!=9 else steel)
    box(0,5.475,z-.36,33,.08,.36,steel)
    box(0,5.42,z-.16,33,.047,.044,line)
    box(0,7.83,z+4.47,22,.135,.08,ribbon)
    lamp('AREA',(0,7.1,z+4.34),470 if n!=10 else 90,WARM if n!=9 else COOL,7,(0,9,z),True,2)
    for s in [-1,1]:
        box(s*4.29,9.21,z,.064,.11,4.56,line)
        lamp('POINT',(s*4,10,z+2),190,WARM if n!=9 else COOL,1,shadow=False)
        for k in range(3):
            x=s*(4.7+k*1.21)
            bevel(box(x,9.72,z+.05,1.095,1.2,3.83,steel),.055)
            boxes('blades',[(x,9.085,z+.31+j*.18,.95,.13,.134) for j in range(18)],DARK)
            boxes('activity',[(x+.31,9.007,z+.33+j*.18,.111,.023,.025) for j in range(18) if (j+k)%3],line)
        if n!=10:
            branch(s*4.1,7.6,z)
            box(s*3.1,9.41 if n==11 else 8.64,z,.053,.085,3.68,gold)
            for x in [s*.98,s*2.35]:
                box(x,9.37 if n==11 else 8.76,z,.107,.081,3.55,steel)
            bevel(box(s*2.05,8.3,z+.322,4.1,1.05,.17,wood),.042)
            box(s*2.05,7.76,z+.374,4.08,.025,.025,line)
            for k in range(3):
                x=s*(1.6+k*1.02)
                bevel(box(x,8.24,z+.02,.91,.91,.29,DARK),.02)
                boxes('server',[(x-.24+j*.042,7.77,z+.08,.013,.012,.17) for j in range(12)],steel)
    if n==8:
        sign('DESIGN',0,8.38,z+3.46,.335)
        portal('design',0,8.24,z+1.995,4.26,2.556,1.2,165,251)
        for j,s in enumerate([-1,1]):portal('detail'+str(j),s*3.12,8.39,z+1.954,1.57,2.26,1.5,165,251)
    if n==9:
        sign('SOFTWARE',0,8.38,z+3.45,.335)
        portal('web',-.65,8.24,z+1.95,3.25,2.19,1.24,254,338)
        portal('phone',1.80,8.11,z+1.94,1.17,2.19,1.24,254,338)
        for j,s in enumerate([-1,1]):portal('code'+str(j),s*3.34,8.51,z+1.94,1.39,1.89,2,254,338)
    if n==10:
        sign('FILM',0,9.9,z+3.598,.37)
        for j,s in enumerate([-1,1]):
            x=2.716*s
            rod(x,9.17,z+.02,.053,2.27,steel)
            rod(x,9.17,z+.05,.41,.076,DARK)
            portal(['edit','feed'][j],x,9.01,z+1.944,3.17,1.783,1.54,336,451)
            box(x,8.976,z+.945,3.18,.023,.033,line)
        portal('feed',0,-.268,.365,.424,.239,1.4,336,451,False).parent=head
    if n==11:
        sign('E-COMMERCE',0,9.16,z+3.97,.31)
        portal('map',0,9.05,z+2.848,6.65,1.97,1.67,439,549)
        for j in range(3):
            x=(j-1)*2.12
            q=portal('shop'+str(j),x,8.14,z+1.096,1.99,1.05,1.63)
            show(q,18.86+j*.37)
            rod(x,8.29,z+.41,.058,.27,steel)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); C.objects.link(cam); sc.camera = cam; cam.data.lens = 26
cam.data.lens = 31; cam.data.clip_end = 5000; cam.data.clip_start = .05; aim = bpy.data.objects.new('aim', None); C.objects.link(aim); tc = cam.constraints.new('TRACK_TO'); tc.target = aim; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
E = lambda n: Z(n) + 2.15
import numpy as np
def smooth(K, t):       # a gliding curve through the keys, no stop and no jerk
    T = [k[0] for k in K]; Y = np.array([k[1] for k in K], float); m = np.zeros_like(Y); h = np.diff(T); d = np.diff(Y, axis=0) / h[:, None]
    for i in range(1, len(T) - 1): s_ = np.sign(d[i - 1]) == np.sign(d[i]); m[i] = np.where(s_, 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / np.where(d[i - 1] == 0, 1e-9, d[i - 1]) + (h[i] + 2 * h[i - 1]) / np.where(d[i] == 0, 1e-9, d[i])), 0)
    m[0], m[-1] = d[0] * .8, d[-1]; i = min(max(0, sum(q <= t for q in T) - 1), len(T) - 2); u = (t - T[i]) / h[i]; u = min(max(u, 0), 1)
    return (2 * u**3 - 3 * u**2 + 1) * Y[i] + (u**3 - 2 * u**2 + u) * h[i] * m[i] + (3 * u**2 - 2 * u**3) * Y[i + 1] + (u**3 - u**2) * h[i] * m[i + 1]
# One continuous physical move, accelerating gently through open sections of the atrium.
CAMK=[(0,(109,-277,116)),(2.6,(62,-174,95)),(4.5,(28,-92,71)),(6.2,(7,-29,52)),(7.5,(.66,-.94,42.85)),(8.35,(.42,1.31,42.12)),(9.78,(-.33,1.82,42.23)),(11.53,(-.57,1.67,46.94)),(13.45,(.34,1.80,47.35)),(15.09,(.62,1.67,51.83)),(17.59,(-.36,1.79,52.74)),(19.28,(-.76,1.55,57.18)),(21.3,(.21,2.04,57.02)),(22.94,(.41,2.03,57.44))]
AIMK=[(0,(-11,5,55)),(2.6,(-3,3,61)),(4.5,(0,3,70)),(6.2,(0,5,48)),(7.5,(0,8,41.87)),(9.78,(0,8,41.83)),(11.53,(0,8,46.98)),(13.45,(0,8,47.03)),(15.09,(0,8,51.63)),(17.59,(0,8,51.69)),(19.28,(0,8,57.1)),(21.3,(0,8,57.11)),(22.94,(0,8,57.1))]
key(cam.data,'lens',[(0,34),(3,34),(6.6,28),(8.88,26),(10.7,24),(12.48,26),(14.6,24),(17.65,24),(19.52,28),(22.94,29)])
CAMK.insert(0,(-.75,(120,-301,121)));AIMK.insert(0,(-.75,(-13,5,54)))
for f in range(-18,551):
    cam.location=smooth(CAMK,f/24);aim.location=smooth(AIMK,f/24);cam.keyframe_insert('location',frame=f);aim.keyframe_insert('location',frame=f)
