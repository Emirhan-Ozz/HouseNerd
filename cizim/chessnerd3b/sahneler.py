"""ChessNerd arka planları: her tema Blender'da (Cycles) çizilen ayrı bir satranç sahnesidir.
   pip install bpy scikit-image scipy matplotlib pillow
   python3 sahneler.py <çıktı klasörü> [tema …] [--hizli]        her tema için <tema>.webp (yatay) ve <tema>-dar.webp (telefon)"""
import math
import os
import random
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import taslar3b
from taslar3b import tas


def renk(h, a=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (a,)


# ---------- malzemeler ----------

def mat(ad, taban='#ffffff', puruz=.35, metal=0., gecir=0., ior=1.45, isik=None, guc=0., kat=0., tane=0., tane_olcek=6, koyu=None, kabart=0., alt=0.):
    """tane: taban ile koyu arasında gürültü (taş, ahşap); kabart: yüzey pürüzü"""
    m = bpy.data.materials.new(ad)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = renk(taban)
    b.inputs['Roughness'].default_value = puruz
    b.inputs['Metallic'].default_value = metal
    b.inputs['Transmission Weight'].default_value = gecir
    b.inputs['IOR'].default_value = ior
    b.inputs['Coat Weight'].default_value = kat
    b.inputs['Subsurface Weight'].default_value = alt
    b.inputs['Subsurface Radius'].default_value = (.12, .08, .06)
    if isik:
        b.inputs['Emission Color'].default_value = renk(isik)
        b.inputs['Emission Strength'].default_value = guc
    if tane or kabart:
        t, g = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexNoise')
        g.inputs['Scale'].default_value, g.inputs['Detail'].default_value = tane_olcek, 9
        g.inputs['Distortion'].default_value = .6
        l.new(t.outputs['Object'], g.inputs['Vector'])
        if tane:
            r = n.new('ShaderNodeValToRGB')
            r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .5 - tane / 2, .5 + tane / 2
            r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = renk(koyu or taban), renk(taban)
            l.new(g.outputs['Fac'], r.inputs['Fac'])
            l.new(r.outputs['Color'], b.inputs['Base Color'])
        if kabart:
            k = n.new('ShaderNodeBump')
            k.inputs['Strength'].default_value = kabart
            l.new(g.outputs['Fac'], k.inputs['Height'])
            l.new(k.outputs['Normal'], b.inputs['Normal'])
    return m


def ahsap(ad, a, b, puruz=.28):
    m = mat(ad, a, puruz, kat=.5)
    n, l = m.node_tree.nodes, m.node_tree.links
    t, e, w, r = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeValToRGB')
    e.inputs['Scale'].default_value = (7, 7, .7)
    w.inputs['Scale'].default_value, w.inputs['Detail'].default_value, w.inputs['Distortion'].default_value = 2.2, 8, 1.2
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .35, .65
    r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = renk(b), renk(a)
    l.new(t.outputs['Object'], e.inputs['Vector']); l.new(e.outputs['Vector'], w.inputs['Vector'])
    l.new(w.outputs['Fac'], r.inputs['Fac']); l.new(r.outputs['Color'], n['Principled BSDF'].inputs['Base Color'])
    return m


def dama(ad, a, b, puruz=.2, kare=1.5, metal=0., damar=None, kat=0.):
    """Satranç tahtası zemini; damar: mermer çizgisinin rengi"""
    m = mat(ad, a, puruz, metal, kat=kat)
    n, l = m.node_tree.nodes, m.node_tree.links
    t, c = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexChecker')
    c.inputs['Scale'].default_value = 1 / kare
    c.inputs['Color1'].default_value, c.inputs['Color2'].default_value = renk(a), renk(b)
    l.new(t.outputs['Object'], c.inputs['Vector'])
    son = c.outputs['Color']
    if damar:
        g, r, x = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeValToRGB'), n.new('ShaderNodeMix')
        g.inputs['Scale'].default_value, g.inputs['Detail'].default_value, g.inputs['Distortion'].default_value = .34, 7, .9
        for i, (p, v) in enumerate(((.488, 0), (.5, .8), (.512, 0))):
            e = r.color_ramp.elements[i] if i < 2 else r.color_ramp.elements.new(p)
            e.position, e.color = p, (v, v, v, 1)
        x.data_type = 'RGBA'
        l.new(t.outputs['Object'], g.inputs['Vector']); l.new(g.outputs['Fac'], r.inputs['Fac'])
        q, y, z = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeMapRange'), n.new('ShaderNodeMath')
        q.inputs['Scale'].default_value = .5; z.operation = 'MULTIPLY'
        y.inputs['From Min'].default_value, y.inputs['From Max'].default_value = .42, .62
        l.new(t.outputs['Object'], q.inputs['Vector']); l.new(q.outputs['Fac'], y.inputs['Value']); l.new(y.outputs['Result'], z.inputs[0]); l.new(r.outputs['Color'], z.inputs[1])
        l.new(z.outputs[0], x.inputs[0]); l.new(son, x.inputs[6]); x.inputs[7].default_value = renk(damar)
        son = x.outputs[2]
    l.new(son, n['Principled BSDF'].inputs['Base Color'])
    return m


# ---------- gökyüzü, ışık, parçalar ----------

def gok(duraklar, guc=1., bulut=None, yildiz=0, aydinlik=None):
    """duraklar: [(yükseklik −1…1, renk), …]; bulut: (renk, ölçek, miktar)"""
    w = bpy.data.worlds.new('gok')
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    bg = n['Background']
    t, s, r = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
    l.new(t.outputs['Generated'], s.inputs[0])
    u = n.new('ShaderNodeMapRange')
    u.inputs['From Min'].default_value, u.inputs['From Max'].default_value = -1, 1
    l.new(s.outputs['Z'], u.inputs['Value']); l.new(u.outputs['Result'], r.inputs['Fac'])
    for i, (p, c) in enumerate(duraklar):
        e = r.color_ramp.elements[i] if i < 2 else r.color_ramp.elements.new(.99)
        e.position, e.color = (p + 1) / 2, renk(c)
    son = r.outputs['Color']
    if bulut:
        c, olcek, miktar = bulut
        g, k, x = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeValToRGB'), n.new('ShaderNodeMix')
        e = n.new('ShaderNodeMapping'); e.inputs['Scale'].default_value = (1, 1, 2.4)
        g.inputs['Scale'].default_value, g.inputs['Detail'].default_value, g.inputs['Distortion'].default_value = olcek, 8, .5
        k.color_ramp.elements[0].position, k.color_ramp.elements[1].position = .47, .74
        k.color_ramp.elements[1].color = (miktar,) * 3 + (1,)
        x.data_type = 'RGBA'
        l.new(t.outputs['Generated'], e.inputs['Vector']); l.new(e.outputs['Vector'], g.inputs['Vector']); l.new(g.outputs['Fac'], k.inputs['Fac'])
        l.new(k.outputs['Color'], x.inputs[0]); l.new(son, x.inputs[6]); x.inputs[7].default_value = renk(c)
        son = x.outputs[2]
    l.new(son, bg.inputs['Color'])
    bg.inputs['Strength'].default_value = guc
    if aydinlik is not None:  # görünen gökyüzü ile sahneyi aydınlatan güç ayrı
        yol, b2, mx = n.new('ShaderNodeLightPath'), n.new('ShaderNodeBackground'), n.new('ShaderNodeMixShader')
        l.new(son, b2.inputs['Color']); b2.inputs['Strength'].default_value = aydinlik
        l.new(yol.outputs['Is Camera Ray'], mx.inputs[0]); l.new(b2.outputs[0], mx.inputs[1]); l.new(bg.outputs[0], mx.inputs[2])
        l.new(mx.outputs[0], n['World Output'].inputs['Surface'])


def lamba(yer, hedef, guc, c='#ffffff', boy=2., tur='AREA', aci=45):
    d = bpy.data.lights.new('l', tur)
    d.energy, d.color = guc, renk(c)[:3]
    if tur == 'AREA': d.size = boy
    elif tur == 'SPOT': d.spot_size, d.spot_blend, d.shadow_soft_size = math.radians(aci), .6, boy
    elif tur == 'SUN': d.angle = boy
    o = bpy.data.objects.new('l', d)
    bpy.context.collection.objects.link(o)
    o.location = yer
    o.rotation_euler = (Vector(hedef) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler()
    return o


def nesne(m, *a, golge=True):
    o = bpy.context.object
    if m: o.data.materials.append(m)
    if not golge: o.visible_shadow = False
    return o


def zemin(m, boy=300, z=0):
    bpy.ops.mesh.primitive_plane_add(size=boy, location=(0, 0, z)); return nesne(m)


def kure(r, yer, m, puruzsuz=True, golge=True):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=yer, segments=40, ring_count=20); o = nesne(m, golge=golge)
    for p in o.data.polygons: p.use_smooth = puruzsuz
    return o


def silindir(r, h, yer, m, don=(0, 0, 0), kenar=0.):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=yer, rotation=don, vertices=64); o = nesne(m)
    if kenar: b = o.modifiers.new('b', 'BEVEL'); b.width = kenar; b.segments = 3
    return o


