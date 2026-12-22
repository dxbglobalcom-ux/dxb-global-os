# The trunk's light comes from Blender; the leaves' light is worked out here: three small lamps in the planter shining up
# through the canopy, a warm lamp from the ceiling, the evening from the windows. Leaves let light through, so both sides count.
import json, numpy as np
C = '/home/dxb/.local/share/dxb/ofis/'; b = bytearray(open(C + 'out/tree.bin', 'rb').read()); n = int(np.frombuffer(b, np.uint32, 1)[0]); h = json.loads(b[4:4 + n]); V = h['vertices']; at = 4 + n; off = {}
for k, w in h['attributes']: off[k] = (at, w); at += V * w * 4
get = lambda k: np.frombuffer(b, np.float32, V * off[k][1], off[k][0]).reshape(V, -1)
p, l, nn = get('position'), np.nan_to_num(get('light')).clip(0, 6), get('normal'); idx = np.frombuffer(b, np.uint32, h['indices'], at); leaf = np.zeros(V, bool)
for name, s, c in h['groups']:
    if 'leaves' in name: leaf[idx[s:s + c]] = True
q, m = p[leaf], nn[leaf]; mid = np.array([0, 3.15, 0]); out = np.linalg.norm((q - mid) / [2.3, 1.9, 2.3], axis=1); E = np.zeros((len(q), 3)); warm = np.array([1, .70, .40])
for a, power in ((40, 5.2), (165, 4.4), (285, 4.8)):
    u = np.array([1.0 * np.sin(np.radians(a)), .25, 1.0 * np.cos(np.radians(a))]); v = q - u; d = np.linalg.norm(v, axis=1); v = v / d[:, None]; E += (power / d ** 2 * (.4 + .6 * np.abs((v * m).sum(1))) * np.exp(-.42 * np.maximum(d - 1.7, 0)) * np.clip((v[:, 1] - .2) / .3, 0, 1))[:, None] * warm
t = np.array([.35, .85, .4]); t = t / np.linalg.norm(t); depth = np.clip(1.15 - ((q - mid) / [2.3, 1.9, 2.3] @ t), 0, 2); E += (.85 * (.35 + .65 * np.abs(m @ t)) * np.exp(-1.5 * depth))[:, None] * np.array([1, .78, .55])
E += np.array([.035, .060, .085]) * np.clip(out, .3, 1)[:, None]; grain = np.random.default_rng(5).random(len(q)); E *= (.8 + .4 * np.repeat(grain[::12], 12)[:len(q)])[:, None]
l = l.copy(); l[leaf] = E; print('leaves', np.percentile(E[:, 0], [10, 50, 90, 99]).round(3)); b[off['light'][0]:off['light'][0] + V * 12] = l.astype(np.float32).tobytes(); open(C + 'web/data/tree.bin', 'wb').write(b)
