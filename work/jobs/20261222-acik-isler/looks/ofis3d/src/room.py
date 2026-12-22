"""The office: a round room at the top of a tower, nine metres from its middle to the glass. Metres; Z up; the way he
looks first is +Y; `az` is measured in degrees clockwise from it. Groups say which objects are lit and baked together."""
import math, sys
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, '/home/dxb/DxB Global OS/tools/motion-graphics/blender')
import kit
C = '/home/dxb/.local/share/dxb/ofis/'; A = C + 'assets/'
R, TOP = 9.0, 5.4
rad = math.radians
GROUPS = {}

def polar(r, az, z=0.0, c=(0, 0)): return (c[0] + r * math.sin(rad(az)), c[1] + r * math.cos(rad(az)), z)

# ---------------------------------------------------------------- materials
MATS = {}
def material(name, color=(.5, .5, .5), rough=.5, metal=0.0, image=None, size=1.0, normal=None, emit=None, nstr=1.0, tint=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    def tex(path, data):
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path, check_existing=True)
        if data: t.image.colorspace_settings.name = 'Non-Color'
        u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = 'uv'; s = nt.nodes.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; s.inputs['Scale'].default_value = 1 / size
        nt.links.new(u.outputs[0], s.inputs[0]); nt.links.new(s.outputs[0], t.inputs[0]); return t
    if image:
        t = tex(image, False); o = t.outputs[0]
        if tint:
            x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1
            nt.links.new(o, x.inputs[6]); x.inputs[7].default_value = (*tint, 1); o = x.outputs[2]
        nt.links.new(o, b.inputs['Base Color'])
    if normal:
        n = nt.nodes.new('ShaderNodeNormalMap'); n.uv_map = 'uv'; n.inputs[0].default_value = nstr
        nt.links.new(tex(normal, True).outputs[0], n.inputs[1]); nt.links.new(n.outputs[0], b.inputs['Normal'])
    if emit: b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    MATS[name] = m; return m
WARM = (1.0, .66, .36)
def materials():
    T = A + 'tex/'
    material('marble', rough=.08, image=C + 'pic/up/marble-x4.png', size=2.6, tint=(1.7, 1.6, 1.5))
    material('floor', rough=.07, image=C + 'pic/up/marble-x4.png', size=4.4, tint=(1.9, 1.8, 1.7))
    material('travertine', rough=.5, image=T + 'Travertine009/Travertine009_4K-JPG_Color.jpg', size=2.2, normal=T + 'Travertine009/Travertine009_4K-JPG_NormalGL.jpg', nstr=.6, tint=(1, .96, .90))
    material('walnut', rough=.36, image=T + 'black_walnut_veneer_01/Diffuse.jpg', size=1.1, tint=(1.15, .92, .72))
    material('bronze', color=(.36, .22, .115), rough=.3, metal=1)
    material('brass', color=(.83, .58, .29), rough=.24, metal=1)
    material('dark', color=(.012, .011, .011), rough=.6)
    material('plaster', color=(.60, .52, .44), rough=.92)
    material('ceiling', color=(.05, .038, .03), rough=.85)
    material('boucle', rough=.95, image=T + 'curly_teddy_natural/Diffuse.jpg', size=.55, normal=T + 'curly_teddy_natural/nor_gl.jpg', tint=(1, .97, .92))
    material('linen', rough=.95, image=T + 'rough_linen/Diffuse.jpg', size=.5, normal=T + 'rough_linen/nor_gl.jpg', tint=(.50, .33, .20))
    material('rug', rough=1, image=T + 'Carpet016/Carpet016_4K-JPG_Color.jpg', size=1.2, normal=T + 'Carpet016/Carpet016_4K-JPG_NormalGL.jpg', tint=(.86, .78, .70))
    material('leather', rough=.42, image=T + 'brown_leather/Diffuse.jpg', size=.8, normal=T + 'brown_leather/nor_gl.jpg', tint=(.55, .42, .34))
    material('soil', color=(.03, .022, .016), rough=1)
    material('led', color=(0, 0, 0), emit=(WARM, 26)); material('cove', color=(0, 0, 0), emit=(WARM, 34)); material('slot', color=(0, 0, 0), emit=(WARM, 17))
    material('ring', color=(0, 0, 0), emit=((1, .74, .46), 16)); material('globe', color=(0, 0, 0), emit=((1, .72, .42), 9)); material('wash', color=(0, 0, 0), emit=(WARM, 42)); material('halo', color=(0, 0, 0), emit=(WARM, 20))