def koni(r, h, yer, m, n=32):
    bpy.ops.mesh.primitive_cone_add(radius1=r, depth=h, location=yer, vertices=n); return nesne(m)


def halka(r, k, yer, m, don=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=k, location=yer, rotation=don, major_segments=96, minor_segments=16)
    o = nesne(m)
    for p in o.data.polygons: p.use_smooth = True
    return o


def arazi(m, yer, en, boy, tepe, tohum=0, sivri=1., n=150, taban=0.):
    """Gürültüden dağ ya da kumul"""
    from mathutils import noise
    v, f = [], []
    for j in range(n):
        for i in range(n):
            x, y = (i / (n - 1) - .5) * en, (j / (n - 1) - .5) * boy
            h = noise.fractal(Vector((x / en * 6 + tohum, y / boy * 3 + tohum * .7, tohum)), 1. if sivri > 1 else 1.6, 2., 7 if sivri > 1 else 2)
            h = max(0, h * .5 + .5) ** sivri
            v.append((x + yer[0], y + yer[1], yer[2] + taban + h * tepe * math.sin(math.pi * j / (n - 1)) ** .7))
    for j in range(n - 1):
        for i in range(n - 1):
            a = j * n + i
            f.append((a, a + 1, a + n + 1, a + n))
    me = bpy.data.meshes.new('arazi'); me.from_pydata(v, [], f); me.materials.append(m)
    for p in me.polygons: p.use_smooth = sivri <= 1
    o = bpy.data.objects.new('arazi', me); bpy.context.collection.objects.link(o)
    return o


def isiklar(n, renkler, x, y, z, r=(.03, .09), guc=14, tohum=1):
    """Uzakta kalan küçük ışıklar: odak dışında yumuşak halkalara dönüşür"""
    ra = random.Random(tohum)
    ms = [mat('i' + c, '#000000', isik=c, guc=guc) for c in renkler]
    for _ in range(n):
        o = kure(ra.uniform(*r), (ra.uniform(*x), ra.uniform(*y), ra.uniform(*z)), ra.choice(ms), golge=False)
        o.visible_diffuse = False


