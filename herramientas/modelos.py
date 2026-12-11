# Genera los modelos de los personajes y los exporta a vista-previa/modelos/*.glb
# Uso: blender --background --python herramientas/modelos.py
import bpy, bmesh, math, os
from mathutils import Matrix, Vector, Euler

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "vista-previa", "modelos")
os.makedirs(OUT, exist_ok=True)
MATS = {}
rad = math.radians


def lin(c):
    return ((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92


def mat(hexv):
    if hexv in MATS:
        return MATS[hexv]
    m = bpy.data.materials.new("m_%06x" % hexv)
    try:
        m.use_nodes = True
    except Exception:
        pass
    r, g, b = ((hexv >> 16) & 255) / 255, ((hexv >> 8) & 255) / 255, (hexv & 255) / 255
    bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (lin(r), lin(g), lin(b), 1)
    bsdf.inputs["Roughness"].default_value = 0.9
    MATS[hexv] = m
    return m


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()


def empty(name, parent=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    e.parent = parent
    e.location = loc
    e.rotation_euler = rot
    return e


def finish(name, bm, color, parent, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(mat(color))
    ob.parent = parent
    return ob


def ell(name, loc, sc, color, parent, rot=(0, 0, 0), deform=None, seg=32):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1)
    M = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((sc[0], sc[1], sc[2], 1))
    for v in bm.verts:
        if deform:
            v.co = deform(v.co.copy())
        v.co = M @ v.co
    return finish(name, bm, color, parent)


def loft(name, rings, color, parent, n=20, sub=1):
    """rings: [((x,y,z), rx, ry)] secciones elipticas horizontales."""
    bm = bmesh.new()
    loops = []
    for (c, rx, ry) in rings:
        loops.append([bm.verts.new((c[0] + math.cos(a) * rx, c[1] + math.sin(a) * ry, c[2]))
                      for a in [i / n * math.tau for i in range(n)]])
    for a, b in zip(loops, loops[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((a[i], a[j], b[j], b[i]))
    for loop, c in ((loops[0], rings[0][0]), (loops[-1], rings[-1][0])):
        cv = bm.verts.new(c)
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((loop[i], loop[j], cv))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = finish(name, bm, color, parent)
    if sub:
        s = ob.modifiers.new("sub", "SUBSURF")
        s.levels = s.render_levels = sub
    return ob


def chain(name, pts, radii, color, parent, sub=2):
    me = bpy.data.meshes.new(name)
    me.from_pydata([Vector(p) for p in pts], [(i, i + 1) for i in range(len(pts) - 1)], [])
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(mat(color))
    ob.parent = parent
    md = ob.modifiers.new("skin", "SKIN")
    md.use_smooth_shade = True
    sv = me.skin_vertices[0].data
    for i, r in enumerate(radii):
        sv[i].radius = (r, r)
        sv[i].use_root = (i == 0)
    s = ob.modifiers.new("sub", "SUBSURF")
    s.levels = s.render_levels = sub
    return ob


def rbox(name, loc, size, color, parent, rot=(0, 0, 0), bevel=0.3):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    M = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((size[0], size[1], size[2], 1))
    for v in bm.verts:
        v.co = M @ v.co
    ob = finish(name, bm, color, parent)
    b = ob.modifiers.new("bev", "BEVEL")
    b.width = min(size) * bevel
    b.segments = 3
    return ob


def disc(name, loc, r, depth, color, parent, seg=40):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=depth)
    for v in bm.verts:
        v.co = v.co + Vector(loc)
    ob = finish(name, bm, color, parent, smooth=False)
    b = ob.modifiers.new("bev", "BEVEL")
    b.width = depth * 0.35
    b.segments = 2
    return ob


def star(name, loc, r, depth, color, parent):
    bm = bmesh.new()
    pts = []
    for i in range(10):
        a = i / 10 * math.tau + math.pi / 2
        rr = r if i % 2 == 0 else r * 0.45
        pts.append((math.cos(a) * rr, math.sin(a) * rr))
    top = [bm.verts.new((x + loc[0], y + loc[1], loc[2] + depth / 2)) for x, y in pts]
    bot = [bm.verts.new((x + loc[0], y + loc[1], loc[2] - depth / 2)) for x, y in pts]
    bm.faces.new(top)
    bm.faces.new(list(reversed(bot)))
    for i in range(10):
        j = (i + 1) % 10
        bm.faces.new((top[i], bot[i], bot[j], top[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return finish(name, bm, color, parent, smooth=False)


def export(name):
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + ".glb"), export_format="GLB", export_apply=True)
    print("EXPORTADO", name)


# =====================================================================
# SANTINO  (mira hacia -Y, altura ~1.17 m)
# =====================================================================
def santino():
    reset()
    R = empty("Santino")
    SKIN, HOOD, JEAN, HAIR = 0xf6cfae, 0x2e3550, 0x4668a8, 0x5b3a22
    YEL, BOOT, LEATHER, WHITE, DARK = 0xf2c531, 0x7a4a2a, 0x8a5a30, 0xffffff, 0x1c1210

    # piernas y botas
    for s in (-1, 1):
        x = 0.07 * s
        loft("pierna", [((x, 0, 0.52), 0.068, 0.072), ((x, 0, 0.42), 0.062, 0.064), ((x, -0.004, 0.31), 0.054, 0.056),
                        ((x * 1.05, 0, 0.2), 0.048, 0.05), ((x * 1.05, 0, 0.11), 0.046, 0.046)], JEAN, R)
        loft("bota", [((x * 1.05, 0, 0.165), 0.058, 0.058), ((x * 1.05, 0, 0.1), 0.054, 0.055), ((x * 1.05, -0.005, 0.03), 0.052, 0.056)], BOOT, R)
        loft("botaVuelta", [((x * 1.05, 0, 0.18), 0.063, 0.063), ((x * 1.05, 0, 0.15), 0.063, 0.063)], 0xa56a3c, R)
        ell("pie", (x * 1.05, -0.045, 0.036), (0.054, 0.092, 0.037), BOOT, R)

    # torso (buzo) con ruedo, cintura y hombros
    loft("buzo", [((0, 0, 0.455), 0.138, 0.108), ((0, 0, 0.52), 0.132, 0.102), ((0, 0, 0.6), 0.118, 0.09),
                  ((0, 0, 0.7), 0.124, 0.094), ((0, 0, 0.775), 0.13, 0.09), ((0, 0, 0.82), 0.095, 0.072), ((0, 0, 0.845), 0.052, 0.046)], HOOD, R)
    loft("ruedo", [((0, 0, 0.45), 0.142, 0.112), ((0, 0, 0.478), 0.14, 0.11)], YEL, R)
    loft("cinturon", [((0, 0, 0.555), 0.131, 0.102), ((0, 0, 0.59), 0.126, 0.098)], LEATHER, R)
    rbox("hebilla", (0, -0.1, 0.572), (0.05, 0.016, 0.044), YEL, R)
    ell("cuelloBuzo", (0, 0.004, 0.838), (0.088, 0.078, 0.03), HOOD, R)
    ell("capucha", (0, 0.075, 0.85), (0.105, 0.07, 0.065), HOOD, R)
    for s in (-1, 1):
        chain("cordon", [(0.026 * s, -0.082, 0.81), (0.03 * s, -0.096, 0.73)], [0.006, 0.006], WHITE, R, sub=1)
    loft("cuello", [((0, 0, 0.82), 0.04, 0.04), ((0, 0, 0.9), 0.04, 0.04)], SKIN, R)

    # brazos: derecho (-x) con la espada, izquierdo (+x) con el escudo
    chain("brazoD", [(-0.135, 0, 0.775), (-0.195, 0.01, 0.63), (-0.232, -0.05, 0.505)], [0.05, 0.043, 0.038], HOOD, R)
    chain("brazoI", [(0.135, 0, 0.775), (0.2, 0.0, 0.64), (0.238, -0.075, 0.565)], [0.05, 0.043, 0.038], HOOD, R)
    ell("punoD", (-0.234, -0.056, 0.492), (0.043, 0.043, 0.02), YEL, R, rot=(rad(-25), 0, 0))
    ell("punoI", (0.24, -0.085, 0.558), (0.043, 0.02, 0.043), YEL, R, rot=(rad(-20), 0, 0))
    ell("manoD", (-0.238, -0.07, 0.458), (0.036, 0.04, 0.045), SKIN, R)
    ell("manoI", (0.243, -0.118, 0.548), (0.036, 0.045, 0.04), SKIN, R)

    # cabeza
    def head_def(c):
        if c.z < 0:
            k = 1 - 0.3 * c.z * c.z
            c.x *= k
            c.y *= 1 - 0.22 * c.z * c.z
            c.y -= 0.05 * c.z * c.z
        return c
    HZ = 1.0
    ell("cabeza", (0, 0, HZ), (0.138, 0.13, 0.134), SKIN, R, deform=head_def, seg=40)
    for s in (-1, 1):
        ell("oreja", (0.134 * s, 0.012, HZ - 0.015), (0.02, 0.03, 0.04), SKIN, R)
        ell("f_orejaInt", (0.142 * s, 0.006, HZ - 0.015), (0.01, 0.018, 0.026), 0xe9b596, R)
        # ojos grandes estilo dibujo animado
        ex = 0.054 * s
        ell("f_ojoBlanco", (ex, -0.104, HZ - 0.008), (0.031, 0.013, 0.04), WHITE, R, rot=(0, 0, rad(-12) * s))
        ell("f_iris", (ex, -0.111, HZ - 0.012), (0.023, 0.008, 0.032), 0x6a3f1e, R, rot=(0, 0, rad(-12) * s))
        ell("f_pupila", (ex, -0.1155, HZ - 0.014), (0.013, 0.005, 0.02), DARK, R, rot=(0, 0, rad(-12) * s))
        ell("f_brillo", (ex + 0.009, -0.119, HZ + 0.006), (0.007, 0.003, 0.009), WHITE, R)
        ell("f_parpado", (ex, -0.108, HZ + 0.03), (0.034, 0.01, 0.008), DARK, R, rot=(0, rad(8) * s, rad(-12) * s))
        ell("f_ceja", (ex + 0.002 * s, -0.117, HZ + 0.056), (0.03, 0.009, 0.007), HAIR, R, rot=(0, rad(-10) * s, rad(-12) * s))
        ell("f_rubor", (0.088 * s, -0.094, HZ - 0.05), (0.024, 0.008, 0.014), 0xf5a79a, R, rot=(0, 0, rad(-35) * s))
    ell("f_nariz", (0, -0.134, HZ - 0.035), (0.012, 0.01, 0.009), 0xeebb98, R)
    chain("f_boca", [(-0.034, -0.109, HZ - 0.066), (-0.012, -0.118, HZ - 0.08), (0.012, -0.118, HZ - 0.08), (0.034, -0.109, HZ - 0.066)],
          [0.004, 0.005, 0.005, 0.004], 0x9a3b2e, R, sub=1)

    # pelo castano lacio con flequillo al costado
    ell("pelo", (0, 0.014, HZ + 0.058), (0.149, 0.152, 0.108), HAIR, R, seg=40)
    ell("peloNuca", (0, 0.058, HZ - 0.012), (0.137, 0.105, 0.118), HAIR, R)
    for s in (-1, 1):
        ell("patilla", (0.128 * s, -0.03, HZ - 0.005), (0.02, 0.04, 0.062), HAIR, R, rot=(rad(8), 0, 0))
    fringe = [(-0.098, -0.092, 0.046, 26), (-0.062, -0.116, 0.05, 22), (-0.022, -0.128, 0.052, 20), (0.02, -0.127, 0.05, 18), (0.06, -0.115, 0.046, 14), (0.096, -0.09, 0.044, 8)]
    for i, (x, y, h, ang) in enumerate(fringe):
        ell("mechon", (x, y, HZ + 0.082 - 0.004 * i), (0.034, 0.02, h * 0.82), HAIR, R, rot=(rad(-10), rad(ang), 0))
    ell("remolino", (0.03, 0.03, HZ + 0.165), (0.03, 0.045, 0.022), HAIR, R, rot=(rad(25), rad(20), 0))
    ell("remolino", (-0.03, 0.06, HZ + 0.15), (0.03, 0.05, 0.022), HAIR, R, rot=(rad(35), rad(-20), 0))
    for x, ang in ((-0.07, -14), (0, 0), (0.07, 14)):
        ell("puntaNuca", (x, 0.125, HZ - 0.09), (0.03, 0.028, 0.05), HAIR, R, rot=(rad(-28), 0, rad(ang)))

    # mochila
    rbox("mochila", (0, 0.142, 0.675), (0.2, 0.1, 0.24), 0xd8402f, R, bevel=0.42)
    rbox("mochilaBolsillo", (0, 0.196, 0.63), (0.13, 0.03, 0.1), YEL, R, bevel=0.4)
    rbox("mochilaTapa", (0, 0.15, 0.775), (0.205, 0.108, 0.06), 0xb8301f, R, bevel=0.42)
    for s in (-1, 1):
        chain("correa", [(0.075 * s, 0.1, 0.79), (0.085 * s, 0.0, 0.862), (0.08 * s, -0.09, 0.79), (0.085 * s, -0.098, 0.66), (0.09 * s, 0.06, 0.6)],
              [0.012] * 5, LEATHER, R, sub=1)

    # espada de madera en la mano derecha
    S = empty("Espada", R, (-0.238, -0.078, 0.452), (rad(58), rad(-6), 0))
    rbox("hoja", (0, 0, 0.25), (0.052, 0.016, 0.4), 0xdcb277, S, bevel=0.35)
    ell("hojaPunta", (0, 0, 0.455), (0.026, 0.008, 0.05), 0xdcb277, S)
    rbox("guarda", (0, 0, 0.04), (0.15, 0.032, 0.032), LEATHER, S, bevel=0.4)
    chain("mango", [(0, 0, -0.075), (0, 0, 0.03)], [0.016, 0.016], 0x6a4324, S, sub=1)
    ell("pomo", (0, 0, -0.095), (0.022, 0.022, 0.022), YEL, S)

    # escudo en el antebrazo izquierdo
    E = empty("Escudo", R, (0.292, -0.07, 0.59), (rad(8), rad(90), rad(-18)))
    disc("escudoBorde", (0, 0, 0), 0.17, 0.022, YEL, E)
    disc("escudoFrente", (0, 0, 0.006), 0.145, 0.024, 0x3f82d8, E)
    star("escudoEstrella", (0, 0, 0.022), 0.085, 0.012, YEL, E)

    export("santino")


# =====================================================================
# KIRA  (bulldog frances atigrada, mira hacia -Y)
# =====================================================================
def kira():
    reset()
    R = empty("Kira")
    D, D2, G, PINK, BLK = 0x3a2e24, 0x2a211a, 0x9a948c, 0xd9a0a0, 0x120e0c
    ell("cuerpo", (0, 0.03, 0.215), (0.108, 0.19, 0.1), D, R)
    ell("pecho", (0, -0.1, 0.225), (0.112, 0.105, 0.11), D, R)
    ell("pechoBlanco", (0, -0.168, 0.2), (0.055, 0.04, 0.07), 0xf4efe6, R)
    ell("cuello", (0, -0.17, 0.3), (0.085, 0.08, 0.075), D, R)
    ell("manchaNuca", (0, -0.14, 0.352), (0.062, 0.058, 0.03), 0xf7f3ea, R, rot=(rad(-20), 0, 0))
    # vetas atigradas
    for i, y in enumerate((-0.04, 0.03, 0.1, 0.16)):
        ell("veta", (0, y, 0.262 - 0.004 * i), (0.105 - 0.006 * i, 0.012, 0.062), 0x6b5236, R, rot=(rad(-10), 0, 0))
    # cabeza
    ell("cabeza", (0, -0.25, 0.36), (0.108, 0.095, 0.092), D, R, seg=40)
    ell("frente", (0, -0.285, 0.395), (0.07, 0.05, 0.04), D, R)
    ell("hocico", (0, -0.33, 0.325), (0.07, 0.04, 0.042), G, R)
    for s in (-1, 1):
        ell("cachete", (0.036 * s, -0.338, 0.305), (0.04, 0.034, 0.034), G, R)
        ell("orejaExt", (0.072 * s, -0.225, 0.47), (0.04, 0.014, 0.072), D2, R, rot=(rad(-8), rad(14) * s, rad(-18) * s))
        ell("f_orejaInt", (0.07 * s, -0.236, 0.466), (0.026, 0.008, 0.054), PINK, R, rot=(rad(-8), rad(14) * s, rad(-18) * s))
        ell("f_ojo", (0.054 * s, -0.325, 0.372), (0.021, 0.012, 0.022), BLK, R)
        ell("f_brillo", (0.058 * s, -0.336, 0.38), (0.006, 0.003, 0.006), 0xffffff, R)
        ell("f_ceja", (0.054 * s, -0.318, 0.402), (0.026, 0.012, 0.008), D2, R, rot=(0, rad(-12) * s, 0))
    ell("f_trufa", (0, -0.368, 0.338), (0.024, 0.014, 0.016), BLK, R)
    chain("f_boca", [(-0.04, -0.362, 0.295), (-0.016, -0.372, 0.283), (0, -0.37, 0.29), (0.016, -0.372, 0.283), (0.04, -0.362, 0.295)],
          [0.004] * 5, BLK, R, sub=1)
    ell("f_lengua", (0, -0.368, 0.272), (0.016, 0.01, 0.018), 0xe8707a, R)
    # patas
    for s in (-1, 1):
        chain("pataDel", [(0.075 * s, -0.13, 0.17), (0.08 * s, -0.14, 0.035)], [0.038, 0.03], D, R)
        chain("pataTras", [(0.07 * s, 0.15, 0.17), (0.085 * s, 0.185, 0.1), (0.08 * s, 0.17, 0.035)], [0.05, 0.034, 0.028], D, R)
        ell("mano", (0.08 * s, -0.155, 0.024), (0.036, 0.046, 0.024), 0xf4efe6, R)
        ell("pie", (0.08 * s, 0.158, 0.024), (0.034, 0.046, 0.024), D, R)
    ell("cola", (0, 0.215, 0.26), (0.026, 0.03, 0.026), D2, R)
    # collar
    loft("collar", [((0, -0.185, 0.262), 0.086, 0.078), ((0, -0.185, 0.282), 0.084, 0.076)], 0xd8402f, R)
    ell("medalla", (0, -0.262, 0.248), (0.018, 0.008, 0.018), 0xf2c531, R)
    export("kira")


# =====================================================================
# LOLA  (pequines dorada de pelo largo, mira hacia -Y)
# =====================================================================
def lola():
    reset()
    R = empty("Lola")
    F, L, E, M, BLK = 0xdcaa62, 0xeecb92, 0xb07c3a, 0x4a3526, 0x120e0c
    ell("cuerpo", (0, 0.02, 0.15), (0.105, 0.17, 0.095), F, R)
    ell("melena", (0, -0.11, 0.165), (0.115, 0.085, 0.115), L, R)
    # faldon de pelo largo a los costados
    for s in (-1, 1):
        for i, y in enumerate((-0.09, -0.03, 0.04, 0.1, 0.15)):
            ell("faldon", (0.088 * s, y, 0.085), (0.04, 0.05, 0.075), L if i % 2 else F, R, rot=(0, rad(-14) * s, 0))
        ell("pataDel", (0.062 * s, -0.115, 0.03), (0.036, 0.046, 0.03), L, R)
        ell("pataTras", (0.066 * s, 0.14, 0.03), (0.036, 0.046, 0.03), L, R)
    # cola en penacho sobre el lomo
    ell("cola", (0, 0.15, 0.27), (0.06, 0.085, 0.06), L, R, rot=(rad(25), 0, 0))
    ell("colaPunta", (0, 0.085, 0.292), (0.05, 0.07, 0.04), F, R, rot=(rad(-15), 0, 0))
    for s in (-1, 1):
        ell("colaMechon", (0.045 * s, 0.14, 0.25), (0.035, 0.07, 0.045), L, R, rot=(rad(20), 0, rad(20) * s))
    # cabeza
    ell("cabeza", (0, -0.2, 0.262), (0.09, 0.08, 0.078), F, R, seg=40)
    ell("copete", (0, -0.2, 0.325), (0.055, 0.05, 0.03), L, R)
    ell("hocico", (0, -0.266, 0.242), (0.05, 0.022, 0.034), M, R)
    ell("f_trufa", (0, -0.287, 0.256), (0.017, 0.01, 0.012), BLK, R)
    chain("f_boca", [(-0.026, -0.283, 0.232), (-0.01, -0.289, 0.224), (0, -0.288, 0.229), (0.01, -0.289, 0.224), (0.026, -0.283, 0.232)],
          [0.003] * 5, BLK, R, sub=1)
    for s in (-1, 1):
        ell("oreja", (0.096 * s, -0.185, 0.235), (0.03, 0.046, 0.075), E, R, rot=(0, rad(-12) * s, 0))
        ell("orejaMechon", (0.1 * s, -0.19, 0.175), (0.028, 0.04, 0.045), L, R)
        ell("f_ojo", (0.042 * s, -0.266, 0.283), (0.02, 0.011, 0.021), BLK, R)
        ell("f_brillo", (0.046 * s, -0.276, 0.291), (0.006, 0.003, 0.006), 0xffffff, R)
        ell("cachete", (0.058 * s, -0.24, 0.23), (0.034, 0.03, 0.036), L, R)
    # monio
    for s in (-1, 1):
        ell("monio", (0.022 * s, -0.215, 0.352), (0.022, 0.01, 0.016), 0xf05a8c, R, rot=(0, rad(20) * s, 0))
    ell("monioNudo", (0, -0.217, 0.35), (0.009, 0.009, 0.009), 0xd8402f, R)
    export("lola")


santino()
kira()
lola()
