# Packs the computed light into four bytes a point (shared exponent), after a very light smoothing, and lays the shapes beside it, under names of
# their own (`desk-2`): the files of an earlier room are never written over.  pack.py <group>...
import os, shutil, sys
import numpy as np
C = '/home/dxb/.local/share/dxb/ofis/'
for g in sys.argv[1:]:
    shutil.copyfile(C + f'out2/{g}.bin', C + f'web/data/{g}-2.bin')
    if g == 'light': continue                                               # it gives light and receives none
    a = np.load(C + f'out2/{g}-raw.npy').astype(np.float32); a = np.nan_to_num(a, posinf=60, neginf=0).clip(0, 60)
    has = (a.sum(-1, keepdims=True) > 0).astype(np.float32); k = np.array([.25, .5, .25], np.float32)
    def blur(x):
        for ax in (0, 1): x = sum(np.roll(x, s, ax) * w for s, w in zip((-1, 0, 1), k))
        return x
    for _ in range(int(os.environ.get('SOFT', 1))): w = blur(has); a = np.where(has > 0, blur(a * has) / np.maximum(w, 1e-6), a)
    m = a.max(-1); e = np.clip(np.floor(np.log2(np.maximum(m, 1e-9))) + 1 + 15, 0, 31); d = 2.0 ** (e - 15 - 9); over = np.floor(m / d + .5) == 512; e = np.where(over, e + 1, e); d = np.where(over, d * 2, d)
    q = np.floor(a / d[..., None] + .5).astype(np.uint32).clip(0, 511); v = q[..., 0] | q[..., 1] << 9 | q[..., 2] << 18 | e.astype(np.uint32) << 27
    v.astype('<u4').tofile(C + f'web/data/{g}-2.light'); print(g, a.shape, 'mean', a[has[..., 0] > 0].mean(0).round(3), 'p99', np.percentile(a[has[..., 0] > 0], 99, axis=0).round(2))