def perde(m, y=16, z=7, en=70, boy=30):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, y, z), rotation=(math.pi / 2, 0, 0))
    o = nesne(m); o.scale = (en, boy, 1); return o


def dizilis(a, b, dar=False, z=0):
    """Ön köşelerde iri iki taş, arkaya doğru küçülen iki ordu. Orta boş kalır: sayfa oraya oturur."""
    if dar:
        L = [('n', -1.02, .3, a, -.55), ('k', 1.05, .9, b, 0), ('p', -.15, 2.3, a, 0), ('q', -1.5, 3.4, a, 0), ('r', 1.75, 3.7, b, 0), ('b', -2.1, 6, a, 0), ('n', 2.2, 6.4, b, 3.5), ('p', .5, 5.4, b, 0), ('r', -3.4, 8.6, a, 0), ('q', 3.5, 9, b, 0), ('p', -.9, 8.2, a, 0)]
    else:
        L = [('n', -2.42, .1, a, -.45), ('k', 2.5, .3, b, 0), ('p', -1.55, 2.1, a, 0), ('p', 1.75, 2.5, b, 0), ('q', -3.35, 2.7, a, 0), ('r', 3.6, 3.0, b, 0), ('b', -2.75, 5.0, a, 0), ('n', 2.95, 5.3, b, 3.6),
             ('r', -5.0, 5.8, a, 0), ('q', 5.2, 6.2, b, 0), ('p', -1.35, 6.8, a, 0), ('p', 1.5, 7.6, b, 0), ('k', -4.3, 8.4, a, 0), ('b', 4.5, 9.0, b, 0), ('b', -8.8, 9, a, 0), ('r', 8.9, 9.6, b, 0), ('p', -3.1, 10, a, 0), ('p', 3.4, 11, b, 0)]
    for t, x, y, m, d in L:
        tas(t, x, y, m, don=d, z=z)
    return L


def kamera(dar, yuk=1.5, egim=88, odak=4.4, f=1.1, uzak=-5.6):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = (0, uzak, yuk + (.35 if dar else 0)), (math.radians(egim - (2 if dar else 0)), 0, 0)
    c.sensor_fit = 'HORIZONTAL'
    c.lens = 58 if dar else 36
    c.dof.use_dof, c.dof.focus_distance, c.dof.aperture_fstop = True, abs(uzak) + .6, f * (.35 if dar else .22)
    bpy.context.scene.camera = o


# ---------- temalar ----------

def salon(dar):
    """Satranç salonu: ceviz ve şimşir taşlar, uzun pencerelerden giren öğleden sonra güneşi"""
    gok([(-1, '#3a2a1e'), (0, '#8a7358'), (1, '#d8c3a0')], .55)
    zemin(dama('z', '#dcb98a', '#4f2d1c', .2, kat=.5))
    dizilis(ahsap('a', '#e2b476', '#b57f42'), ahsap('b', '#5b2d18', '#2a120a'), dar)
    duvar = mat('d', '#3f7565', .8)
    for x in (-10.8, -5.4, 0, 5.4, 10.8): lamba((x, 12.5, 10.5), (x, 17, 3), 260, '#ffdba6', 1.2)
    perde(duvar, 17, 8)
    cam, cer = mat('cam', '#000000', isik='#ffd89a', guc=3), mat('cer', '#3a1f10', .4)
    for x in (-13.5, -8.1, -2.7, 2.7, 8.1, 13.5):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 16.9, 6.4)); o = nesne(cam); o.scale = (2.3, .05, 8.2)
        silindir(1.15, .05, (x, 16.9, 10.5), cam, (math.pi / 2, 0, 0))
        for k in (-1.22, 0, 1.22):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(x + k, 16.8, 6.6)); o = nesne(cer); o.scale = (.13, .12, 8.8)
        for h in (3.6, 5.9, 8.2, 10.4):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 16.8, h)); o = nesne(cer); o.scale = (2.4, .1, .11)
    lamba((-7, 11, 7), (1, 1, 0), 1500, '#ffc27a', 1.6)
    lamba((6, -4, 6), (2, 2, .6), 260, '#ffe7c4', 3)


def classic(dar):
    """Klasik: inci beyazı stüdyo, porselen ve kobalt cam"""
    gok([(-1, '#dfe8fb'), (0, '#f3f6ff'), (.25, '#cfdcfb'), (1, '#8fb0f5')], 1.0, aydinlik=.75)
    zemin(dama('z', '#f7f9ff', '#9db8f2', .1, damar='#c3d2f7', kat=.7))
    dizilis(mat('a', '#fdfdff', .16, kat=1, alt=.15), mat('b', '#0f3fd0', .06, kat=1, gecir=.35), dar)
    for i, (x, y, r) in enumerate(((-7, 14, 3.4), (7.5, 16, 4.2), (0, 22, 5.5))):
        kure(r, (x, y, r * .55 + 1), mat(f'k{i}', ('#ffd9cc', '#b9cdff', '#ffffff')[i], .35, kat=.6))
    lamba((-5, -3, 7), (0, 3, 0), 520, '#ffffff', 5)
    lamba((7, 6, 5), (2, 2, 1), 420, '#ffb9a0', 3)


