"""C4: three double-height lofts inside the film's own tower. Frame numbers are film frames, 24 fps.
blender -b --factory-startup --python-exit-code 1 --python tower.py -- OUTDIR 0:120 [--samples 16] [--w 1280 --h 720] [--replace] [--feed]"""
from pathlib import Path
import sys, math, time, subprocess
sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent
OLD = ROOT.parent / 'astra-c2-en'
sys.path[:0] = [str(ROOT), str(OLD)]
def source(n): return (OLD / n).read_text()
exec(source('scene.py').split('refresh=[]')[0])
import numpy as np
from crew import Bot, typist, walk, lean, present, tablet, console, carry_box, ease
import lamp as product
FEED = '--feed' in A
spec = A[1]
frames = list(range(int(spec.split(':')[0]), int(spec.split(':')[1]) + 1)) if ':' in spec else [int(v) for v in spec.split(',')]
F0, F1 = (min(frames) - 4) // 12 * 12, max(frames) + 14
OUT.mkdir(exist_ok=True, parents=True)
EXT = any(f < 200 for f in frames)
needA = any(f < 540 for f in frames) and not FEED
needB = EXT or any(504 <= f < 672 for f in frames)
needC = EXT or any(f >= 672 for f in frames)

# ---------------------------------------------------------------- renderer
r.image_settings.color_mode = 'RGB'; r.film_transparent = False; sc.frame_end = 1080
ev = sc.eevee; ev.taa_render_samples = opt('--samples', 32); ev.use_raytracing = True; ev.shadow_pool_size = '1024'
ro = ev.ray_tracing_options; ro.resolution_scale = '2'; ro.trace_max_roughness = .42; ro.screen_trace_quality = .4; ro.screen_trace_thickness = .25
ev.use_fast_gi = True; ev.fast_gi_distance = 6; ev.fast_gi_quality = .35; ev.clamp_surface_indirect = 4
r.use_motion_blur = True; r.motion_blur_shutter = .22; ev.motion_blur_steps = 1
sc.view_settings.exposure = 0

# ---------------------------------------------------------------- the tower, three lofts cut into it
city = source('city.py')
def swap(a, b):
    global city
    assert city.count(a) == 1, (city.count(a), a); city = city.replace(a, b)
GAP = '(9,11,13)'
swap("boxes('edge',[(k*16.7,12,Z(n)-.46,.83,24,.50) for n in range(1,21)],steel)", f"boxes('edge',[(k*16.7,12,Z(n)-.46,.83,24,.50) for n in range(1,21) if n not in {GAP}],steel)")
swap("box(0,24,0,34,.5,100,WALL)", "box(0,24,0,34,.5,39.6,WALL);box(0,24,70,34,.5,30,WALL)")
swap(",34,.32,.4) for n in range(1,21)]", f",34,.32,.4) for n in range(1,21) if n not in {GAP}]")
swap("34,.05,.04) for n in range(1,21)]", f"34,.05,.04) for n in range(1,21) if n not in {GAP}]")
swap("34,18.5,.38) for n in range(21)]", f"34,18.5,.38) for n in range(21) if n not in {GAP}]")
swap("boxes('upright',[(x,7,0,.48,.55,100) for x in (-11,-5.7,5.7,11)],steel)", "boxes('upright',[(x,7,q,.48,.55,h) for x in (-11,-5.7,5.7,11) for q,h in ((0,39.6),(70,30))],steel)")
# storeys 11-13 are gone, but their dice are still thrown so every window above keeps its place
swap("    if n in [8,9,10,11]:continue\n", "    if n in [8,9,10]:continue\n    if n in [11,12,13]:\n        for k in range(-3,4):\n            if k==0 or R.random()>.31:R.randrange(2);R.uniform(.24,.89)\n        continue\n")
exec(city if not FEED else city.split('# --- the sleeping city')[0] + city.split('# Architectural miniature: dark glass, bronze fins, illuminated reveals.')[1].split("citylights=")[0] + "\ncitylights=[mat('l'+str(k),t,emit=.8+.42*k) for k,t in enumerate([(.13,.24,.43),(.52,.38,.24),(.64,.42,.27),(.84,.50,.23)])]\n")
rng = random.Random(44)