# ---------------------------------------------------------------- building
def add(name, verts, faces, uvs, mat, group, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.materials.append(MATS[mat])
    layer = me.uv_layers.new(name='uv')
    if uvs is not None:
        flat = np.asarray([uvs[i] for f in faces for i in f] if len(uvs) == len(verts) else uvs, np.float32); layer.data.foreach_set('uv', flat.ravel())
    me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons)); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); GROUPS.setdefault(group, []).append(o)
    if uvs is None: boxuv(o)
    return o
def boxuv(o):                                                        # texture laid on in metres, from the side each face looks to
    me = o.data; mw = o.matrix_world; layer = me.uv_layers.get('uv') or me.uv_layers.new(name='uv'); r3 = mw.to_3x3()
    for p in me.polygons:
        n = r3 @ p.normal
        for li in p.loop_indices:
            v = mw @ me.vertices[me.loops[li].vertex_index].co
            if abs(n.z) > .7: uv = (v.x, v.y)
            else:
                t = Vector((-n.y, n.x, 0)).normalized(); uv = (v.x * t.x + v.y * t.y, v.z)
            layer.data[li].uv = uv
def sweep(name, profile, az0, az1, n, mat, group, c=(0, 0), closed=True, full=False, smooth=True, caps=True, ends=0.0, uvr=None):
    """A profile [(r, z), ...] carried round the point c. `ends` rounds the two ends off like a cushion."""
    pr = np.asarray(profile, float); m = len(pr); mid = pr.mean(0); az = np.linspace(az0, az1, n, endpoint=not full)
    if ends:
        s = np.linspace(0, 1, 9); rr = np.abs(pr[:, 0]).mean(); a = np.degrees(ends * (1 - np.sqrt(1 - s ** 2)[::-1]) / rr) if False else None
        k = np.sin(np.linspace(0, np.pi / 2, 9)); off = np.degrees(ends * (1 - np.cos(np.linspace(0, np.pi / 2, 9))) / rr)
        az = np.concatenate([az0 + off, np.linspace(az0 + off[-1], az1 - off[-1], n)[1:-1], (az1 - off)[::-1]]); sc = np.concatenate([.55 + .45 * k, np.ones(n - 2), (.55 + .45 * k)[::-1]])
    else: sc = np.ones(len(az))
    per = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(np.vstack([pr, pr[:1]]), axis=0).T))]); V, F, U = [], [], []
    ref = uvr or pr[:, 0].mean(); N = len(az)
    for a, s in zip(az, sc):
        q = mid + (pr - mid) * s
        for r, z in q: V.append((c[0] + r * math.sin(rad(a)), c[1] + r * math.cos(rad(a)), z))
    for i in range(N if full else N - 1):
        for j in range(m if closed else m - 1):
            i2, j2 = (i + 1) % N, (j + 1) % m; F.append((i * m + j, i2 * m + j, i2 * m + j2, i * m + j2))
            a, b = rad(az[i]) * ref, rad(az[i + 1] if i + 1 < N else az[0] + 360) * ref; U += [(a, per[j]), (b, per[j]), (b, per[j + 1]), (a, per[j + 1])]
    if caps and closed and not full:
        for i, order in ((0, range(m)), (N - 1, range(m - 1, -1, -1))):
            F.append(tuple(i * m + j for j in order)); U += [(pr[j, 0], pr[j, 1]) for j in order]
    o = add(name, V, F, U, mat, group, smooth)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if not closed:                                                     # an open shell shows its face to the one standing in the room
        bm.normal_update(); bmesh.ops.reverse_faces(bm, faces=[f for f in bm.faces if f.normal.dot(f.calc_center_median() - Vector((0, 0, 1.7))) > 0])
    bm.to_mesh(o.data); bm.free()
    return o
def box(name, size, loc, az, mat, group, bevel=.008, segs=3):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=segs, profile=.5, affect='EDGES')
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(MATS[mat])
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler.z = -rad(az); bpy.context.view_layer.update()
    GROUPS.setdefault(group, []).append(o); boxuv(o); autosmooth(o); return o