def classic_dark(dar):
    """Klasik Koyu: obsidyen siyahı, kenarlarında akkor bakır"""
    gok([(-1, '#020203'), (0, '#0a0708'), (.12, '#1c0d08'), (1, '#040406')], .6)
    zemin(dama('z', '#1b1514', '#050506', .12, damar='#c4561b', kat=.8))
    dizilis(mat('a', '#f08a4b', .2, 1), mat('b', '#101013', .14, kat=1), dar)
    lamba((-9, 9, 5), (0, 2, .8), 1900, '#ff9a52', 2.4)
    lamba((9, 8, 4), (2, 2, .8), 1700, '#ff7f38', 2)
    lamba((0, -4, 7), (0, 3, 0), 520, '#ffe2cc', 4)
    halka(3.3, .05, (0, 19, 4.0), mat('h', '#000000', isik='#ff7a2e', guc=16), (math.pi / 2, 0, 0))
    isiklar(46, ['#ff7a2e', '#ffb27a', '#ff4a12'], (-13, 13), (8, 18), (.1, 7.5), (.015, .045), 26, 4)


def aqua(dar):
    """Okyanus: suyun altında camdan taşlar, yüzeyden süzülen ışık"""
    gok([(-1, '#02213f'), (0, '#0a6c9c'), (.3, '#1fb4cf'), (.7, '#a9f5ee'), (1, '#eafffb')], .8, ('#7fe9ea', 3, .5))
    zemin(dama('z', '#bfeee6', '#127a9c', .3))
    dizilis(mat('a', '#eafffb', .04, gecir=.9, ior=1.33), mat('b', '#0a5f9a', .05, gecir=.55, ior=1.4, kat=1), dar)
    # suyun yüzeyinden düşen ışık ağı
    d = bpy.data.lights.new('g', 'SUN'); d.energy, d.angle, d.color = 5.5, .01, renk('#d9fff4')[:3]
    d.use_nodes = True
    n, l = d.node_tree.nodes, d.node_tree.links
    o = bpy.data.objects.new('g', d); bpy.context.collection.objects.link(o); o.rotation_euler = (.35, .2, 0)
    m = mat('ag', '#ffffff'); n, l = m.node_tree.nodes, m.node_tree.links
    t, v, r, a, e, x = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexVoronoi'), n.new('ShaderNodeValToRGB'), n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeMixShader')
    v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = .75
    g = n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = .8
    k = n.new('ShaderNodeVectorMath'); k.operation = 'ADD'
    l.new(t.outputs['Object'], g.inputs['Vector']); l.new(t.outputs['Object'], k.inputs[0]); l.new(g.outputs['Color'], k.inputs[1]); l.new(k.outputs[0], v.inputs['Vector'])
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .02, .2
    a.inputs[0].default_value, e.inputs[0].default_value = (1, 1, 1, 1), (.16, .22, .26, 1)
    l.new(v.outputs['Distance'], r.inputs['Fac']); l.new(r.outputs['Color'], x.inputs[0]); l.new(a.outputs[0], x.inputs[1]); l.new(e.outputs[0], x.inputs[2])
    l.new(x.outputs[0], n['Material Output'].inputs['Surface'])
    p = zemin(m, 60, 9); p.visible_camera = p.visible_glossy = p.visible_transmission = False
    kum = mat('kum', '#1d8fae', .9)
    arazi(kum, (0, 26, -.6), 80, 16, 9, 3, 1.4)
    ra, bl = random.Random(3), mat('bal', '#ffffff', .02, gecir=1, ior=1.15)
    for _ in range(46): kure(ra.uniform(.03, .16), (ra.uniform(-7, 7), ra.uniform(1.5, 11), ra.uniform(.4, 5.5)), bl)


def neon(dar):
    """Neon: ıslak siyah zeminde pembe ve camgöbeği tüpler"""
    gok([(-1, '#020106'), (0, '#1a0738'), (.12, '#0a0420'), (1, '#03020a')], .7)
    zemin(dama('z', '#141026', '#05040c', .07, kat=1))
    p, c = mat('p', '#000000', isik='#ff2bd6', guc=13), mat('c', '#000000', isik='#19e3ff', guc=11)
    dizilis(mat('a', '#dfe9ff', .1, 1), mat('b', '#120c22', .12, kat=1), dar)
    for i, y in enumerate((8, 12, 17, 23, 30)):
        w = 4.3 + i * .55
        for a, b, m in (((-w, 0), (-w, 7), p), ((w, 0), (w, 7), c), ((-w, 7), (0, 9.6), p), ((w, 7), (0, 9.6), c)):
            u, v = Vector((a[0], y, a[1])), Vector((b[0], y, b[1]))
            o = silindir(.05, (v - u).length, (u + v) / 2, m); o.rotation_euler = (v - u).to_track_quat('Z', 'Y').to_euler()
    lamba((-7, 3, 3), (-2, 2, .8), 700, '#ff2bd6', 2)
    lamba((7, 3, 3), (2, 2, .8), 700, '#19e3ff', 2)
    isiklar(60, ['#ff2bd6', '#19e3ff', '#9d5cff'], (-22, 22), (24, 40), (0, 9), (.03, .1), 14, 7)


def granite(dar):
    """Granit: sisli dağların önünde yontma taş"""
    gok([(-1, '#5d6b78'), (0, '#c9d6df'), (.1, '#aebfcd'), (.5, '#6f8ba5'), (1, '#3f5c7b')], .85, ('#eef4f8', 2.2, .8))
    zemin(dama('z', '#aab3ba', '#4d565e', .55, damar='#e4eaee'))
    dizilis(mat('a', '#d4d8da', .6, tane=.3, tane_olcek=16, koyu='#8f979d', kabart=.25), mat('b', '#3d454c', .5, tane=.3, tane_olcek=16, koyu='#1c2126', kabart=.25), dar)
    for i, (y, h, c) in enumerate(((30, 10, '#5b6d7c'), (52, 21, '#8fa2b1'), (84, 36, '#b9c9d5'))):
        arazi(mat(f'd{i}', c, .95), (0, y, -1), 110 + i * 60, 24, h, 5.3 + i * 3.1, 1.9)
    lamba((-20, 20, 14), (0, 0, 0), 3.2, '#ffe2c2', .03, 'SUN')


