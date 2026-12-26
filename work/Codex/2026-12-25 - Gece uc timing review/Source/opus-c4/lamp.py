"""The Orbis lamp as one product, shared by every room, and its catalogue photograph for the shop pages."""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector


def principled(name, col, rough, metal=0, coat=0, emit=0, ecol=None):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = (*col, 1); b['Roughness'].default_value = rough; b['Metallic'].default_value = metal; b['Coat Weight'].default_value = coat
    if emit: b['Emission Color'].default_value = (*(ecol or col), 1); b['Emission Strength'].default_value = emit
    return m


def turned(name, prof, m, seg=72):
    V, F = [], []
    for z, r in prof: V += [(r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z) for i in range(seg)]
    for k in range(len(prof) - 1): F += [(k * seg + i, k * seg + (i + 1) % seg, (k + 1) * seg + (i + 1) % seg, (k + 1) * seg + i) for i in range(seg)]
    F += [tuple(reversed(range(seg))), tuple(range((len(prof) - 1) * seg, len(prof) * seg))]
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.materials.append(m)
    me.polygons.foreach_set('use_smooth', [True] * len(F))
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = .7
    return o


def orbis(x, y, z, R, metal, glow, base=True):
    """Halo of radius R standing on z. Returns (parent, orb, centre height)."""
    root = bpy.data.objects.new('Orbis', None); bpy.context.collection.objects.link(root); root.location = (x, y, z)
    s = R / .832
    H = 1.06 * s
    parts = [turned('foot', [(0, .455 * s), (.006 * s, .47 * s), (.055 * s, .47 * s), (.075 * s, .452 * s), (.083 * s, .12 * s), (.115 * s, .085 * s), (.215 * s, .075 * s), (.225 * s, .02 * s)], metal),
             turned('stem', [(.2 * s, .017 * s), (H - .40 * s, .017 * s)], metal, 24)]
    me = bpy.data.meshes.new('halo'); n, k = 128, 24; V, F = [], []
    for i in range(n):
        a = 2 * math.pi * i / n
        for j in range(k):
            b = 2 * math.pi * j / k; q = R + .043 * s * math.cos(b)
            V.append((q * math.cos(a), .052 * s * math.sin(b), q * math.sin(a)))
    for i in range(n): F += [(i * k + j, i * k + (j + 1) % k, ((i + 1) % n) * k + (j + 1) % k, ((i + 1) % n) * k + j) for j in range(k)]
    me.from_pydata(V, [], F); me.materials.append(metal); me.polygons.foreach_set('use_smooth', [True] * len(F))
    halo = bpy.data.objects.new('halo', me); bpy.context.collection.objects.link(halo); halo.location.z = H; parts.append(halo)
    orb = turned('orb', [(.423 * s * math.sin(math.pi * (i / 32 - .5) * .995), .423 * s * math.cos(math.pi * (i / 32 - .5) * .995)) for i in range(33)], glow, 64)
    orb.location.z = H; parts.append(orb)
    collar = turned('collar', [(H - .455 * s, .05 * s), (H - .40 * s, .085 * s), (H - .385 * s, .10 * s)], metal, 40); parts.append(collar)
    for p in parts: p.parent = root
    return root, orb, z + H


if '--photo' in sys.argv:
    ROOT = Path(__file__).resolve().parent
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; r = sc.render; r.engine = 'BLENDER_EEVEE'; r.resolution_x, r.resolution_y = 1000, 1200
    sc.eevee.taa_render_samples = 64; sc.eevee.use_raytracing = True; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.10, .075, .055, 1)
    brass = principled('brass', (.80, .47, .19), .2, 1)
    glow = principled('glow', (1, .78, .5), .3, emit=5.0, ecol=(1, .68, .36))
    orbis(0, 0, 0, .832, brass, glow)
    wall = principled('wall', (.20, .125, .08), .8)
    V = []
    for y, zz in [(-6, 0), (1.6, 0)] + [(1.6 + 1.4 * math.sin(a), 1.4 * (1 - math.cos(a))) for a in [math.pi / 2 * i / 16 for i in range(17)]] + [(3, 9)]: V += [(-9, y, zz), (9, y, zz)]
    me = bpy.data.meshes.new('sweep'); me.from_pydata(V, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(V) // 2 - 1)]); me.materials.append(wall)
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = bpy.data.objects.new('sweep', me); sc.collection.objects.link(o)

    def area(loc, to, e, size, col):
        d = bpy.data.lights.new('l', 'AREA'); d.energy = e; d.size = size; d.color = col; q = bpy.data.objects.new('l', d); sc.collection.objects.link(q); q.location = loc
        q.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    area((-3.4, -3, 3.6), (0, 0, 1), 260, 2.2, (1, .9, .78)); area((3.6, -1.5, 2.2), (0, 0, 1), 150, 1.4, (.75, .86, 1)); area((0, 1.2, 4), (0, 2.6, 1.4), 90, 1.6, (1, .7, .42))
    # bright cards that only exist to draw a clean edge along the brass
    for x in (-2.6, 2.6):
        c = bpy.data.meshes.new('card'); c.from_pydata([(x, -2.6, .1), (x, -1.4, .1), (x, -1.4, 3.6), (x, -2.6, 3.6)], [], [(0, 1, 2, 3)]); c.materials.append(principled('card', (1, .93, .82), .5, emit=3)); sc.collection.objects.link(bpy.data.objects.new('card', c))
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.location = (.0, -7.4, 1.35); cam.data.lens = 70
    cam.rotation_euler = (Vector((0, 0, 1.0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    r.filepath = str(ROOT / 'art/photo.png'); bpy.ops.render.render(write_still=True)
