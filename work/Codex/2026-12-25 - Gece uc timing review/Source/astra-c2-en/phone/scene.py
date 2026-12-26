import sys, json, math, random
from pathlib import Path
P = Path(__file__).resolve().parent; sys.path[:0] = ['/home/dxb/DxB Global OS/tools/motion-graphics/blender',str(P),str(P.parent.parent / 'dxb-gece-uc-20s/previs')]
import bpy, kit, times as plan, man
from man import Man, mat, breathe
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; opt = lambda k, d: type(d)(A[A.index(k) + 1]) if k in A else d
OUT = Path(A[0]); W, H = opt('--w', 1280), opt('--h', 720); SET = opt('--set', 'tower'); step = opt('--step', 1); fr = opt('--frames', '')
R = random.Random(7); kit.clear_scene(); sc = bpy.context.scene; r = sc.render; r.engine = 'BLENDER_EEVEE'; r.resolution_x, r.resolution_y, r.fps = W, H, 24; r.image_settings.file_format = 'PNG'
sc.eevee.taa_render_samples = opt('--samples', 6); r.image_settings.compression=8; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
C = bpy.context.collection
def mesh(name, V, F, m):
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.materials.append(m); o = bpy.data.objects.new(name, me); C.objects.link(o); return o
def boxes(name, L, m):   # many boxes in one mesh: (x, y, z, sx, sy, sz), x y centre, z bottom
    V, F = [], []
    for x, y, z, a, b, c in L:
        n = len(V); V += [(x + i * a / 2, y + j * b / 2, z + k * c) for k in (0, 1) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        F += [(n, n + 3, n + 2, n + 1), (n + 4, n + 5, n + 6, n + 7)] + [(n + i, n + (i + 1) % 4, n + 4 + (i + 1) % 4, n + 4 + i) for i in range(4)]
    return mesh(name, V, F, m)
def box(x, y, z, a, b, c, m, name='b'): return boxes(name, [(x, y, z, a, b, c)], m)
def lamp(kind, loc, power, col=(1, 1, 1), size=1, aim=None, shadow=True, sy=None):
    d = bpy.data.lights.new('l', kind); d.energy = power; d.color = col; d.use_shadow = shadow
    if kind == 'AREA': d.size = size; d.shape = 'RECTANGLE' if sy else 'SQUARE'; d.size_y = sy or size
    elif kind == 'SPOT': d.spot_size = math.radians(size); d.spot_blend = .6
    elif kind == 'POINT': d.shadow_soft_size = size
    o = bpy.data.objects.new('l', d); C.objects.link(o); o.location = loc
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
def show(o, a, b=99):   # visible only between two seconds
    for t, h in ((-1, True), (a, False), (b, True)): o.hide_render = h; o.keyframe_insert('hide_render', frame=t * 24)
def key(o, path, K, idx=-1, inter='BEZIER'):
    for t, v in K:
        if idx < 0: setattr(o, path, v)
        else: getattr(o, path)[idx] = v
        o.keyframe_insert(path, index=idx, frame=t * 24)
    for fc in kit._fcurves(o, path):
        for q in fc.keyframe_points: q.interpolation = inter; q.handle_left_type = q.handle_right_type = 'AUTO_CLAMPED'
WARM, COOL, COPPER, BLUE = (1, .80, .58), (.62, .78, 1), (1, .42, .10), (.10, .38, 1)
WALL, FLOOR, DARK, DESK, WHITE = mat('wall', (.30, .29, .28), .8), mat('floor', (.16, .14, .125), .35), mat('dark', (.02, .022, .026), .4), mat('desk', (.42, .30, .20), .5), mat('white', (.78, .78, .77), .6)
CLOTH = [((.12, .16, .25), (.10, .10, .12)), ((.45, .44, .42), (.12, .13, .17)), ((.17, .26, .22), (.16, .14, .12)), ((.40, .22, .16), (.09, .10, .13)), ((.60, .57, .50), (.17, .18, .22)), ((.09, .09, .10), (.20, .19, .18)), ((.25, .34, .46), (.11, .11, .12))]
SKIN = [(.62, .45, .36), (.50, .34, .25), (.68, .51, .42), (.36, .23, .16)]; HAIR = [(.03, .025, .02), (.09, .05, .03), (.20, .19, .18), (.015, .015, .015)]
def person(loc, rot, **k):
    n = len([o for o in C.objects if o.name.startswith('root')]); c = CLOTH[n % len(CLOTH)]
    return Man(loc, rot, h=R.uniform(1.70, 1.87), top=c[0], legs=c[1], skin=SKIN[n % 4], hair=HAIR[(n * 3 + 1) % 4], **k)
def chair(x, y, z, rot):
    o = boxes('chair', [(0, 0, .42, .48, .46, .06), (0, .22, .50, .44, .05, .50), (0, 0, .05, .06, .06, .38), (0, 0, .03, .52, .06, .04), (0, 0, .03, .06, .52, .04)], DARK); o.location = (x, y, z); o.rotation_euler.z = math.radians(rot)
def mark(cx,y,cz,w):
    s=w/23.84
    for d in json.load(open(P.parent.parent/'dxb-logo-cam/mark.json')):
        if d['kind'].endswith('core'):continue
        for offset,depth,color in [(0,.18,steel),(-.19,.027,(flame if d['kind']=='x' else ice))]:
            cu=bpy.data.curves.new('sign','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=depth;cu.bevel_depth=.018;cu.bevel_resolution=3
            for path in [d['ext']]+d['holes']:
                sp=cu.splines.new('POLY');sp.points.add(len(path)-1);sp.use_cyclic_u=True
                for p,(x,z) in zip(sp.points,path): p.co=(x*s,z*s,0,1)
            o=bpy.data.objects.new('letter',cu);C.objects.link(o);o.location=(cx,y+offset,cz);o.rotation_euler.x=math.pi/2;cu.materials.append(color)
def bevel(o,amt=.012):
    b=o.modifiers.new('edge','BEVEL');b.width=amt;b.segments=3;return o
def solid(name,x,y,z,profile,m):
    o=bpy.data.objects.new(name,man.lathe(name,profile,m,seg=64));C.objects.link(o);o.location=(x,y,z);return o
def rod(x,y,z,r,h,m):
    return solid('pillar',x,y,z,[(h,r*.96),(h-.005,r),(.005,r),(0,r*.96)],m)
def panel(name,x,y,z,w,h,lum=1.35):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(str(P/'art'/(name+'.png')))
    e=nt.nodes.new('ShaderNodeEmission');e.inputs[1].default_value=lum;nt.links.new(t.outputs[0],e.inputs[0]);nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs[0])
    o=mesh(name,[(x+i*w/2,y,z+j*h/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],[(0,1,2,3)],m)
    uv=o.data.uv_layers.new()
    for i,pt in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=pt
    return o
refresh=[]
exec((P/(SET+'.py')).read_text())
r=sc.render
L_ = [int(v) for v in fr.split(',')] if ',' in fr else None
a,b=(int(v) for v in fr.split('-')) if '-' in fr and not L_ else (int(fr),)*2 if fr and not L_ else (0,549)
OUT.mkdir(parents=True,exist_ok=True)
import subprocess,time
def heat():return int(subprocess.check_output(['nvidia-smi','--query-gpu=temperature.gpu','--format=csv,noheader,nounits']).decode().splitlines()[0])
for f in (L_ or range(a,b+1,step)):
    target=OUT/f'{f:04d}.png'
    if target.exists() and '--replace' not in A:continue
    if heat()>=78:
        print('Cooling at',f,flush=True)
        while heat()>66:time.sleep(3)
    for im,path,lo,hi in refresh:
        u=max(lo,min(hi,f));fn=str(P/"art"/(path+f"{u:04d}.png"))
        if im.filepath!=fn:im.filepath=fn;im.reload()
    sc.frame_set(f);r.filepath=str(target);bpy.ops.render.render(write_still=True)
print('RENDERED',a,b,flush=True)