def chill(dar):
    """Toprak: kumullarda gün batımı, kumtaşı taşlar"""
    gok([(-1, '#6b2f22'), (0, '#ffc07a'), (.08, '#ff9a5a'), (.25, '#d9606a'), (.6, '#6a3a78'), (1, '#2c2354')], .9, ('#ffd9b0', 2, .5), aydinlik=.6)
    zemin(dama('z', '#eab987', '#a8583a', .75, damar='#f7d7ad'))
    dizilis(mat('a', '#f4cf9d', .75, tane=.3, tane_olcek=9, koyu='#d69f66', kabart=.18), mat('b', '#7c3426', .65, tane=.3, tane_olcek=9, koyu='#4a1b16', kabart=.18), dar)
    for i, (y, h, c) in enumerate(((22, 3.6, '#c9713f'), (36, 6, '#b5553f'), (58, 10, '#9a4550'))):
        arazi(mat(f'k{i}', c, .9), (0, y, -.8), 90 + i * 40, 20, h, 2.2 + i * 1.7, .9)
    kure(5.2, (6 if not dar else 2.4, 95, 9.5), mat('g', '#000000', isik='#ffe2a8', guc=4), golge=False)
    lamba((14, 30, 7), (0, 0, 0), 4.6, '#ff9a55', .04, 'SUN')
    lamba((-6, -4, 5), (0, 2, 0), 160, '#b59cff', 4)


def ruby(dar):
    """Yakut: kırmızı camdan taşlar, kadife perde"""
    gok([(-1, '#14020a'), (0, '#3a0718'), (1, '#12020a')], .6)
    zemin(dama('z', '#7c1230', '#1c0410', .1, damar='#ff9db0', kat=1))
    dizilis(mat('a', '#ffe9ec', .05, gecir=.8, ior=1.5), mat('b', '#e0123c', .04, gecir=.75, ior=1.76), dar)
    # dalgalı perde
    v, f, n = [], [], 700
    for i in range(n):
        x = (i / (n - 1) - .5) * 60
        y = 15 + .55 * math.sin(x * 2.3) + .25 * math.sin(x * 5.1 + 1)
        v += [(x, y, -1), (x, y + .3, 22)]
    for i in range(n - 1): f.append((i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1))
    me = bpy.data.meshes.new('perde'); me.from_pydata(v, [], f); me.materials.append(mat('pr', '#8d0f2c', .75))
    for p in me.polygons: p.use_smooth = True
    bpy.context.collection.objects.link(bpy.data.objects.new('perde', me))
    lamba((-6, 5, 10), (-3, 15, 3), 1500, '#ff6a80', 2, 'SPOT', 70)
    lamba((6, 5, 10), (4, 15, 3), 1500, '#ff6a80', 2, 'SPOT', 70)
    lamba((-6, 6, 4), (-2, 1, .8), 700, '#ffd0d0', 2)
    lamba((7, 6, 5), (3, 1, .8), 1100, '#ff8fa0', 2)
    lamba((0, -4, 6), (0, 3, 0), 200, '#fff0f0', 3)


def forest(dar):
    """Orman: yosun ve huzme, ateş böcekleri"""
    gok([(-1, '#06170e'), (0, '#d7ecc4'), (.12, '#8dbb9a'), (.5, '#2d6450'), (1, '#0a2419')], .75, aydinlik=.45)
    zemin(dama('z', '#a9b58a', '#2f4634', .7, damar='#c9d6a0'))
    dizilis(ahsap('a', '#f3dcae', '#cfa86c', .4), ahsap('b', '#5a3a24', '#2c1a10', .4), dar)
    ra = random.Random(8)
    for y0, y1, n, c, g in ((13, 17, 13, '#0d2a1b', '#143a25'), (20, 27, 24, '#1f5a3c', '#2a6b48'), (32, 42, 34, '#4b9a6b', '#5aa878')):
        gm, ym = mat('g' + c, '#2a1a10' if y0 < 20 else c, .95), mat('y' + c, g, .95)
        for i in range(n):
            x, y = ra.uniform(-1, 1) * (12 + y0 * .75), ra.uniform(y0, y1)
            if y0 < 20 and abs(x) < 3.6: x = math.copysign(3.6 + abs(x), x)
            h = ra.uniform(7, 12)
            silindir(.16, 2.4, (x, y, 1), gm)
            for k in range(6): koni((1.75 - k * .25) * h / 9, h * .3, (x, y, 1.6 + k * h * .14), ym, 14)
    lamba((-8, 26, 16), (2, 0, 0), 3.6, '#fff0c4', .05, 'SUN')
    lamba((5, -4, 5), (1, 2, .5), 170, '#c7ffd8', 3)
    isiklar(70, ['#eaff8a', '#b8ff6a', '#fff3a0'], (-9, 9), (1.5, 13), (.2, 5), (.012, .03), 60, 5)


