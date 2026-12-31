"""Satranç taşları: tornadan çıkan profiller ve siluetten şişirilen at. Hepsi bu depoya özgüdür."""
import math
import bpy
import numpy as np

# (yarıçap, yükseklik); taban her taşta aynı dilde
TABAN = [(0, 0), (.40, 0), (.42, .03), (.42, .09), (.39, .13), (.36, .15), (.37, .18), (.35, .22), (.29, .27)]
PROFIL = {
    'p': TABAN + [(.20, .36), (.15, .48), (.13, .62), (.14, .68), (.23, .71), (.24, .74), (.21, .77), (.14, .79)]
         + [(.235 * math.sin(t), .97 - .235 * math.cos(t)) for t in np.linspace(.65, math.pi, 14)],
    'r': TABAN + [(.25, .36), (.22, .55), (.21, .78), (.23, .86), (.31, .91), (.33, .94), (.33, 1.17), (.31, 1.19), (.24, 1.19), (.23, 1.17), (.23, 1.08), (0, 1.07)],
    'b': TABAN + [(.21, .40), (.15, .62), (.13, .88), (.14, .95), (.24, .98), (.25, 1.01), (.22, 1.04), (.15, 1.07), (.17, 1.11), (.22, 1.20), (.235, 1.29), (.21, 1.40), (.15, 1.51), (.075, 1.59), (.06, 1.61), (.085, 1.65), (.08, 1.70), (.045, 1.73), (0, 1.74)],
    'q': TABAN + [(.23, .42), (.165, .66), (.14, 1.00), (.15, 1.10), (.27, 1.13), (.28, 1.16), (.25, 1.19), (.17, 1.22), (.18, 1.30), (.22, 1.46), (.29, 1.64), (.30, 1.67), (.25, 1.67), (.20, 1.66), (.14, 1.73), (.07, 1.77), (.09, 1.82), (.07, 1.88), (0, 1.90)],
    'k': TABAN + [(.24, .44), (.18, .70), (.155, 1.08), (.165, 1.18), (.29, 1.21), (.30, 1.245), (.27, 1.28), (.19, 1.31), (.20, 1.40), (.25, 1.62), (.29, 1.76), (.28, 1.79), (.20, 1.84), (.09, 1.88), (0, 1.89)],
}
# At: yandan siluet (x ileri, z yukarı)
AT = [(-.26, .26), (-.29, .42), (-.31, .62), (-.30, .85), (-.25, 1.06), (-.16, 1.24), (-.06, 1.36), (.00, 1.50), (.05, 1.38), (.10, 1.35),
      (.17, 1.28), (.27, 1.13), (.38, 1.00), (.42, .92), (.41, .84), (.35, .79), (.28, .80), (.22, .85), (.13, .87), (.08, .82), (.10, .72), (.18, .58), (.23, .43), (.24, .26)]


def _ag(ad, v, f):
    m = bpy.data.meshes.new(ad)
    m.from_pydata(v, [], f)
    m.update()
    return m


def torna(ad, profil, n=72):
    v, f = [], []
    for r, z in profil:
        for i in range(n):
            a = 2 * math.pi * i / n
            v.append((r * math.cos(a), r * math.sin(a), z))
    for j in range(len(profil) - 1):
        for i in range(n):
            k = (i + 1) % n
            f.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
    return _ag(ad, v, f)


