# Bakes the light on one group of the room and writes its shape for the page.  bake.py -- <group> <texture side> <samples>
import os, sys, json, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, room, kit, numpy as np
group, side, samples = (sys.argv[sys.argv.index('--') + 1:] + ['0', '0'])[:3]; side, samples = int(side), int(samples); OUT = room.OUT; os.makedirs(OUT, exist_ok=True)
T0 = time.time(); room.build(); kit.setup_render(64, 64, 30, samples=samples or 1); s = bpy.context.scene; s.cycles.max_bounces = 8; s.cycles.use_denoising = False; s.cycles.sample_clamp_indirect = 4
obs = room.GROUPS[group]
if group == 'tree': o = obs[0]
else:
    host = bpy.data.objects.new(group, bpy.data.meshes.new(group)); s.collection.objects.link(host); bpy.ops.object.select_all(action='DESELECT')
    for x in obs: x.select_set(True)
    host.select_set(True); bpy.context.view_layer.objects.active = host; host.data.uv_layers.new(name='uv'); bpy.ops.object.join(); o = host
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; me = o.data
if side:
    lm = me.uv_layers.new(name='lm'); me.uv_layers.active = lm
    if group == 'floor':
        co = np.array([me.vertices[l.vertex_index].co[:2] for l in me.loops], np.float32); lm.data.foreach_set('uv', (co / 18.4 + .5).ravel())
    else:
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.0012, area_weight=.2, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    print('uv', round(time.time() - T0), 's', len(me.polygons), 'faces', flush=True)
    img = bpy.data.images.new('lm', side, side, float_buffer=True, alpha=False)
    for m in filter(None, me.materials):
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=6, margin_type='ADJACENT_FACES' if group != 'floor' else 'EXTEND', use_clear=True, uv_layer='lm')
    a = np.empty(side * side * 4, np.float32); img.pixels.foreach_get(a); np.save(OUT + f'{group}-raw.npy', a.reshape(side, side, 4)[..., :3].astype(np.float16)); print('light mean', a.reshape(-1, 4)[:, :3].mean(0), 'max', a.max(), round(time.time() - T0), 's', flush=True)
elif samples:                                                        # leaves take light from both their sides
    for m in me.materials:
        if 'leaves' in m.name:
            nt = m.node_tree; im = {k: next(n for n in nt.nodes if n.type == 'TEX_IMAGE' and k in n.image.filepath) for k in ('diff', 'alpha')}; b = nt.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = .7
            nt.links.new(im['diff'].outputs[0], b.inputs['Base Color']); lp = nt.nodes.new('ShaderNodeLightPath'); mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'ADD'; mx.use_clamp = True; inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; ray = nt.nodes.new('ShaderNodeMath'); ray.operation = 'MAXIMUM'; nt.links.new(lp.outputs['Is Shadow Ray'], ray.inputs[0]); nt.links.new(lp.outputs['Is Diffuse Ray'], ray.inputs[1]); nt.links.new(ray.outputs[0], inv.inputs[1]); mx.inputs[0].default_value = 0; nt.links.new(inv.outputs[0], mx.inputs[1]); nt.links.new(mx.outputs[0], b.inputs['Alpha']); nt.links.new(b.outputs[0], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
    n = len(me.vertices); lit = []
    for turn in range(2):
        c = me.color_attributes.new(f'side{turn}', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = c; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS')
        k = np.empty(n * 4, np.float32); me.color_attributes[f'side{turn}'].data.foreach_get('color', k); lit.append(k.reshape(-1, 4)); me.flip_normals(); print('vertices lit', lit[-1][:, :3].mean(0), round(time.time() - T0), 's', flush=True)
    leaf = np.zeros(n, bool); vi = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', vi); ls = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_start', ls); lt = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_total', lt); mi = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('material_index', mi)
    leaf[vi[np.repeat(np.array(['leaves' in m.name for m in me.materials])[mi], lt)]] = True
    out = lit[0].copy(); out[leaf] = lit[0][leaf] * .7 + lit[1][leaf] * .7; c = me.color_attributes.new('light', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', out.ravel())
# ---- the shape: one row for every distinct corner, triangles sorted by material
me.calc_loop_triangles(); nt = len(me.loop_triangles); L = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('loops', L); mi = np.empty(nt, np.int32); me.loop_triangles.foreach_get('material_index', mi)
nl = len(me.loops); vi = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
no = np.empty(nl * 3, np.float32); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3); cols = [co[vi][:, [0, 2, 1]] * [1, 1, -1], no[:, [0, 2, 1]] * [1, 1, -1]]; names = [('position', 3), ('normal', 3)]
for n, key in (('uv', 'uv'), ('lm', 'uv1')):
    if n in me.uv_layers: u = np.empty(nl * 2, np.float32); me.uv_layers[n].data.foreach_get('uv', u); cols.append(u.reshape(-1, 2)); names.append((key, 2))
if 'light' in me.color_attributes: k = np.empty(len(me.vertices) * 4, np.float32); me.color_attributes['light'].data.foreach_get('color', k); cols.append(k.reshape(-1, 4)[vi][:, :3]); names.append(('light', 3))
D = np.concatenate(cols, 1).astype(np.float32); key = np.ascontiguousarray(np.round(D * 4096).astype(np.int32)); key = key.view(np.dtype((np.void, key.shape[1] * 4))).ravel(); _, first, inv = np.unique(key, return_index=True, return_inverse=True)
order = np.argsort(mi, kind='stable'); idx = inv[L.reshape(-1, 3)[order]].astype(np.uint32); D = D[first]; groups = []; st = 0
for m in range(len(me.materials)):
    n = int((mi == m).sum()) * 3
    if n: groups.append([me.materials[m].name.split('.')[0], st, n]); st += n
head = json.dumps({'vertices': len(D), 'indices': int(idx.size), 'attributes': names, 'groups': groups}).encode(); head += b' ' * (-(len(head) + 4) % 4)
with open(OUT + group + '.bin', 'wb') as f:
    f.write(np.uint32(len(head)).tobytes() + head); p = 0
    for _, w in names: f.write(np.ascontiguousarray(D[:, p:p + w]).tobytes()); p += w
    f.write(idx.tobytes())
print('WROTE', group, len(D), 'vertices', idx.size // 3, 'triangles', groups, round(time.time() - T0), 's', flush=True)