def retro(dar):
    """Retro Dalga: krom taşlar, ızgara deniz ve çizgili güneş"""
    gok([(-1, '#0b0322'), (0, '#ff5fa8'), (.06, '#b52d9c'), (.3, '#4a1a86'), (1, '#0e0630')], .8, aydinlik=.7)
    m = mat('z', '#0b0420', .1, kat=1); n, l = m.node_tree.nodes, m.node_tree.links
    t, b = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexBrick')
    b.offset, b.squash = 0, 1
    for k, v in (('Scale', 1), ('Mortar Size', .022), ('Brick Width', 1.5), ('Row Height', 1.5), ('Mortar Smooth', .2)): b.inputs[k].default_value = v
    b.inputs['Color1'].default_value = b.inputs['Color2'].default_value = (0, 0, 0, 1); b.inputs['Mortar'].default_value = renk('#ff3fc4')
    l.new(t.outputs['Object'], b.inputs['Vector']); l.new(b.outputs['Color'], n['Principled BSDF'].inputs['Emission Color']); n['Principled BSDF'].inputs['Emission Strength'].default_value = 5
    zemin(m)
    dizilis(mat('a', '#f4f0ff', .05, 1), mat('b', '#a12bd8', .08, 1), dar)
    for i in range(26):  # güneş: yatay dilimler, aşağı indikçe aralık açılır
        z0, r = i / 26 * 2 - 1, 11.
        if z0 < .35 and i % 2: continue
        w = r * math.sqrt(max(0, 1 - z0 * z0)); kal = 2 * r / 26 * (1.02 if z0 >= .35 else 1.25)
        c = ['#ff2f92', '#ff5a7a', '#ff8a5c', '#ffb84d', '#ffe08a'][min(4, int((z0 + 1) * 2.5))]
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 78, 7.5 + z0 * r)); o = nesne(mat(f'gs{i}', '#000000', isik=c, guc=2.6), golge=False); o.scale = (2 * w, .1, kal)
    arazi(mat('dg', '#2a0f5c', .7), (-46, 62, -1), 62, 22, 15, 4.4, 1.7, 60)
    arazi(mat('dg2', '#2a0f5c', .7), (46, 62, -1), 62, 22, 15, 9.1, 1.7, 60)
    lamba((-7, 4, 5), (-2, 1, 1), 500, '#5ff3ff', 2.5)
    lamba((0, 16, 7), (0, 0, 1), 1300, '#ff7ab8', 5)


def gold(dar):
    """Altın: siyah mermer üzerinde külçe altın"""
    gok([(-1, '#0a0703'), (0, '#3a2708'), (.2, '#171004'), (1, '#070502')], .9)
    zemin(dama('z', '#2a2115', '#070604', .08, damar='#ffcc55', kat=1))
    dizilis(mat('a', '#ffc43d', .16, 1), mat('b', '#0d0a07', .1, kat=1), dar)
    al = mat('k', '#ffbe32', .22, 1)
    for x in (-9.5, -5.6, 5.6, 9.5):
        silindir(.72, 14, (x, 15, 7), mat('su', '#14100a', .12, kat=1))
        for z in (.25, .75, 9.5, 10): halka(.8, .09, (x, 15, z), al)
    lamba((-8, 6, 7), (-2, 1, .8), 1300, '#ffe0a0', 3)
    lamba((8, 6, 6), (3, 1, .8), 1300, '#ffd27a', 3)
    lamba((0, -4, 7), (0, 3, 0), 700, '#fff4dc', 4)
    isiklar(90, ['#ffd25a', '#ffe9ae', '#ffb52e'], (-11, 11), (6, 20), (.2, 9), (.012, .05), 26, 11)


def stardust(dar):
    """Yıldız Tozu: uzayda yüzen tahta, bulutsu ve halkalı gezegen"""
    gok([(-1, '#0a0420'), (-.1, '#1a0a4a'), (.15, '#5a1f9a'), (.45, '#24106a'), (1, '#070318')], .9, ('#ff7ad0', 2.6, .85))
    a, b = mat('z1', '#cdbcff', .12, kat=1), mat('z2', '#2a1466', .1, kat=1)
    ra = random.Random(2)
    for i in range(-8, 9):
        for j in range(-3, 13):
            uz = max(abs(i) - 3, j - 6, 0)
            if ra.random() < uz * .13: continue
            bpy.ops.mesh.primitive_cube_add(size=1, location=((i + .5) * 1.5, j * 1.5, -.15 - ra.random() * uz * .28)); o = nesne(a if (i + j) % 2 else b); o.scale = (1.46, 1.46, .28)
            m = o.modifiers.new('b', 'BEVEL'); m.width = .03; m.segments = 2
    dizilis(mat('a', '#f6ecff', .1, gecir=.45, kat=1), mat('b', '#4a1fb0', .12, 1), dar)
    x = 3.0 if dar else 11
    kure(4.6, (x, 38, 8.2), mat('gz', '#ff9ad2', .6, tane=.5, tane_olcek=.5, koyu='#7a3fd0'))
    halka(7.4, .34, (x, 38, 8.2), mat('hl', '#ffd9f0', .5, isik='#ffb0e0', guc=.8), (1.25, .35, 0)).scale[2] = .12
    isiklar(240, ['#ffffff', '#ffd9f4', '#bcd0ff'], (-50, 50), (45, 70), (-14, 40), (.03, .1), 20, 3)
    lamba((-8, 5, 7), (0, 2, .6), 1100, '#ff9ae0', 3)
    lamba((8, 2, 6), (2, 2, .6), 800, '#8fb0ff', 3)