def slab(name, outline, z0, z1, mat, group, bevel=.012):
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, z0)) for x, y in outline]); g = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, z1 - z0), verts=[v for v in g['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6], offset=bevel, segments=3, profile=.5, affect='EDGES')
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(MATS[mat])
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); GROUPS.setdefault(group, []).append(o); boxuv(o)
    ln = np.r_[0, np.cumsum([math.dist(outline[i], outline[(i + 1) % len(outline)]) for i in range(len(outline))])]; pts = np.asarray(outline); uv = me.uv_layers['uv'].data  # the side is one unbroken band
    for p in me.polygons:
        if abs(p.normal.z) < .7:
            us = [ln[int(np.argmin(((pts - np.array(me.vertices[me.loops[li].vertex_index].co[:2])) ** 2).sum(1)))] for li in p.loop_indices]
            if max(us) - min(us) > ln[-1] / 2: us = [u + ln[-1] if u < ln[-1] / 2 else u for u in us]
            for li, u in zip(p.loop_indices, us): uv[li].uv = (u, me.vertices[me.loops[li].vertex_index].co.z)
    autosmooth(o); return o
def autosmooth(o, angle=40):
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.set_sharp_from_angle(angle=rad(angle))
def oval(cx, cy, a, b, az, n=64, p=2.0):                             # an ellipse; p above 2 squares it
    t = np.linspace(0, 2 * np.pi, n, endpoint=False); x = a * np.sign(np.cos(t)) * np.abs(np.cos(t)) ** (2 / p); y = b * np.sign(np.sin(t)) * np.abs(np.sin(t)) ** (2 / p)
    s, k = math.sin(rad(az)), math.cos(rad(az)); return [(cx + u * k + v * s, cy - u * s + v * k) for u, v in zip(x, y)]
def arcslab(r0, r1, a0, a1, c, n=60, tip=10):                        # the outline of a curved bench or desk with round ends
    rm, h = (r0 + r1) / 2, (r1 - r0) / 2; out = [polar(r1, a, 0, c)[:2] for a in np.linspace(a0, a1, n)]
    for end, sgn, rng in ((a1, 1, np.linspace(90, -90, tip)), (a0, -1, np.linspace(-90, 90, tip))):
        m = np.array(polar(rm, end, 0, c)[:2]); u = np.array([math.sin(rad(end)), math.cos(rad(end))]); t = np.array([math.cos(rad(end)), -math.sin(rad(end))]) * sgn
        out += [tuple(m + u * h * math.sin(rad(q)) + t * h * math.cos(rad(q))) for q in rng]
        if sgn > 0: out += [polar(r0, a, 0, c)[:2] for a in np.linspace(a1, a0, n)]
    keep = []
    for q in out:
        if not keep or math.dist(q, keep[-1]) > 1e-3: keep.append(q)
    return keep[:-1] if math.dist(keep[0], keep[-1]) < 1e-3 else keep
def tube(name, pts, r, mat, group, n=14):
    pts = np.asarray(pts, float); V, F, U = [], [], []; t = np.gradient(pts, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; up = np.array([.31, .17, .93]); L = 0
    for i, (p, d) in enumerate(zip(pts, t)):
        a = np.cross(d, up); a /= np.linalg.norm(a); b = np.cross(d, a); L += np.linalg.norm(p - pts[i - 1]) if i else 0
        for j in range(n): q = 2 * np.pi * j / n; V.append(p + r * (a * np.cos(q) + b * np.sin(q))); U.append((r * q, L))
    for i in range(len(pts) - 1):
        for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j)[::-1])
    return add(name, V, F, U, mat, group)