# ---------------------------------------------------------------- finishes
def pb(name, col, rough, metal=0, coat=0, emit=0, ecol=None): return product.principled('C4 ' + name, col, rough, metal, coat, emit, ecol)
def stone_mat(name, a, b_, rough, scale=.55, coat=0):
    m = pb(name, a, rough, 0, coat); nt = m.node_tree
    if nt.nodes.get('Noise Texture'): return m
    g = nt.nodes.new('ShaderNodeNewGeometry'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 7; n.inputs['Distortion'].default_value = 1.4
    k = nt.nodes.new('ShaderNodeValToRGB'); k.color_ramp.elements[0].position = .34; k.color_ramp.elements[1].position = .68; k.color_ramp.elements[0].color = (*a, 1); k.color_ramp.elements[1].color = (*b_, 1)
    nt.links.new(g.outputs['Position'], n.inputs['Vector']); nt.links.new(n.outputs[0], k.inputs[0]); nt.links.new(k.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color']); return m
STONE = stone_mat('pale stone', (.40, .37, .33), (.52, .49, .445), .23, .42)
STONE2 = stone_mat('honed stone', (.50, .465, .41), (.62, .585, .53), .38, 1.4)
DARKST = stone_mat('midnight stone', (.030, .036, .046), (.055, .062, .074), .16, .7)
WAL = stone_mat('walnut', (.150, .070, .034), (.235, .118, .060), .42, 1.1)
CHAMP = pb('champagne', (.70, .53, .35), .27, .92)
SATIN = pb('champagne satin', (.56, .43, .30), .40, .80)
BRASS = pb('brass', (.80, .47, .19), .19, 1)
GRAPH = pb('graphite', (.030, .034, .040), .34, .45)
SOFT = pb('charcoal felt', (.028, .030, .034), .85)
TITAN = pb('titanium', (.50, .51, .53), .27, .85)
PORC = pb('porcelain', (.74, .72, .67), .25, 0, .4)
JOINT = pb('joint', (.16, .145, .13), .6)
WLINE = pb('warm line', (1, .72, .44), .5, emit=7, ecol=(1, .70, .40))
WPAN = pb('warm panel', (1, .86, .68), .5, emit=5.5, ecol=(1, .84, .64))
CLINE = pb('cool line', (.6, .8, 1), .5, emit=5, ecol=(.55, .77, 1))
LEAF = pb('leaf', (.040, .115, .050), .45)
RED = pb('tally', (1, .06, .03), .5, emit=6)
OPAL = pb('opal', (1, .80, .54), .3, emit=5, ecol=(1, .70, .38))

# ---------------------------------------------------------------- shapes
def empty(x=0, y=0, z=0, yaw=0, parent=None):
    e = bpy.data.objects.new('node', None); C.objects.link(e); e.location = (x, y, z); e.rotation_euler.z = yaw; e.parent = parent; return e
def add(o, parent): o.parent = parent; return o
def slab(name, poly, z, h, m, bev=0):
    n = len(poly); V = [(x, y, z) for x, y in poly] + [(x, y, z + h) for x, y in poly]
    o = mesh(name, V, [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m)
    return bevel(o, bev) if bev else o
def arc(cx, cy, r0, r1, a0, a1, z, h, m, seg=48, bev=0, parent=None):
    """Ring sector. Angles in degrees from +Y, clockwise seen from above."""
    P_ = [(cx + r1 * math.sin(math.radians(a0 + (a1 - a0) * i / seg)), cy + r1 * math.cos(math.radians(a0 + (a1 - a0) * i / seg))) for i in range(seg + 1)]
    P_ += [(cx + r0 * math.sin(math.radians(a1 - (a1 - a0) * i / seg)), cy + r0 * math.cos(math.radians(a1 - (a1 - a0) * i / seg))) for i in range(seg + 1)]
    n = len(P_); half = seg + 1; P_ = P_[::-1]
    V = [(x, y, z) for x, y in P_] + [(x, y, z + h) for x, y in P_]; F = []
    for i in range(seg):
        a, b_, c_, d = i, i + 1, n - 2 - i, n - 1 - i
        F += [(d, c_, b_, a), (n + a, n + b_, n + c_, n + d)]
    F += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    o = mesh('arc', V, F, m)
    if bev: bevel(o, bev)
    if parent: o.parent = parent
    return o
def tube(pts, rad, m, closed=False, res=3, name='tube'):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = rad; cu.bevel_resolution = res; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = closed
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    cu.materials.append(m); o = bpy.data.objects.new(name, cu); C.objects.link(o); return o
def hoop(cx, cy, cz, rad, thick, m, axis='z', seg=128):
    A_ = [2 * math.pi * i / seg for i in range(seg)]
    return tube([(cx + rad * math.cos(a), cy + (rad * math.sin(a) if axis == 'z' else 0), cz + (rad * math.sin(a) if axis == 'y' else 0)) for a in A_], thick, m, True)
def oval(x, y, z, a, b_, h, m, taper=1.0, edge=.02, n=2.6, seg=96):
    """Superelliptic solid: a sculpted table top or plinth."""
    rows = [(0, taper * .985), (edge, taper), (h - edge, 1), (h - edge * .3, 1 - edge * .35 / a), (h, 1 - edge / a)]
    V = []; p_ = lambda q: math.copysign(abs(q) ** (2 / n), q)
    for dz, k in rows: V += [(x + a * k * p_(math.cos(2 * math.pi * i / seg)), y + b_ * k * p_(math.sin(2 * math.pi * i / seg)), z + dz) for i in range(seg)]
    F = [(j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i) for j in range(len(rows) - 1) for i in range(seg)] + [tuple(reversed(range(seg))), tuple(range((len(rows) - 1) * seg, len(rows) * seg))]
    o = mesh('oval', V, F, m); o.data.polygons.foreach_set('use_smooth', [True] * (len(F) - 2) + [False] * 2); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = .6; return o
def cyl(x, y, z, rad, h, m, seg=32): return product.turned('cyl', [(z, rad * .97), (z + min(.006, h * .2), rad), (z + h - min(.006, h * .2), rad), (z + h, rad * .97)], m, seg) if not (x or y) else _at(product.turned('cyl', [(0, rad * .97), (min(.006, h * .2), rad), (h - min(.006, h * .2), rad), (h, rad * .97)], m, seg), x, y, z)
def _at(o, x, y, z): o.location = (x, y, z); return o
def rod2(p, q, rad, m): return tube([p, q], rad, m, res=2)
def label(text, x, y, z, size, m, yaw=0, font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', align='CENTER', parent=None):
    cu = bpy.data.curves.new('type', 'FONT'); cu.body = text; cu.align_x = align; cu.align_y = 'CENTER'; cu.size = size; cu.extrude = .006; cu.font = bpy.data.fonts.load(font, check_existing=True)
    o = bpy.data.objects.new('type', cu); C.objects.link(o); o.rotation_euler = (math.pi / 2, 0, yaw); o.location = (x, y, z); cu.materials.append(m); o.parent = parent; return o

refresh = []
SEQ = {'code': (372, 460), 'page': (372, 460), 'order': (751, 761), 'edit': (504, 672), 'rig': (504, 672), 'feed': (504, 672)}
def screen(name, x, y, z, w, h, lum=1.2, yaw=0, tilt=0, parent=None, frame=True, flat=False):
    def file(f):
        if name not in SEQ: return ROOT / 'art' / f'{name}.png'
        a_, b_ = SEQ[name]; return ROOT / ('feed' if name == 'feed' else 'art') / (f'{max(a_, min(b_, f)):04d}.png' if name == 'feed' else f'{name}-{max(a_, min(b_, f)):04d}.png')
    m = bpy.data.materials.get('scr ' + name)
    if m is None:
        m = bpy.data.materials.new('scr ' + name); m.use_nodes = True; nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(str(file(frames[0]) if file(frames[0]).exists() else ROOT / 'art/photo.png'), check_existing=False); t.extension = 'EXTEND'
        e = nt.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = lum; gl = nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .12; gl.inputs['Color'].default_value = (.004, .004, .004, 1) if name in ('order', 'page', 'shop0', 'shop1', 'shop2') else (.045, .05, .055, 1); ad = nt.nodes.new('ShaderNodeAddShader')
        nt.links.new(t.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], ad.inputs[0]); nt.links.new(gl.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], nt.nodes['Material Output'].inputs[0])
        if name in SEQ: refresh.append((t.image, file))
    o = mesh('scr ' + name, [(i * w / 2, 0, j * h / 2) for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]], [(0, 1, 2, 3)], m)
    o.location = (x, y, z); o.rotation_euler = (-math.pi / 2 if flat else tilt, 0, yaw); o.parent = parent
    uv = o.data.uv_layers.new()
    for i, pt in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = pt
    if frame:
        b_ = .010 if w < 1.6 else .035
        bevel(box(0, .017 + b_, -h / 2 - b_, w + 2 * b_, .028 + b_, h + 2 * b_, GRAPH), .006).parent = o
        box(0, .034 + 2 * b_, -h / 2 + h * .1, w * .8, .012, h * .8, CHAMP).parent = o
    return o
def pendant(x, y, z, length, top, axis='x', w=.075, power=0, col=WARM, size=1.2, m=WPAN, shadow=True):
    a_, b_ = (length, w) if axis == 'x' else (w, length)
    box(x, y, z, a_, b_, .075, GRAPH); box(x, y, z - .012, a_ - .02, b_ - .016, .012, m)
    for s in (-.42, .42):
        px, py = (x + s * length, y) if axis == 'x' else (x, y + s * length); box(px, py, z + .07, .012, .012, top - z - .07, TITAN)
    if power:
        l = lamp('AREA', (x, y, z - .05), power, col, length if axis == 'x' else size, None, shadow, size if axis == 'x' else length); return l
def tree(x, y, z, h, seed):
    """A fine-leaved indoor tree in a stone bowl."""
    q = random.Random(seed); oval(x, y, z, .62, .62, .46, STONE2, .72, .03, 2)
    top = []; leaves = []
    for k in range(3):
        a = q.uniform(0, 6.28); pts = []
        for i in range(9): u = i / 8; pts.append((x + .30 * h * .5 * u ** 1.6 * math.cos(a) + .05 * math.sin(u * 5 + k), y + .30 * h * .5 * u ** 1.6 * math.sin(a), z + .42 + u * h * .72))
        tube(pts, .028 - .005 * k, WAL); top += pts[4:]
        for p in pts[4:]:
            for j in range(3):
                b_ = q.uniform(0, 6.28); e = (p[0] + .62 * math.cos(b_) * q.uniform(.4, 1), p[1] + .62 * math.sin(b_) * q.uniform(.4, 1), p[2] + q.uniform(.1, .55)); tube([p, e], .008, WAL, res=1); top.append(e)
    V, F = [], []
    for p in top:
        for j in range(26):
            d = Vector((q.gauss(0, 1), q.gauss(0, 1), q.gauss(0, .7))).normalized(); c0 = Vector(p) + d * q.uniform(.05, .42); u = d.cross(Vector((q.random(), q.random(), 1))).normalized(); v = (d + Vector((0, 0, -.35))).normalized(); s = q.uniform(.055, .10); n = len(V)
            V += [tuple(c0), tuple(c0 + v * s * .8 + u * s * .42), tuple(c0 + v * s * 1.8), tuple(c0 + v * s * .8 - u * s * .42)]; F.append((n, n + 1, n + 2, n + 3))
    mesh('leaves', V, F, LEAF)

HW, YR = 16.2, 36.0
def half(y): return HW if y <= 24 else HW + (13 - HW) * (y - 24) / (YR - 24)
def shell(z, floor=STONE, module=(2.4, 2.4)):
    """Floor out to the glazed prow, dark ceiling, city glass."""
    slab('floor A', [(-HW, 5.5), (HW, 5.5), (HW, 24), (-HW, 24)], z, .012, floor); slab('floor B', [(-HW, 24), (HW, 24), (13, YR), (-13, YR)], z - .3, .312, floor)
    if module:
        mx, my = module; J_ = []
        for i in range(-7, 8): J_.append((i * mx, 5.5 + 15.25, z + .0125, .010, 30.4, .001)) if abs(i * mx) < 13 else J_.append((i * mx, 14.8, z + .0125, .010, 18.5, .001))
        for j in range(1, 13): y = 5.5 + j * my; J_.append((0, y, z + .0125, 2 * half(y) - .1, .010, .001))
        boxes('joints', J_, JOINT)
    slab('ceiling', [(-HW, 5.5), (HW, 5.5), (HW, 24), (13, YR), (-13, YR), (-HW, 24)], z + 9.55, .06, SOFT)
    box(0, 5.43, z - .37, 33.2, .14, .38, GRAPH); box(0, 5.345, z - .20, 33, .03, .045, WLINE)                       # the lit edge the lift passes
    boxes('mull', [(-13 + 26 * i / 10, YR, z, .06, .16, 9.55) for i in range(11)], GRAPH); boxes('rail', [(0, YR, z + h, 26, .10, .06) for h in (.02, 3.2, 6.4)], GRAPH)
    for s in (-1, 1):
        for i in range(5): u = i / 5; box(s * (HW - 3.2 * u), 24 + 12 * u, z, .10, .10, 9.55, GRAPH)
        for h in (.02, 3.2, 6.4): rod2((s * HW, 24, z + h), (s * 13, YR, z + h), .035, GRAPH)

# skyline beyond the prow: only the interiors ever look this way
if not FEED:
    sky = []; lit = [[], [], [], []]
    for i in range(120):
        a = rng.uniform(-1.2, 1.2); d = 150 + 620 * rng.random() ** .8; x, y = d * math.sin(a), 30 + d * math.cos(a); w_ = rng.uniform(16, 34); h = rng.uniform(38, 66) + d * rng.uniform(.0, .17)
        sky.append((x, y, 0, w_, w_, h))
        for q in range(int(h / 3.6)):
            if q * 3.6 < 24: continue
            row = rng.random()
            for k in range(int(w_ / 2.2)):
                if rng.random() < (.62 if row < .12 else .20): lit[rng.randrange(4)].append((x - w_ / 2 + 1.1 + k * 2.2, y - w_ / 2 - .06, q * 3.6, 1.25, .1, 1.15))
    far = [boxes('skyline', sky, CITY)] + [boxes('skylights', L_, citylights[i]) for i, L_ in enumerate(lit)]
    for o in far:
        for f_, h in ((0, True), (176, False)): o.hide_render = h; o.keyframe_insert('hide_render', frame=f_)

def keyed(ob, path, K, idx=-1):   # film frames, eased
    for f_, v in K:
        if idx < 0: setattr(ob, path, v)
        else: getattr(ob, path)[idx] = v
        ob.keyframe_insert(path, index=idx, frame=f_)

exec((ROOT / 'rooms.py').read_text())
if needA: loft_a()
if needB: loft_b()
if needC: loft_c()

# ---------------------------------------------------------------- camera
cam = bpy.data.objects.new('dolly', bpy.data.cameras.new('lens')); C.objects.link(cam); sc.camera = cam; cam.data.clip_start = .03; cam.data.clip_end = 4000; cam.data.sensor_width = 36
old = source('tower.py'); exec('def smooth(' + old.split('def smooth(')[1].split('# One continuous')[0]); exec('CAMK=' + old.split('CAMK=')[1].split('for f in range(-18')[0])
OLDLENS = [(q.co.x, q.co.y) for fc in kit._fcurves(cam.data, 'lens') for q in fc.keyframe_points]; cam.data.animation_data_clear()
def spline(K, f):   # natural cubic through the keys: no kink in speed anywhere
    T_ = np.array([k[0] for k in K], float); Y = np.array([k[1] for k in K], float); n = len(T_); h = np.diff(T_); M = np.eye(n); Rr = np.zeros_like(Y)
    for i in range(1, n - 1): M[i, i - 1:i + 2] = h[i - 1], 2 * (h[i - 1] + h[i]), h[i]; Rr[i] = 6 * ((Y[i + 1] - Y[i]) / h[i] - (Y[i] - Y[i - 1]) / h[i - 1])
    m2 = np.linalg.solve(M, Rr); f = min(max(f, T_[0]), T_[-1]); i = min(int(np.searchsorted(T_, f, 'right')) - 1, n - 2); i = max(i, 0); a_, b_ = (T_[i + 1] - f) / h[i], (f - T_[i]) / h[i]
    return a_ * Y[i] + b_ * Y[i + 1] + ((a_ ** 3 - a_) * m2[i] + (b_ ** 3 - b_) * m2[i + 1]) * h[i] ** 2 / 6
def oldcam(f):
    t = (f - 18) / 24; T_ = [q[0] for q in OLDLENS]; g = f - 18; i = max(0, min(len(T_) - 2, sum(q <= g for q in T_) - 1)); u = min(1, max(0, (g - T_[i]) / (T_[i + 1] - T_[i]))); u = u * u * (3 - 2 * u)
    return np.r_[smooth(CAMK, t), smooth(AIMK, t), OLDLENS[i][1] * (1 - u) + OLDLENS[i + 1][1] * u]
def camera(f):
    if f < 504:
        if f <= 118: return oldcam(f)
        K = [(k, oldcam(k)) for k in (102, 110, 118)] + SHOT_A
        return spline(K, f)
    return spline(SHOT_B if f < 672 else SHOT_C, f)
def heat(): return int(subprocess.check_output(['nvidia-smi', '--query-gpu=temperature.gpu', '--format=csv,noheader,nounits']).decode().splitlines()[0])
if FEED:
    r.resolution_x, r.resolution_y = 864, 486; r.use_motion_blur = False; ev.taa_render_samples = 12
t0 = time.time()
for f in frames:
    target = OUT / f'{f:04d}.png'
    if target.exists() and '--replace' not in A: continue
    for im, file in refresh:
        fn = str(file(f))
        if bpy.path.abspath(im.filepath) != fn and Path(fn).exists(): im.filepath = fn; im.reload()
    sc.frame_set(f)
    if FEED: feedcam(cam, f)
    else:
        p = camera(f); q = camera(f + .5) if f + .5 < 504 or f >= 504 else p
        cam.animation_data_clear(); cam.data.animation_data_clear()
        cut_ = f in (504, 672); prev = f in (503, 671)
        for g in ((f - 1, f, f + 1) if not (cut_ or prev) else ((f, f + 1) if cut_ else (f - 1, f))):   # keyed so the shutter sees the true move
            p = camera(g); cam.location = p[:3]; e = (Vector(p[3:6]) - Vector(p[:3])).to_track_quat('-Z', 'Y').to_euler('XYZ', cam.rotation_euler); cam.rotation_euler = e
            cam.keyframe_insert('location', frame=g); cam.keyframe_insert('rotation_euler', frame=g)
        p = camera(f); cam.data.lens = p[6]; dof(cam, f)
        sc.view_settings.exposure = expo(f)
        sc.frame_set(f)
    hot = heat()
    if hot >= 75:
        while heat() > 65: time.sleep(3)
    print('FRAME', f, 'TEMP', hot, 'T', round(time.time() - t0), flush=True)
    r.filepath = str(target); bpy.ops.render.render(write_still=True)
print('COMPLETE', len(frames), flush=True)