def ay_yildiz(yer, g, m, d=0.):
    """29 Ekim bayrağı: ölçüler Türk Bayrağı Tüzüğü'nden (G en)"""
    x0, y0, z0 = yer
    boy = 1.5 * g
    dalga = lambda u, w: .22 * math.sin(u * 2.1 + d) * (u / boy + .15) + .06 * math.sin(u * 4.3 + w)
    kirmizi, beyaz = m
    n1, n2 = 260, 174

    def ic(u, w):
        w -= g / 2
        if math.hypot(u - g / 2, w) <= g / 4 and math.hypot(u - g / 2 - .0625 * g, w) > g / 5: return True
        r = g / 8; cx = g / 2 + .0625 * g - g / 5 + g / 3 + r  # yıldız çemberi ayın iç kenarından G/3 sonra başlar
        px, py = -(u - cx), w  # bir ucu göndere bakar
        a = math.atan2(py, px); rr = math.hypot(px, py)
        k = 2 * math.pi / 5; a = abs((a + k / 2) % k - k / 2)
        ri = r * math.cos(2 * math.pi / 5) / math.cos(math.pi / 5)
        x1, y1, x2, y2 = r, 0, ri * math.cos(k / 2), ri * math.sin(k / 2)
        qx, qy = rr * math.cos(a), rr * math.sin(a)
        return (x2 - x1) * (qy - y1) - (y2 - y1) * (qx - x1) >= 0
    v = [(x0 + i / n1 * boy, y0 + dalga(i / n1 * boy, j), z0 + j / n2 * g) for j in range(n2 + 1) for i in range(n1 + 1)]
    f, mi = [], []
    for j in range(n2):
        for i in range(n1):
            a = j * (n1 + 1) + i
            f.append((a, a + 1, a + n1 + 2, a + n1 + 1)); mi.append(1 if ic((i + .5) / n1 * boy, (j + .5) / n2 * g) else 0)
    me = bpy.data.meshes.new('bayrak'); me.from_pydata(v, [], f); me.materials.append(kirmizi); me.materials.append(beyaz)
    for p, k in zip(me.polygons, mi): p.material_index, p.use_smooth = k, True
    bpy.context.collection.objects.link(bpy.data.objects.new('bayrak', me))


def ekim29(dar):
    """29 Ekim: bayrak, fişekler, kırmızı beyaz taşlar"""
    gok([(-1, '#12030a'), (0, '#7a1428'), (.15, '#3c0a1c'), (1, '#0c0310')], .9)
    zemin(dama('z', '#f3e6e4', '#a30f22', .12, kat=1))
    dizilis(mat('a', '#ffffff', .16, kat=1), mat('b', '#d4001c', .12, kat=1), dar)
    bz = (mat('kr', '#d8001a', .6), mat('by', '#ffffff', .6))
    direk = mat('dr', '#f5e9d8', .25, 1)
    for x, y, z, g in (((-1.9, 13, 3.2, 2.7),) if dar else ((-6.2, 13, 2.3, 2.7), (2.5, 13, 2.3, 2.7))):
        ay_yildiz((x, y, z), g, bz, x)
        silindir(.05, 12, (x - .05, y, z + g - 5.8), direk)
    ra = random.Random(6)
    for x, z, c in ((-15, 9, '#ff5a4a'), (0, 10, '#ffe9c0'), (15.5, 8, '#ffcf5a'), (-7.5, 12.5, '#ffcf5a'), (8, 13, '#ff7a6a')):
        m = mat('f' + c + str(x), '#000000', isik=c, guc=24)
        for k in range(70):
            a, b, r = ra.uniform(0, 6.283), math.acos(ra.uniform(-1, 1)), ra.uniform(1.5, 3.4)
            kure(.055, (x + r * math.sin(b) * math.cos(a), 34 + r * math.cos(b), z + r * math.sin(b) * math.sin(a)), m, golge=False)
    lamba((-6, -2, 7), (-1, 8, 2), 1100, '#fff0e8', 3)
    lamba((7, 2, 6), (2, 4, 1), 800, '#ff9a8a', 3)


def nisan23(dar):
    """23 Nisan: mavi gök, balonlar, oyuncak gibi taşlar"""
    gok([(-1, '#8fd0ff'), (0, '#eafaff'), (.2, '#a5dcff'), (1, '#3f9cf0')], 1.0, aydinlik=.8)
    zemin(dama('z', '#fff6da', '#8bd672', .35, kat=.5))
    dizilis(mat('a', '#ffcf3d', .18, kat=1), mat('b', '#ff5a5f', .18, kat=1), dar)
    ra = random.Random(12)
    bul = mat('bl', '#ffffff', .9, alt=.2)
    for x, y, z, s in ((-15, 40, 11, 2.2), (13, 44, 13, 2.6), (0, 52, 16, 2.4), (-26, 50, 17, 2.4), (27, 48, 9, 2)):
        for _ in range(11): kure(s * ra.uniform(.5, 1), (x + ra.uniform(-1.9, 1.9) * s, y + ra.uniform(-.7, .7) * s, z + ra.uniform(-.25, .45) * s), bul)
    rk = ['#ff4f5e', '#ffc42e', '#3fc1ff', '#7bd64f', '#ff8fcb', '#a877ff', '#ff8a3c']
    ip = mat('ip', '#ffffff', .6)
    for i in range(22 if not dar else 13):
        x = (ra.uniform(3.2, 9) * (1 if i % 2 else -1)) if not dar else ra.uniform(-3, 3)
        y, z, r = ra.uniform(6, 15), ra.uniform(2.8, 7.5), ra.uniform(.42, .62)
        m = mat(f'bn{i}', rk[i % 7], .12, kat=1, gecir=.12)
        kure(r, (x, y, z), m).scale = (1, 1, 1.2); koni(.09, .13, (x, y, z - r * 1.24), m, 12); silindir(.008, 2.2, (x, y, z - r * 1.2 - 1.1), ip)
    for i, (y, h, c) in enumerate(((26, 4, '#79cc63'), (40, 7, '#9bdc86'))): arazi(mat(f't{i}', c, .9), (0, y, -1), 100, 18, h, 1.3 + i * 2, .8)
    lamba((-9, -4, 14), (0, 4, 0), 3.4, '#fff3d6', .12, 'SUN')