def ball(name, r, loc, mat, group, s=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=r); bmesh.ops.scale(bm, vec=s, verts=bm.verts); bmesh.ops.translate(bm, vec=loc, verts=bm.verts)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(MATS[mat]); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    GROUPS.setdefault(group, []).append(o); boxuv(o); autosmooth(o, 180); return o
def pillow(name, loc, az, tilt, w, h, d, mat, group):
    n = 26; g = np.linspace(-1, 1, n); V, F, U = [], [], []
    for side in (1, -1):
        for y in g:
            for x in g:
                k = max(0, (1 - abs(x) ** 2.6) * (1 - abs(y) ** 2.6)) ** .55; px = x * (1 - .06 * (1 - abs(y)) ** 2 * abs(x)); py = y * (1 - .06 * (1 - abs(x)) ** 2 * abs(y)); V.append((px * w / 2, side * d / 2 * k, py * h / 2)); U.append((x * w / 2, y * h / 2))
    for s in range(2):
        for i in range(n - 1):
            for j in range(n - 1): q = s * n * n + i * n + j; f = (q, q + 1, q + n + 1, q + n); F.append(f if s else f[::-1])
    M = Matrix.Translation(loc) @ Matrix.Rotation(-rad(az), 4, 'Z') @ Matrix.Rotation(rad(tilt), 4, 'X'); V = [M @ Vector(v) for v in V]
    return add(name, V, F, U, mat, group)
def spot(loc, target, power, size=.05, angle=40, color=WARM, blend=.7):
    d = bpy.data.lights.new('spot', 'SPOT'); d.energy = power; d.color = color; d.spot_size = rad(angle); d.spot_blend = blend; d.shadow_soft_size = size
    o = bpy.data.objects.new('spot', d); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

# ---------------------------------------------------------------- the room
def shell():
    ring = np.linspace(0, 360, 144, endpoint=False); V = [(0, 0, 0)] + [polar(9.12, a) for a in ring]; n = len(ring)
    add('floor', V, [(0, 1 + (i + 1) % n, 1 + i) for i in range(n)], [(v[0], v[1]) for v in V], 'floor', 'floor')
    rect = lambda r0, r1, z0, z1: [(r0, z0), (r1, z0), (r1, z1), (r0, z1)]
    sweep('kerb', rect(8.90, 9.08, 0, .09), 0, 360, 144, 'bronze', 'shell', full=True, smooth=False)
    sweep('kerbled', rect(8.865, 8.885, .002, .02), 0, 360, 144, 'led', 'light', full=True, smooth=False)
    sweep('head', rect(8.86, 9.08, TOP - .16, TOP), 0, 360, 144, 'bronze', 'shell', full=True, smooth=False)
    sweep('headled', rect(8.80, 8.83, TOP - .012, TOP - .002), 0, 360, 144, 'led', 'light', full=True, smooth=False)
    for s in range(6):
        if s != 3:
            for d in (-10, 10): az = s * 60 + d; box(f'mullion{az}', (.05, .17, TOP - .24), polar(8.97, az, TOP / 2 - .03), az, 'bronze', 'shell', .006, 2)
    for i in range(6):
        az = 30 + i * 60
        for side in (-1, 1):
            t = side * .235; x, y, _ = polar(8.56, az); x += t * math.cos(rad(az)); y -= t * math.sin(rad(az))
            box(f'pillar{az}{side}', (.29, .80, TOP), (x, y, TOP / 2), az, 'travertine', 'shell', .045, 5)
            fx, fy, _ = polar(7.86, az); fx += t * math.cos(rad(az)); fy -= t * math.sin(rad(az)); ux, uy, _ = polar(8.17, az); ux += t * math.cos(rad(az)); uy -= t * math.sin(rad(az))
            spot((fx, fy, .04), (ux, uy, 2.6), 95, angle=36); spot((fx, fy, TOP - .22), (ux, uy, 2.8), 40, angle=36)
        box(f'slotback{az}', (.2, .02, TOP), polar(8.86, az, TOP / 2), az, 'dark', 'shell', 0); box(f'slot{az}', (.035, .02, TOP - .3), polar(8.80, az, TOP / 2), az, 'slot', 'light', 0)
    # ceiling: walnut fins round a raised, softly lit dome
    sweep('soffit', [(9.1, TOP + .02), (5.62, TOP + .02)], 0, 360, 144, 'ceiling', 'ceiling', closed=False, full=True, smooth=False)
    sweep('lip', [(5.62, TOP + .02), (5.60, TOP - .02), (5.50, TOP - .02), (5.50, TOP + .16), (5.62, TOP + .16)], 0, 360, 144, 'bronze', 'ceiling', full=True, smooth=False)
    q = np.linspace(0, np.pi / 2, 12); prof = [(6.1, TOP + .16)] + [(5.55 + .55 * math.cos(a), TOP + .3 + .42 * math.sin(a)) for a in q] + [(4, TOP + .80), (2, TOP + .92), (.05, TOP + .96)]
    sweep('dome', prof, 0, 360, 144, 'plaster', 'ceiling', closed=False, full=True); sweep('covefloor', [(5.62, TOP + .161), (6.1, TOP + .161)], 0, 360, 144, 'ceiling', 'ceiling', closed=False, full=True, smooth=False)
    sweep('coveled', rect(5.80, 5.86, TOP + .17, TOP + .19), 0, 360, 144, 'cove', 'light', full=True, smooth=False)
    for i in range(200):
        az = i * 1.8; box('fin', (.055, 2.82, .13), polar(7.13, az, TOP - .055), az, 'walnut', 'ceiling', 0)
    sweep('halo', [(2.86, 4.34), (2.94, 4.34), (2.94, 4.40), (2.86, 4.40)], 0, 360, 160, 'brass', 'shell', full=True, smooth=False); sweep('halolight', [(2.862, 4.335), (2.938, 4.335), (2.938, 4.339), (2.862, 4.339)], 0, 360, 160, 'ring', 'light', full=True, smooth=False)
    for az in (30, 150, 270): p = polar(2.9, az); tube(f'cable{az}', [(p[0], p[1], 4.4), (p[0], p[1], 5.4), (p[0], p[1], 6.3)], .005, 'brass', 'shell', 6)
