"""The tools the room is made with: materials, swept and extruded shapes, cushions, lamps. Metres; Z up. What is made is written down in
GROUPS under the name it is lit and baked with."""
import math, sys
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, '/home/dxb/DxB Global OS/tools/motion-graphics/blender')
import kit
C = '/home/dxb/.local/share/dxb/ofis/'; A = C + 'assets/'; OUT = C + 'out2/'                        # out2, web/data/*-2: the room of 23 December; the first room's files stay beside them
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
    if ends: P = np.array(V).reshape(N, m, 3); way = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=2).mean(1))])
    for i in range(N if full else N - 1):
        for j in range(m if closed else m - 1):
            i2, j2 = (i + 1) % N, (j + 1) % m; F.append((i * m + j, i2 * m + j, i2 * m + j2, i * m + j2))
            a, b = (way[i], way[i + 1]) if ends else (rad(az[i]) * ref, rad(az[i + 1] if i + 1 < N else az[0] + 360) * ref); U += [(a, per[j]), (b, per[j]), (b, per[j + 1]), (a, per[j + 1])]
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
def arcrect(r0, r1, a0, a1, c, k, n=40):
    rm = (r0 + r1) / 2; w = [math.degrees(k / r) for r in (r0, r1)]; out = [polar(r1, a, 0, c)[:2] for a in np.linspace(a0 + w[1], a1 - w[1], n)]
    out += [polar(r1 - k + k * math.cos(q), a1 - w[1] + w[1] * math.sin(q), 0, c)[:2] for q in np.linspace(0, math.pi / 2, 7)[1:]] + [polar(r0 + k - k * math.sin(q), a1 - w[0] + w[0] * math.cos(q), 0, c)[:2] for q in np.linspace(0, math.pi / 2, 7)]
    out += [polar(r0, a, 0, c)[:2] for a in np.linspace(a1 - w[0], a0 + w[0], n)][1:] + [polar(r0 + k - k * math.cos(q), a0 + w[0] - w[0] * math.sin(q), 0, c)[:2] for q in np.linspace(0, math.pi / 2, 7)[1:]]
    return out + [polar(r1 - k + k * math.sin(q), a0 + w[1] - w[1] * math.cos(q), 0, c)[:2] for q in np.linspace(0, math.pi / 2, 7)[:-1]]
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
    n = 44; g = np.sin(np.linspace(-1, 1, n) * np.pi / 2); V, F, U = [], [], []; key = sum(map(ord, name))
    def at(x, y, side):
        full = max(0, (1 - abs(x) ** 2.4) * (1 - abs(y) ** 2.4)) ** .46; ear = 1 - .060 * (1 - abs(y) ** 1.6) * abs(x) ** 3, 1 - .060 * (1 - abs(x) ** 1.6) * abs(y) ** 3
        fold = sum(math.sin(m * math.atan2(y - cy, x - cx) + key + m) * math.exp(-2.6 * math.hypot(x - cx, y - cy)) for cx in (-1, 1) for cy in (-1, 1) for m in (11, 17)) * .030
        dent = math.exp(-((x + .06 * math.sin(key)) / .30) ** 2) * max(0, y) ** 1.5; return (x * ear[0] * w / 2, side * d / 2 * (full * (1 - .34 * dent) + fold * full), (y * ear[1] - .055 * dent) * h / 2)
    for side in (1, -1):
        for y in g:
            for x in g: V.append(at(x, y, side)); U.append((x * w / 2, y * h / 2))
    for s in range(2):
        for i in range(n - 1):
            for j in range(n - 1): q = s * n * n + i * n + j; f = (q, q + 1, q + n + 1, q + n); F.append(f if s else f[::-1])
    M = Matrix.Translation(loc) @ Matrix.Rotation(-rad(az), 4, 'Z') @ Matrix.Rotation(rad(tilt), 4, 'X'); o = add(name, [M @ Vector(v) for v in V], F, U, mat, group)
    seam = [(x, -1) for x in g] + [(1, y) for y in g[1:]] + [(x, 1) for x in g[::-1][1:]] + [(-1, y) for y in g[::-1][1:]]; tube(name + 'seam', [M @ Vector(at(x, y, 0)) for x, y in seam], .0055, mat, group, 8); return o
def spot(loc, target, power, size=.05, angle=40, color=WARM, blend=.7):
    d = bpy.data.lights.new('spot', 'SPOT'); d.energy = power; d.color = color; d.spot_size = rad(angle); d.spot_blend = blend; d.shadow_soft_size = size
    o = bpy.data.objects.new('spot', d); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def rounded(r0, r1, z0, z1, k=.09, crown=.02, n=7):                  # a cushion's cross-section
    pts = []
    for cx, cz, a in ((r1 - k, z1 - k, 90), (r1 - k, z0 + k, 0), (r0 + k, z0 + k, -90), (r0 + k, z1 - k, 180)):
        for q in np.linspace(a, a - 90, n): pts.append((cx + k * math.cos(rad(q)), cz + k * math.sin(rad(q))))
    m = (r0 + r1) / 2; return [(r, z + crown * max(0, 1 - ((r - m) / ((r1 - r0) / 2)) ** 2) if z > (z0 + z1) / 2 else z) for r, z in pts]
def moss(name, p, edge):                                             # low mounds, higher round the trunk
    from mathutils import noise; m, V, F = len(edge), [(p[0], p[1], .66)], []; R_ = 26
    for k in range(1, R_ + 1):
        q = k / R_
        for x, y in edge: X, Y = p[0] + (x - p[0]) * q, p[1] + (y - p[1]) * q; V.append((X, Y, .572 + .085 * (1 - q ** 5) + .040 * noise.noise(Vector((X * 4.2, Y * 4.2, 1.7))) * (1 - q ** 8) + .016 * noise.noise(Vector((X * 13, Y * 13, 5.1)))))
    F = [(0, 1 + j, 1 + (j + 1) % m) for j in range(m)] + [(1 + (k - 1) * m + j, 1 + k * m + j, 1 + k * m + (j + 1) % m, 1 + (k - 1) * m + (j + 1) % m) for k in range(1, R_) for j in range(m)]
    o = add(name, V, F, None, 'moss', 'desk'); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update()
    if sum(f.normal.z for f in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free(); return o