def xmas(dar):
    """X-mas: karlı gece, ışıklı çamlar"""
    gok([(-1, '#0a1530'), (0, '#35588f'), (.12, '#1d3a70'), (.5, '#0e1f4a'), (1, '#060d26')], .8, ('#54e0b8', 1.6, .42))
    zemin(dama('z', '#f2f7ff', '#8fb3dd', .5, kat=.3))
    kar = mat('kar', '#f7fbff', .7, alt=.3)
    L = dizilis(mat('a', '#f5f0e6', .25, kat=.8), mat('b', '#c01f30', .16, kat=1), dar)
    for t, x, y, m, d in L:  # taşların diplerinde kar
        o = kure(.62, (x, y, -.02), kar); o.scale = (1, 1, .16)
    arazi(kar, (0, 15, -.7), 60, 10, 2.2, 6.1, .8); arazi(kar, (0, 34, -1), 110, 22, 6, 3.4, .9)
    ra, ym = random.Random(4), mat('ym', '#12442f', .9)
    ls = [mat('n' + c, '#000000', isik=c, guc=30) for c in ('#ffcf5a', '#ff4a4a', '#5ad1ff', '#7cff9a')]
    agac = [(-5.2, 12, 7.5), (5.6, 12.5, 8), (-9.6, 15, 9), (10, 16, 9.5), (-2.4, 21, 7), (2.8, 22, 7.5), (-15, 22, 10), (15.5, 23, 10), (0, 30, 8), (-8, 30, 9), (8, 31, 9)]
    if dar: agac = [(-2.6, 11, 6), (2.9, 12, 6.6), (0, 19, 6), (-5, 18, 8), (5.2, 19, 8)]
    for x, y, h in agac:
        for k in range(6):
            r, z = (1.95 - k * .3) * h / 8, .7 + k * h * .15
            koni(r, h * .3, (x, y, z + h * .15), ym, 20); koni(r * .8, h * .2, (x, y, z + h * .205), kar, 20)
            for q in range(9 - k):
                a = ra.uniform(0, 6.283); kure(.045, (x + r * .93 * math.cos(a), y - abs(r * .93 * math.sin(a)), z + .12 + ra.uniform(0, .2)), ra.choice(ls), golge=False)
        kure(.17, (x, y, .7 + h * 1.09), ls[0], golge=False)
    pf = mat('kr', '#ffffff', .8, isik='#ffffff', guc=.7)
    for _ in range(330): kure(ra.uniform(.012, .035), (ra.uniform(-9, 9), ra.uniform(-2.5, 14), ra.uniform(0, 8)), pf, golge=False)
    lamba((-7, 6, 8), (0, 2, 0), 800, '#a9c8ff', 4)
    lamba((6, -3, 5), (1, 2, .5), 420, '#ffd9a0', 3)


TEMALAR = {'salon': salon, 'classic': classic, 'classic-dark': classic_dark, 'aqua': aqua, 'neon': neon, 'granite': granite, 'chill': chill, 'ruby': ruby,
           'forest': forest, 'retro': retro, 'gold': gold, 'stardust': stardust, 'ekim29': ekim29, 'nisan23': nisan23, 'xmas': xmas}
KAMERA = {'aqua': dict(f=1.6), 'retro': dict(f=2.2), 'granite': dict(f=1.8), 'stardust': dict(yuk=1.7, f=1.6), 'nisan23': dict(f=1.8), 'ekim29': dict(f=1.6)}


ISIK = {'classic': 1.17, 'nisan23': 1.1, 'gold': 1.22, 'ruby': 1.2, 'forest': 1.16, 'classic-dark': 1.12, 'neon': 1.1}


def kaydet(png):
    """Son ışık ayarı ve webp; yatay sahneden tema listesinin küçük resmi de çıkar"""
    from PIL import Image, ImageEnhance
    from isik import yumusat
    ad = os.path.basename(png)[:-4]
    im = ImageEnhance.Brightness(Image.open(png).convert('RGB')).enhance(ISIK.get(ad.removesuffix('-dar'), 1))
    im = yumusat(im, ad)
    im.save(png[:-4] + '.webp', quality=86, method=6)
    if not ad.endswith('-dar'):
        im.crop((1040, 190, 1600, 750)).resize((96, 96), Image.LANCZOS).save(png[:-4] + '-kucuk.webp', quality=88, method=6)


def ciz(ad, dar, yol, hizli):
    taslar3b.AGLAR.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    TEMALAR[ad](dar)
    kamera(dar, **KAMERA.get(ad, {}))
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces, s.cycles.transmission_bounces = (10 if hizli else 16), True, 8, 8
    s.cycles.sample_clamp_indirect, s.cycles.adaptive_threshold = 6, .05
    s.render.resolution_x, s.render.resolution_y = (760, 1370) if dar else (1600, 900)
    s.render.resolution_percentage = 40 if hizli else 100
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    gecici = os.path.join(yol, f'{ad}{"-dar" if dar else ""}.png')
    s.render.filepath = gecici
    bpy.ops.render.render(write_still=True)
    if not hizli:
        kaydet(gecici)


if __name__ == '__main__':
    yol, *ek = sys.argv[1:]
    hizli = '--hizli' in ek
    os.makedirs(yol, exist_ok=True)
    if '--kaydet' in ek:  # çizilmiş png'lerden yalnızca webp üretir
        for f in sorted(os.listdir(yol)):
            if f.endswith('.png'): kaydet(os.path.join(yol, f))
        sys.exit()
    for t in [x for x in ek if x in TEMALAR] or TEMALAR:
        for dar in ((False,) if '--yatay' in ek else (False, True)):
            ciz(t, dar, os.path.abspath(yol), hizli)
            print('ÇİZİLDİ', t, 'dar' if dar else 'yatay', flush=True)