def wall():
    for i in range(5):
        a0 = 153.4 + i * 10.64; sweep(f'panel{i}', [(8.55, .10), (8.70, .10), (8.70, TOP), (8.55, TOP)], a0 + .05, a0 + 10.59, 16, 'travertine', 'shell', smooth=False)
    sweep('wallback', [(8.68, 0), (8.72, 0), (8.72, TOP), (8.68, TOP)], 152, 208, 40, 'dark', 'shell', smooth=False); sweep('wallfoot', [(8.60, 0), (8.70, 0), (8.70, .1), (8.60, .1)], 153.4, 206.6, 40, 'bronze', 'shell', smooth=False)
    font = bpy.data.fonts.load('/home/dxb/DxB Global OS/work/jobs/20261222-acik-isler/looks/ofis/serif-400.ttf')
    for name, mat, group, y, ext, off in (('letters', 'brass', 'shell', 8.43, .022, 0), ('lettershalo', 'halo', 'light', 8.49, .004, 0)):
        c = bpy.data.curves.new(name, 'FONT'); c.body = 'DxB Global'; c.font = font; c.size = .98; c.align_x = 'CENTER'; c.extrude = ext; c.offset = off; c.resolution_u = 8; c.space_character = 1.04
        if group == 'shell': c.bevel_depth = .004; c.bevel_resolution = 2
        o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); o.location = (0, -y, 2.92); o.rotation_euler = (rad(90), 0, rad(180)); bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(o.matrix_world); bpy.data.objects.remove(o)
        for v in me.vertices: q, d = v.co.x / 8.43, -v.co.y; v.co.x, v.co.y = d * math.sin(q), -d * math.cos(q)
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.clear(); me.materials.append(MATS[mat]); GROUPS.setdefault(group, []).append(o); me.uv_layers.new(name='uv') if not me.uv_layers else None; me.uv_layers[0].name = 'uv'; boxuv(o); autosmooth(o, 30)
    sweep('wallwash', [(8.36, TOP - .10), (8.42, TOP - .10), (8.42, TOP - .09), (8.36, TOP - .09)], 154, 206, 40, 'wash', 'light', smooth=False)