def at_agi():
    from matplotlib.path import Path
    from scipy.ndimage import distance_transform_edt, gaussian_filter
    from skimage.measure import marching_cubes
    h = .0125
    xs, zs, ys = np.arange(-.5, .55, h), np.arange(.15, 1.62, h), np.arange(-.36, .36, h)
    # siluet köşeleri yumuşasın
    p = np.array(AT)
    for _ in range(2):
        q = np.roll(p, -1, 0)
        p = np.stack([.78 * p + .22 * q, .22 * p + .78 * q], 1).reshape(-1, 2)
    X, Z = np.meshgrid(xs, zs, indexing='ij')
    ic = Path(p).contains_points(np.stack([X.ravel(), Z.ravel()], 1)).reshape(X.shape)
    d = distance_transform_edt(ic) * h
    t = np.clip((Z - .26) / 1.05, 0, 1)
    kal = .25 * (1 - t) ** .8 + .115 * t ** .7            # gövde kalın, baş ince
    yar = np.minimum(.17, kal * 1.1)
    en = kal * np.sqrt(np.clip(1 - (1 - np.clip(d / yar, 0, 1)) ** 2, 0, 1))
    # göz çukuru, burun deliği, ağız çizgisi, yele olukları
    cuk = lambda x, z, r, g: g * np.exp(-((X - x) ** 2 + (Z - z) ** 2) / (r * r))
    en = en - cuk(.12, 1.17, .032, .045) - cuk(.355, .93, .022, .035)
    agiz = np.abs((Z - .86) - .28 * (X - .28))
    en -= .025 * np.exp(-(agiz / .012) ** 2) * ((X > .25) & (X < .42))
    yele = np.sin((Z * 1.0 + X * .55) * 46)
    en -= .016 * np.clip(yele, 0, 1) * np.exp(-((d - .035) / .05) ** 2) * (X < .02) * (Z > .45) * (Z < 1.34)
    en = np.where(ic, gaussian_filter(np.clip(en, 0, 1), .7), -.02)
    Y = ys[None, None, :]
    alan = gaussian_filter(en[:, :, None] - np.abs(Y), .9)
    v, f, _, _ = marching_cubes(alan, 0, spacing=(h, h, h))
    v = v + np.array([xs[0], zs[0], ys[0]])
    v = np.stack([v[:, 0], v[:, 2], v[:, 1]], 1)
    return _ag('at', v.tolist(), f.tolist())


def kur():
    """Her taş için bir ya da daha çok ağ: {tur: [mesh, …]}"""
    o = {}
    for t, pr in PROFIL.items():
        o[t] = [torna(t, pr)]
    o['n'] = [torna('at-taban', TABAN + [(.27, .29), (0, .30)]), at_agi()]

    def kutu(x, y, z, a, b, c, aci=0):
        v = [(sx * a / 2, sy * b / 2, sz * c / 2) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
        ca, sa = math.cos(aci), math.sin(aci)
        v = [(x + p * ca - q * sa, y + p * sa + q * ca, z + r) for p, q, r in v]
        return _ag('kutu', v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    # şahın haçı
    o['k'] += [kutu(0, 0, 2.02, .075, .075, .30), kutu(0, 0, 2.05, .24, .066, .07)]
    # vezirin tacı ve kalenin mazgalları
    for i in range(9):
        a = 2 * math.pi * i / 9
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.048, segments=20, ring_count=12, location=(.275 * math.cos(a), .275 * math.sin(a), 1.695))
        b = bpy.context.object
        b.data.transform(b.matrix_world)
        o['q'].append(b.data)
        bpy.data.objects.remove(b)
    for i in range(6):
        a = 2 * math.pi * i / 6
        v, f, m = [], [], 8
        for r, z in ((.235, 1.10), (.33, 1.10), (.33, 1.34), (.235, 1.34)):
            for j in range(m + 1):
                c = a + (j / m - .5) * .66
                v.append((r * math.cos(c), r * math.sin(c), z))
        for k in range(4):
            for j in range(m):
                n2 = (k + 1) % 4
                f.append((k * (m + 1) + j, k * (m + 1) + j + 1, n2 * (m + 1) + j + 1, n2 * (m + 1) + j))
        f += [tuple(k * (m + 1) for k in range(4)), tuple(k * (m + 1) + m for k in (3, 2, 1, 0))]
        o['r'].append(_ag('mazgal', v, f))
    return o


AGLAR = {}


def tas(t, x, y, mat, olcek=1, don=0, z=0, yat=0):
    if not AGLAR:
        AGLAR.update(kur())
    ana = bpy.data.objects.new('tas-' + t, None)
    bpy.context.collection.objects.link(ana)
    ana.location, ana.scale, ana.rotation_euler = (x, y, z), (olcek,) * 3, (0, yat, don)
    for m in AGLAR[t]:
        ob = bpy.data.objects.new(t, m.copy())
        bpy.context.collection.objects.link(ob)
        ob.data.materials.clear()
        ob.data.materials.append(mat)
        ob.parent = ana
        kose = m.name.startswith(('kutu', 'mazgal'))
        for p in ob.data.polygons:
            p.use_smooth = not kose
        if kose:
            b = ob.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 3
        elif m.name.startswith('at') and 'taban' not in m.name:
            s = ob.modifiers.new('s', 'SMOOTH'); s.iterations = 3; s.factor = .5
        elif 'at-' in m.name or t in 'prbqk':
            s = ob.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1
    return ana