def desk():
    c = (0, -6.45); top = arcslab(.86, 1.72, -72, 72, c); slab('desktop', top, .715, .765, 'marble', 'desk', .01); slab('desktrim', arcslab(.875, 1.705, -72, 72, c), .695, .714, 'brass', 'desk', 0)
    n = 1200; az = np.linspace(-70, 70, n); V, F, U = [], [], []
    for a in az:
        k = 1.50 + .016 * abs(math.sin(rad(a) * 1.5 / .042 * math.pi / 2))
        for z in (.10, .694): V.append(polar(k, a, z, c)); U.append((z, rad(a) * 1.5))
    F = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)]; add('deskfront', V, F, U, 'walnut', 'desk'); sweep('deskinner', [(1.40, .1), (1.44, .1), (1.44, .694), (1.40, .694)], -70, 70, 60, 'walnut', 'desk', c, smooth=False)
    for s in (-1, 1): sweep(f'drawers{s}', [(.95, .10), (1.42, .10), (1.42, .694), (.95, .694)], min(s * 50, s * 71), max(s * 50, s * 71), 14, 'walnut', 'desk', c, smooth=False)
    for s in (-1, 1):
        for z in (.29, .49): sweep('handle', [(.936, z), (.95, z), (.95, z + .012), (.936, z + .012)], min(s * 54, s * 67), max(s * 54, s * 67), 8, 'brass', 'desk', c, smooth=False)
    sweep('deskfoot', [(1.36, 0), (1.42, 0), (1.42, .1), (1.36, .1)], -69, 69, 60, 'dark', 'desk', c, smooth=False); sweep('deskled', [(1.425, .07), (1.435, .07), (1.435, .085), (1.425, .085)], -69, 69, 60, 'led', 'light', c, smooth=False)
    slab('pad', arcslab(.93, 1.36, -17, 17, c, tip=3), .765, .770, 'leather', 'desk', .002)
    g = polar(1.44, 58, 0, c); slab('lampfoot', oval(g[0], g[1], .075, .075, 0), .765, .782, 'brass', 'desk', .004); h = polar(1.36, 45, 0, c); t = np.linspace(0, 1, 26)
    tube('lamparm', [(g[0] + (h[0] - g[0]) * s ** 2, g[1] + (h[1] - g[1]) * s ** 2, .78 + .52 * math.sin(s * math.pi / 2 * 1.12) / math.sin(math.pi / 2)) for s in t], .006, 'brass', 'desk'); ball('lampglobe', .058, (h[0], h[1], 1.235), 'globe', 'light')
    bpy.ops.import_scene.gltf(filepath=A + 'chair/chair.gltf'); parts = [o for o in bpy.context.selected_objects if o.type == 'MESH']; chairs = []
    for o in parts: o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix(); o.data.uv_layers[0].name = 'uv'
    print('chair', [(o.name, [round(x, 2) for x in o.dimensions], [round(v, 2) for v in o.bound_box[0]]) for o in parts])
    for i, (x, y, turn, k) in enumerate([(0, -7.3, 180, 1.08), (*polar(6.75, -110)[:2], -110 + 28, 1), (*polar(6.75, -130)[:2], -130 - 28, 1)]):
        for o in parts:
            m = o.copy(); m.data = o.data.copy(); bpy.context.scene.collection.objects.link(m); m.data.transform(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(-rad(turn), 4, 'Z') @ Matrix.Scale(k, 4)); m.name = f'chair{i}'; GROUPS.setdefault('soft', []).append(m); m.data.materials[0].name = 'chair'
    for o in parts: bpy.data.objects.remove(o)
    p = polar(6.85, -120); slab('sidetable', oval(p[0], p[1], .27, .27, 0), .04, .46, 'marble', 'desk', .012); slab('sidefoot', oval(p[0], p[1], .22, .22, 0), 0, .04, 'dark', 'desk', 0)
def rounded(r0, r1, z0, z1, k=.09, crown=.02, n=7):                  # a cushion's cross-section
    pts = []
    for cx, cz, a in ((r1 - k, z1 - k, 90), (r1 - k, z0 + k, 0), (r0 + k, z0 + k, -90), (r0 + k, z1 - k, 180)):
        for q in np.linspace(a, a - 90, n): pts.append((cx + k * math.cos(rad(q)), cz + k * math.sin(rad(q))))
    m = (r0 + r1) / 2; return [(r, z + crown * max(0, 1 - ((r - m) / ((r1 - r0) / 2)) ** 2) if z > (z0 + z1) / 2 else z) for r, z in pts]
def lounge():
    c = polar(5.75, 120)[:2]; out = 120
    sweep('sofabase', rounded(1.42, 2.36, .06, .27, .05, 0), out - 78, out + 78, 60, 'boucle', 'soft', c, ends=.10); sweep('sofafoot', [(1.52, 0), (2.26, 0), (2.26, .07), (1.52, .07)], out - 75, out + 75, 50, 'dark', 'soft', c, smooth=False)
    for i in range(3): a = out - 76.5 + i * 51; sweep(f'seat{i}', rounded(1.40, 2.08, .26, .45, .075, .035), a + .3, a + 50.7, 40, 'boucle', 'soft', c, ends=.11)
    back = [(r + .10 * max(0, z - .3), z) for r, z in rounded(2.02, 2.36, .24, .84, .13, .0)]; sweep('back', back, out - 78, out + 78, 90, 'boucle', 'soft', c, ends=.16)
    for a, t, m, w in ((-58, 10, 'linen', .50), (-46, -8, 'boucle', .46), (30, 6, 'linen', .48), (61, -12, 'boucle', .50)):
        p = polar(1.90, out + a, .66, c); pillow(f'pillow{a}', p, out + a + t, 17, w, w * .92, .17, m, 'soft')
    slab('rug', oval(c[0], c[1], 2.25, 2.25, 0, 96), .001, .018, 'rug', 'soft', .006)
    slab('table', oval(c[0], c[1], .56, .56, 0, 72), .05, .33, 'marble', 'desk', .02); slab('tablefoot', oval(c[0], c[1], .48, .48, 0), 0, .05, 'dark', 'desk', 0)
    q = polar(.80, out + 118, 0, c); slab('table2', oval(q[0], q[1], .30, .30, 0, 64), .02, .46, 'travertine', 'desk', .015)
    b = (c[0] - .08, c[1] + .1); [box(f'book{i}', (.30 - i * .02, .22 - i * .012, .03), (b[0] + i * .008, b[1], .346 + i * .031), 24 + i * 9, m, 'desk', .003, 2) for i, m in enumerate(('leather', 'linen', 'travertine'))]
    bowl = [(.02, .335), (.09, .336), (.145, .375), (.17, .425), (.163, .425), (.138, .382), (.085, .348), (.02, .346)]; sweep('bowl', bowl, 0, 360, 64, 'brass', 'desk', (c[0] + .2, c[1] - .18), full=True)
TREES = [(-49, 7.5, 20, .63), (97.5, 7.45, 140, .70), (-81.5, 7.45, 255, .70)]
def trees(full=True):
    with bpy.data.libraries.load(A + 'tree/tree.blend') as (src, dst): dst.objects = ['island_tree_01_LOD1']
    t = dst.objects[0]; bpy.context.scene.collection.objects.link(t); t.data.uv_layers[0].name = 'uv'; print('tree z', min(v.co.z for v in t.data.vertices))
    for i, (az, r, turn, k) in enumerate(TREES):
        p = polar(r, az); shape = lambda k: oval(p[0], p[1], .86 * k, .50 * k, az, 72, 3.2)
        slab(f'planter{i}', shape(1), .07, .60, 'travertine', 'desk', .035); slab(f'planterfoot{i}', shape(.90), 0, .07, 'dark', 'desk', 0); slab(f'soil{i}', shape(.93), .59, .612, 'soil', 'desk', 0)
        slab(f'planterled{i}', shape(.955), .055, .068, 'led', 'light', 0)
        o = t if i == 0 else t.copy(); o.name = f'tree{i}'
        if i: bpy.context.scene.collection.objects.link(o)
        o.location = (p[0], p[1], .56); o.rotation_euler.z = rad(turn); o.scale = (k,) * 3; GROUPS.setdefault('tree', []).append(o)
        s = polar(r - .42, az - 3.4, .66); spot(s, (p[0], p[1], 2.8), 260, angle=80); s = polar(r + .36, az + 3.0, .66); spot(s, (p[0], p[1], 3.2), 120, angle=85); s = polar(r - 2.6, az + 6, TOP - .2); spot(s, (p[0], p[1], 2.7), 520, angle=46)
def fill():                                                          # quiet pools of light: the sitting places, the desk
    for az, r, pw, an in ((120, 5.9, 210, 62), (-120, 6.8, 150, 40), (180, 6.1, 190, 48)): p = polar(r - .5, az); q = polar(r, az); spot((p[0], p[1], TOP - .1), (q[0], q[1], .4), pw, .08, an, (1, .76, .52))
def sky(strength=1.0):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; t = nt.nodes.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(C + 'out/world.png'); nt.links.new(t.outputs[0], nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value = strength
def build():
    kit.clear_scene(); materials(); sky(1.3); shell(); wall(); desk(); lounge(); trees(); fill(); bpy.context.view_layer.update()
