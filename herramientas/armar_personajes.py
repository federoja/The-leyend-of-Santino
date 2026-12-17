# Paso 2: de cada personaje separado de todos.glb saca la version liviana del juego (menos caras, textura nueva, huesos).
# Los huesos tienen los mismos nombres y giros de reposo que santino_rig.glb, asi sirven todas las animaciones que ya habia.
# Uso: blender -b --factory-startup --python herramientas/armar_personajes.py [-- nombre nombre ...]
import bpy, bmesh, sys, os, math, json, struct, tempfile, glob
import numpy as np
from mathutils import Matrix, Vector, Quaternion
DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vista-previa", "modelos")
T = os.path.join(tempfile.gettempdir(), "santino_todos")
MARRON, NARANJA, GRIS, NEGRO = (0.23, 0.10, 0.035), (0.85, 0.22, 0.03), (0.78, 0.76, 0.74), (0.05, 0.05, 0.06)
# Cada uno: pieza, caras, textura y articulaciones medidas a ojo de frente (x, alto) con el personaje de alto 1 (x positivo = su izquierda)
#   br: brazo izquierdo y derecho (hombro, codo, muñeca) ; cad: alto de la cadera ; rod, tob: rodilla y tobillo (x izq, x der, alto) ; cu: cuello, cabeza
#   fijo: brazos que sostienen algo y van pegados al torso ; pinta: (mascara, color) para lo que la IA pinto mal
def brazo(a, b, c): return (a, b, c)
P = {
 "santino": dict(n=13, caras=15000, br=(((.125,.53),(.205,.44),(.255,.385)),((-.125,.53),(-.195,.43),(-.245,.375))), cad=.30, rod=(.07,-.07,.185), tob=(.09,-.10,.085), cu=(.585,.61), pinta=[("rosa_pelo", MARRON)]),
 "mama": dict(n=12, caras=12000, br=(((.10,.615),(.165,.50),(.215,.42)),((-.10,.615),(-.155,.50),(-.21,.415))), cad=.37, rod=(.075,-.055,.21), tob=(.09,-.06,.10), cu=(.665,.69)),
 "papa": dict(n=24, caras=12000, br=(((.125,.635),(.185,.52),(.22,.425)),((-.12,.635),(-.185,.52),(-.225,.42))), cad=.42, rod=(.09,-.08,.24), tob=(.115,-.105,.11), cu=(.69,.71)),
 "abuelo": dict(n=7, caras=12000, br=(((.125,.61),(.175,.49),(.20,.395)),((-.135,.61),(-.185,.48),(-.205,.39))), cad=.40, rod=(.07,-.075,.22), tob=(.09,-.09,.10), cu=(.66,.68)),
 "abuela": dict(n=8, caras=12000, br=(((.105,.61),(.17,.50),(.215,.42)),((-.105,.61),(-.175,.49),(-.215,.41))), cad=.42, rod=(.06,-.06,.23), tob=(.075,-.07,.07), cu=(.66,.685), falda=0.3, pinta=[("pelo", (0.05, 0.03, 0.025))]),
 "tio": dict(n=1, caras=13000, br=(((.125,.62),(.18,.50),(.215,.41)),((-.125,.62),(-.175,.50),(-.21,.40))), cad=.37, rod=(.09,-.08,.215), tob=(.12,-.11,.11), cu=(.67,.69)),
 "seno": dict(n=6, caras=12000, br=(((.095,.595),(.14,.475),(.18,.40)),((-.10,.595),(-.145,.475),(-.18,.395))), cad=.36, rod=(.07,-.065,.20), tob=(.085,-.08,.09), cu=(.635,.66)),
 "kiosquero": dict(n=14, caras=10000, br=(((.12,.565),(.175,.45),(.20,.365)),((-.125,.565),(-.17,.45),(-.195,.37))), cad=.34, rod=(.08,-.075,.20), tob=(.10,-.10,.09), cu=(.61,.635)),
 "tobias": dict(n=10, caras=9000, br=(((.12,.585),(.175,.465),(.205,.395)),((-.105,.585),(-.165,.465),(-.20,.395))), cad=.33, rod=(.09,-.075,.19), tob=(.11,-.09,.09), cu=(.635,.655), pinta=[("azul_pelo", MARRON)]),
 "martina": dict(n=21, caras=10000, br=(((.095,.495),(.185,.40),(.25,.37)),((-.09,.495),(-.17,.41),(-.23,.35))), cad=.30, rod=(.08,-.07,.20), tob=(.10,-.085,.11), cu=(.545,.57), pinta=[("verde_torso", (0.85, 0.30, 0.48))]),
 "alena": dict(n=5, caras=9000, br=(((.10,.49),(.18,.40),(.235,.345)),((-.10,.49),(-.17,.40),(-.22,.345))), cad=.27, rod=(.08,-.08,.17), tob=(.10,-.10,.10), cu=(.535,.56)),
 "ramiro": dict(n=15, caras=9000, br=(((.105,.54),(.175,.42),(.205,.345)),((-.105,.54),(-.17,.42),(-.20,.345))), cad=.29, rod=(.08,-.08,.18), tob=(.10,-.095,.095), cu=(.585,.605)),
 "lennon": dict(n=16, caras=9000, br=(((.10,.495),(.18,.40),(.23,.335)),((-.10,.495),(-.17,.40),(-.225,.335))), cad=.27, rod=(.08,-.075,.17), tob=(.10,-.10,.09), cu=(.535,.56), pinta=[("rosa_pies", NEGRO)]),
 "neytan": dict(n=20, caras=9000, br=(((.105,.555),(.16,.44),(.12,.40)),((-.11,.555),(-.165,.44),(-.13,.40))), cad=.30, rod=(.075,-.07,.18), tob=(.085,-.08,.10), cu=(.595,.615), fijo="LR", pinta=[("rosa_pies", NEGRO), ("claro_pelo", MARRON)]),
 "chico_guardapolvo": dict(n=11, caras=8000, br=(((.11,.58),(.165,.46),(.195,.385)),((-.11,.58),(-.165,.46),(-.19,.385))), cad=.32, rod=(.085,-.08,.19), tob=(.11,-.10,.09), cu=(.625,.645), pinta=[("rosa_torso", (0.05, 0.12, 0.40)), ("verde_pies", (0.03, 0.08, 0.30))]),
 "chica_guardapolvo": dict(n=2, caras=8000, br=(((.095,.585),(.155,.47),(.195,.395)),((-.095,.585),(-.155,.47),(-.19,.395))), cad=.32, rod=(.085,-.05,.20), tob=(.10,-.06,.09), cu=(.635,.655)),
 "chica_anteojos": dict(n=3, caras=8000, br=(((.10,.58),(.16,.465),(.20,.395)),((-.10,.58),(-.155,.46),(-.19,.385))), cad=.31, rod=(.085,-.045,.19), tob=(.10,-.06,.09), cu=(.625,.645)),
 "chica_pochoclo": dict(n=4, caras=8000, br=(((.09,.55),(.16,.46),(.17,.44)),((-.095,.55),(-.15,.43),(-.185,.355))), cad=.30, rod=(.075,-.055,.20), tob=(.10,-.08,.11), cu=(.595,.615), fijo="L", pinta=[("azul_torso", (0.33, 0.12, 0.52))]),
 "chica_algodon": dict(n=9, caras=8000, br=(((.10,.55),(.165,.43),(.205,.36)),((-.09,.55),(-.13,.45),(-.15,.44))), cad=.30, rod=(.085,-.05,.19), tob=(.11,-.07,.10), cu=(.59,.61), fijo="R"),
 "chico_buzo": dict(n=17, caras=8000, br=(((.115,.545),(.18,.42),(.215,.36)),((-.115,.545),(-.185,.42),(-.215,.355))), cad=.32, rod=(.08,-.07,.18), tob=(.10,-.10,.09), cu=(.595,.615), pinta=[("rojo_torso", GRIS)]),
 "chico_anteojos": dict(n=18, caras=8000, br=(((.115,.52),(.19,.41),(.24,.355)),((-.11,.52),(-.185,.41),(-.225,.355))), cad=.31, rod=(.09,-.075,.18), tob=(.12,-.10,.09), cu=(.565,.585), pinta=[("pelo_atras", NARANJA)]),
 "chico_gorra": dict(n=19, caras=8000, br=(((.11,.555),(.17,.43),(.20,.36)),((-.11,.55),(-.20,.45),(-.19,.38))), cad=.35, rod=(.10,-.06,.20), tob=(.12,-.08,.09), cu=(.595,.615), fijo="R"),
 "chico_rubio": dict(n=22, caras=8000, br=(((.11,.55),(.175,.43),(.215,.355)),((-.115,.55),(-.175,.43),(-.21,.355))), cad=.31, rod=(.085,-.075,.19), tob=(.11,-.10,.09), cu=(.59,.61)),
}
MOCHILA = {13, 1, 7, 10, 11, 2, 3}  # piezas con mochila: va pegada a la espalda
# para vestir distinto a los chicos que repiten modelo: color de pelo y de remera que tiene el original (en pantalla, 0 a 1)
TENIR = {"chica_pochoclo": ("marron", (0.58, 0.33, 0.75)), "chica_algodon": ("marron", (0.30, 0.55, 0.22)), "chico_buzo": ("marron", None), "chico_anteojos": ("naranja", (0.25, 0.50, 0.15)), "chico_gorra": ("marron", (0.80, 0.20, 0.06)), "chico_rubio": ("rubio", (0.78, 0.18, 0.05)), "chico_guardapolvo": ("marron", 0), "chica_guardapolvo": ("marron", 0), "chica_anteojos": ("marron", 0)}
HUESOS = ["Armature", "BoneRoot", "Hip", "Waist", "Spine01", "Spine02", "NeckTwist01", "NeckTwist02", "Head", "Pelvis"] + [l + h for l in ("L_", "R_") for h in ("Clavicle", "Upperarm", "Forearm", "Hand", "Thigh", "Calf", "Foot", "ToeBase")]


def solo(o):
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o


def nodos(m):
    if not m.node_tree: m.use_nodes = True
    m.node_tree.nodes.clear(); return m.node_tree


def emision(nt, salida):
    em = nt.nodes.new("ShaderNodeEmission"); sal = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(salida, em.inputs[0]); nt.links.new(em.outputs[0], sal.inputs[0])


def esqueleto():
    # posiciones y giros de reposo (en el mundo) de santino_rig.glb
    b = open(os.path.join(DIR, "santino_rig.glb"), "rb").read(); n = struct.unpack("<I", b[12:16])[0]; N = json.loads(b[20:20 + n])["nodes"]
    padre = {c: i for i, x in enumerate(N) for c in x.get("children", [])}; idx = {x["name"]: i for i, x in enumerate(N)}
    def loc(i):
        x = N[i]; q = x.get("rotation", [0, 0, 0, 1]); return Matrix.LocRotScale(Vector(x.get("translation", [0, 0, 0])), Quaternion((q[3], q[0], q[1], q[2])), Vector(x.get("scale", [1, 1, 1])))
    def mundo(i): return mundo(padre[i]) @ loc(i) if i in padre else loc(i)
    E = {}
    for h in HUESOS:
        p = padre.get(idx[h]); assert p is None or N[p]["name"] in HUESOS, h
        M = mundo(idx[h]); E[h] = dict(padre=N[p]["name"] if p is not None else None, pos=M.to_translation(), rot=M.to_quaternion(), loc=loc(idx[h]))
    return E


def pieza(d, n, mat):
    f = d["F"][d["comp"] == n]; u, nf = np.unique(f.ravel(), return_inverse=True); p = d["P"][u].astype(np.float64)
    alto = np.ptp(p[:, 1]); p = (p - [(p[:, 0].min() + p[:, 0].max()) / 2, p[:, 1].min(), (p[:, 2].min() + p[:, 2].max()) / 2]) / alto
    me = bpy.data.meshes.new("alta"); me.vertices.add(len(p)); me.vertices.foreach_set("co", np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1).ravel().astype(np.float32))
    me.loops.add(len(nf)); me.loops.foreach_set("vertex_index", nf.astype(np.int32)); me.polygons.add(len(f)); me.polygons.foreach_set("loop_start", np.arange(0, len(nf), 3, dtype=np.int32))
    uv = d["UV"][f.ravel()].copy(); uv[:, 1] = 1 - uv[:, 1]; me.uv_layers.new(name="vieja").data.foreach_set("uv", uv.ravel().astype(np.float32)); me.materials.append(mat); me.update(calc_edges=True); me.validate()
    o = bpy.data.objects.new("alta", me); bpy.context.scene.collection.objects.link(o); return o


def aligerar(alta, caras):
    o = alta.copy(); o.data = alta.data.copy(); o.name = "baja"; bpy.context.scene.collection.objects.link(o)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(o.data); bm.free()
    solo(o); m = o.modifiers.new("m", "DECIMATE"); m.ratio = caras / len(o.data.polygons); bpy.ops.object.modifier_apply(modifier=m.name)
    for q in o.data.polygons: q.use_smooth = True
    return o


def hornear(alta, o, tam):
    esc = bpy.context.scene; esc.render.engine = "CYCLES"; esc.cycles.samples = 4
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name="UVMap"); solo(o); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.003); bpy.ops.object.mode_set(mode="OBJECT")
    res = []
    for modo in ("color", "lugar"):
        im = bpy.data.images.new(modo, tam, tam, float_buffer=modo == "lugar"); m = bpy.data.materials.new(modo); nt = nodos(m); tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = im
        if modo == "lugar": im.colorspace_settings.name = "Non-Color"; emision(nt, nt.nodes.new("ShaderNodeNewGeometry").outputs["Position"])
        nt.nodes.active = tx; o.data.materials.clear(); o.data.materials.append(m)
        if modo == "color": solo(o); alta.select_set(True); bpy.ops.object.bake(type="EMIT", use_selected_to_active=True, cage_extrusion=0.02, max_ray_distance=0.06, margin=5)
        else: solo(o); alta.hide_render = True; bpy.ops.object.bake(type="EMIT", margin=5); alta.hide_render = False
        a = np.empty(tam * tam * 4, np.float32); im.pixels.foreach_get(a); res.append(a.reshape(tam, tam, 4))
    return bpy.data.images["color"], *res


def pintar(C, L, reglas, cu):
    # arregla los colores que la IA puso mal: mascara por color y por lugar del cuerpo, respetando las sombras pintadas
    x, z, y = L[..., 0], -L[..., 1], L[..., 2]; r, g, b = C[..., 0], C[..., 1], C[..., 2]; mx = C[..., :3].max(-1); mn = C[..., :3].min(-1); s = (mx - mn) / np.maximum(mx, 1e-4)
    frente = np.percentile(z[(y > cu + 0.05) & (np.abs(x) < 0.1)], 99); atras = z < frente - 0.12
    marron = (r > g) & (g >= b) & (s > 0.45) & (mx < 0.62) & (r - b > 0.06)
    cabeza, torso = y > cu + 0.22, (y > 0.28) & (y < cu + 0.03)
    M = {"rosa_pelo": cabeza & (s > 0.2) & (r > g * 1.25) & (b > g), "azul_pelo": cabeza & (b > r * 1.1) & (s > 0.2) & (y > 0.88), "claro_pelo": (y > 0.86) & (mx > 0.6) & (s > 0.1),
         "pelo": marron & atras & (y > cu - 0.15) | marron & (y > 0.9), "pelo_atras": (marron & atras & (y > cu)) | ((y > 0.8) & (marron | ((r > 0.5) & (g < 0.3) & (b > g * 0.9)))),
         "verde_torso": torso & (g > r * 1.05) & (g > b * 1.15), "azul_torso": (y > 0.365) & (y < cu + 0.02) & (b > r * 1.35) & (b > g * 1.15), "rojo_torso": torso & (r > g * 1.9) & (r > b * 1.9) & (s > 0.6),
         "rosa_torso": torso & (r > g * 1.35) & (b > g * 1.1), "rosa_pies": (y < 0.14) & (r > g * 1.5) & (b > g * 1.15), "verde_pies": (y < 0.14) & (g > r * 1.15) & (g > b * 1.15)}
    for nombre, col in reglas:
        m = M[nombre] & (C[..., 3] > 0)
        # un paso de crecimiento para que no quede un borde del color viejo
        g2 = m.copy(); g2[1:] |= m[:-1]; g2[:-1] |= m[1:]; g2[:, 1:] |= m[:, :-1]; g2[:, :-1] |= m[:, 1:]; m = g2
        if not m.any(): print("   nada que pintar:", nombre); continue
        luz = C[..., :3][m] @ [0.3, 0.6, 0.1]; k = np.clip(luz / np.median(luz), 0.7, 1.35)[:, None]
        c = np.array(col); c = np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055); C[m, :3] = np.clip(c * k, 0, 1); print("   pintado", nombre, int(m.sum()))
    return C


def mascara(C, L, f, nombre):
    # rojo = pelo, verde = remera: el juego la usa para cambiarles el color
    import colorsys
    y = L[..., 2]; r, g, b = C[..., 0], C[..., 1], C[..., 2]; mx = C[..., :3].max(-1); mn = C[..., :3].min(-1); d = np.maximum(mx - mn, 1e-5); s = d / np.maximum(mx, 1e-4); cu = f["cu"][0]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6; cerca = lambda h0, t: np.abs((h - h0 + 0.5) % 1 - 0.5) < t
    pelo, rem = TENIR[nombre]; arriba = y > cu - (0.12 if "chica" in nombre else 0.02)
    P_ = {"marron": arriba & cerca(0.06, 0.05) & (s > 0.5) & (mx < 0.66), "naranja": (y > cu + 0.1) & cerca(0.065, 0.05) & (s > 0.62) & (mx > 0.4), "rubio": arriba & cerca(0.115, 0.035) & (s > 0.5)}[pelo]
    if rem == 0: R_ = np.zeros_like(P_)
    elif rem is None: R_ = (s < 0.22) & (mx > 0.35) & (y > f["cad"] - 0.06) & (y < cu + 0.03)
    else: h0, s0, _ = colorsys.rgb_to_hsv(*rem); R_ = cerca(h0, 0.07 if s0 < 0.9 else 0.03) & (s > s0 * 0.6) & (y > f["cad"] - 0.04) & (y < cu + 0.04)
    if nombre == "chico_gorra": R_ = R_ & (L[..., 2] < cu + 0.04)
    M = np.zeros_like(C); M[..., 0] = P_ & (C[..., 3] > 0); M[..., 1] = R_ & ~P_ & (C[..., 3] > 0); M[..., 3] = 1
    t = M.shape[0]; q = 4; M = M.reshape(t // q, q, t // q, q, 4).mean((1, 3)); im = bpy.data.images.new("mas", t // q, t // q); im.colorspace_settings.name = "Non-Color"; im.pixels.foreach_set(M.astype(np.float32).ravel()); im.update()
    im.filepath_raw = os.path.join(DIR, nombre + "_mascara.png"); im.file_format = "PNG"; im.save(); print("   mascara", nombre, round(float(M[..., 0].mean()), 3), round(float(M[..., 1].mean()), 3))


def articulaciones(o, f):
    # pasa las medidas de frente a puntos 3D: la profundidad sale del medio de la malla en ese lugar (z positivo = adelante)
    v = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", v); v = v.reshape(-1, 3); X, Y, Z = v[:, 0], v[:, 2], -v[:, 1]
    def medio(x, y, r=0.022, defecto=0.0):
        s = np.hypot(X - x, Y - y) < r; return float((Z[s].min() + Z[s].max()) / 2) if s.sum() > 3 else defecto
    cad, (cu, ca) = f["cad"], f["cu"]; yt = (cad + cu) / 2 + 0.04
    s = (np.abs(X) < 0.04) & (np.abs(Y - yt) < 0.04); zt = float(np.percentile(Z[s], 95)) - 0.075
    J = {"Hip": (0, cad + 0.03, zt), "Waist": (0, cad + 0.05, zt), "Spine01": (0, cad + (cu - cad) * 0.38, zt), "Spine02": (0, cad + (cu - cad) * 0.64, zt), "NeckTwist01": (0, cu, zt), "NeckTwist02": (0, (cu + ca) / 2, zt), "Head": (0, ca, zt), "Pelvis": (0, cad + 0.035, zt)}
    for k, l in enumerate(("L_", "R_")):
        sg = 1 - 2 * k; h, c, m = f["br"][k]; J[l + "Clavicle"] = (sg * 0.03, h[1] + 0.015, zt); J[l + "Upperarm"] = (*h, zt)
        zc = medio(*c, defecto=zt); zc = min(max(zc, zt - 0.06), zt + 0.06); zm = medio(*m, defecto=zc); zm = min(max(zm, zc - 0.05), zc + 0.07)
        J[l + "Forearm"] = (*c, zc); J[l + "Hand"] = (*m, zm)
        xr, yr, xt, yt2 = f["rod"][k], f["rod"][2], f["tob"][k], f["tob"][2]; zr = medio(xr, yr, defecto=zt); zr = min(max(zr, zt - 0.04), zt + 0.05); zo = zr - 0.01
        J[l + "Thigh"] = (xr * 0.8, cad, zt); J[l + "Calf"] = (xr, yr, zr); J[l + "Foot"] = (xt, yt2, zo); J[l + "ToeBase"] = (xt + sg * 0.01, 0.03, zo + 0.09)
    return {k: np.array(q, float) for k, q in J.items()}, v


def pesos(o, J, f, v):
    # calor de Blender con un esqueleto de paso, y despues limpieza a mano (pelo, mochila y objetos no siguen a los brazos)
    fin = {"Hip": "Spine01", "Spine01": "Spine02", "Spine02": "NeckTwist01", "NeckTwist01": "Head"}
    for l in ("L_", "R_"): fin.update({l + "Clavicle": l + "Upperarm", l + "Upperarm": l + "Forearm", l + "Forearm": l + "Hand", l + "Thigh": l + "Calf", l + "Calf": l + "Foot", l + "Foot": l + "ToeBase"})
    B = lambda p: Vector((p[0], -p[2], p[1])); tramo = {h: (J[h], J[c]) for h, c in fin.items()}; tramo["Head"] = (J["Head"], np.array([0, 0.97, J["Head"][2]]))
    for l in ("L_", "R_"):
        d = J[l + "Hand"] - J[l + "Forearm"]; tramo[l + "Hand"] = (J[l + "Hand"], J[l + "Hand"] + d / np.linalg.norm(d) * 0.06); tramo[l + "ToeBase"] = (J[l + "ToeBase"], J[l + "ToeBase"] + [0, 0, 0.05])
    ar = bpy.data.objects.new("ar", bpy.data.armatures.new("ar")); bpy.context.scene.collection.objects.link(ar); solo(ar); bpy.ops.object.mode_set(mode="EDIT")
    for h, (a, b) in tramo.items(): e = ar.data.edit_bones.new(h); e.head, e.tail = B(a), B(b)
    bpy.ops.object.mode_set(mode="OBJECT"); solo(o); ar.select_set(True); bpy.context.view_layer.objects.active = ar; bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    nom = list(tramo); W = np.zeros((len(v), len(nom))); vg = {g.index: nom.index(g.name) for g in o.vertex_groups if g.name in nom}
    for q in o.data.vertices:
        for g in q.groups: W[q.index, vg[g.group]] = g.weight
    vacios = (W.sum(1) < 1e-3).sum(); Q = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
    def dist(h):
        a, b = tramo[h]; d = b - a; t = np.clip((Q - a) @ d / (d @ d), 0, 1); return np.linalg.norm(Q - a - t[:, None] * d, axis=1)
    D = np.stack([dist(h) for h in nom], 1)
    if vacios > len(v) * 0.2: W = 1 / np.maximum(D, 0.01) ** 4; print("   sin calor: pesos por distancia", vacios)
    suave = lambda x, a, b: np.clip((b - x) / (b - a), 0, 1)
    iz = {h: i for i, h in enumerate(nom)}
    for k, l in enumerate(("L_", "R_")):
        sg = 1 - 2 * k; hx, hy = J[l + "Upperarm"][0] * sg, J[l + "Upperarm"][1]
        for h, r in (("Upperarm", 0.058), ("Forearm", 0.052), ("Hand", 0.07), ("Clavicle", 0.09)):
            W[:, iz[l + h]] *= suave(D[:, iz[l + h]], r, r * 1.5) * suave(Q[:, 1], hy + 0.04, hy + 0.09)
            if l[0] in f.get("fijo", ""): W[:, iz[l + h]] = 0
        for h in ("Thigh", "Calf", "Foot", "ToeBase"): W[:, iz[l + h]] *= np.clip((Q[:, 0] * sg + 0.02) / 0.04, 0, 1) * suave(Q[:, 1], f["cad"] + 0.0, f["cad"] + 0.07)
        # las manos que cuelgan al lado del cuerpo no se agarran de las piernas
        lejos = np.abs(Q[:, 0]) > max(J[l + "Hand"][0] * sg - 0.045, 0.12)
        for h in ("Thigh", "Calf"): W[lejos & (Q[:, 1] > f["rod"][2] + 0.06) & (D[:, iz[l + "Hand"]] < 0.07), iz[l + h]] = 0
    if f.get("falda"):  # pollera larga: sigue a medias a las piernas, para que no se abra en dos
        en = np.clip((Q[:, 1] - f["tob"][2] - 0.02) / 0.03, 0, 1) * (1 - f["falda"])
        for l in ("L_", "R_"):
            for h in ("Thigh", "Calf", "Foot", "ToeBase"): W[:, iz["Hip"]] += W[:, iz[l + h]] * en; W[:, iz[l + h]] *= 1 - en
    if f["n"] in MOCHILA:
        k = np.clip((J["Hip"][2] - 0.085 - Q[:, 2]) / 0.03, 0, 1) * ((Q[:, 1] > f["cad"] - 0.13) & (Q[:, 1] < f["cu"][0] + 0.06)); k = k[:, None]; M = np.zeros_like(W); M[:, iz["Spine02"]] = 1; W = W * (1 - k) + M * k * np.maximum(W.sum(1), 1)[:, None]
    cu, ca = f["cu"]; W[:, iz["Head"]] *= np.clip((Q[:, 1] - (cu - 0.06)) / 0.06, 0, 1)
    k = np.clip((Q[:, 1] - cu) / (ca + 0.03 - cu), 0, 1)[:, None]; H = np.zeros_like(W); H[:, iz["Head"]] = 1
    s = W.sum(1); sin = s < 1e-3
    W[sin] = 0; tor = ["Hip", "Spine01", "Spine02"]; cer = np.argmin(np.abs(Q[:, 1][:, None] - np.array([(tramo[h][0][1] + tramo[h][1][1]) / 2 for h in tor])), 1)
    piernas = sin & (Q[:, 1] < f["cad"] - 0.05)
    W[np.where(sin)[0], [iz[tor[c]] for c in cer[sin]]] = 1
    if piernas.any(): W[piernas] = 0; W[np.where(piernas)[0], np.where(Q[piernas, 0] > 0, iz["L_Calf"], iz["R_Calf"])] = 1
    W /= W.sum(1)[:, None]; W = W * (1 - k) + H * k
    # suaviza entre vecinos para que no haya quiebres donde se corto
    ar_ = np.empty(len(o.data.edges) * 2, np.int32); o.data.edges.foreach_get("vertices", ar_); ar_ = ar_.reshape(-1, 2); gr = np.bincount(ar_.ravel(), minlength=len(v))[:, None]
    for _ in range(3):
        S = np.zeros_like(W); np.add.at(S, ar_[:, 0], W[ar_[:, 1]]); np.add.at(S, ar_[:, 1], W[ar_[:, 0]]); W = 0.5 * W + 0.5 * S / np.maximum(gr, 1)
    ar.hide_render = True; return nom, W / W.sum(1)[:, None]


def escribir(nombre, o, J, nom, W, jpg, E):
    # al marco del esqueleto viejo: mira a +X, su izquierda es -Z, y la cadera queda a la misma altura que la de santino_rig
    esc = E["Hip"]["pos"].y / J["Hip"][1]; zt = J["Hip"][2]; X0 = E["Hip"]["pos"].x
    M3 = np.array([[0, 0, 1], [0, 1, 0], [-1, 0, 0]], float); aF = lambda p: (np.asarray(p, float) - [0, 0, zt]) @ M3.T * esc + [X0, 0, 0]
    pos = {h: Vector(aF(J[h])) for h in J}; pos["Armature"] = Vector((0, 0, 0)); pos["BoneRoot"] = E["BoneRoot"]["pos"]
    sig = {}
    for l in ("L_", "R_"): sig.update({l + "Upperarm": l + "Forearm", l + "Forearm": l + "Hand", l + "Thigh": l + "Calf", l + "Calf": l + "Foot"})
    giro = {}
    for h in HUESOS:
        if h in sig: giro[h] = (E[sig[h]]["pos"] - E[h]["pos"]).rotation_difference(pos[sig[h]] - pos[h])
        elif h.endswith("Hand"): giro[h] = giro[h[:2] + "Forearm"]
        else: giro[h] = Quaternion()
    G = {h: Matrix.LocRotScale(pos[h], giro[h] @ E[h]["rot"], None) for h in HUESOS}
    # malla por esquinas: se repite el vertice solo donde cambia la textura
    me = o.data; nl = len(me.loops); vi = np.empty(nl, np.int32); me.loops.foreach_get("vertex_index", vi); uv = np.empty(nl * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2)
    cla = np.concatenate([vi[:, None].astype(np.int64), np.round(uv * 8192).astype(np.int64)], 1); _, ui, inv = np.unique(cla, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", v); v = v.reshape(-1, 3); nn = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("normal", nn); nn = nn.reshape(-1, 3)
    q = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); nq = np.stack([nn[:, 0], nn[:, 2], -nn[:, 1]], 1) @ M3.T
    pv = aF(q)[vi[ui]].astype(np.float32); nv = nq[vi[ui]]; tv = uv[ui].copy(); tv[:, 1] = 1 - tv[:, 1]; Wv = W[vi[ui]]
    or4 = np.argsort(-Wv, 1)[:, :4]; w4 = np.take_along_axis(Wv, or4, 1); w4 /= w4.sum(1)[:, None]; w8 = np.floor(w4 * 255 + 0.5).astype(int); w8[:, 0] += 255 - w8.sum(1)
    just = [h for h in HUESOS if h != "Armature"]; mapa = np.array([just.index(h) for h in nom]); j4 = mapa[or4]; j4[w8 == 0] = 0
    bins = bytearray(); vistas = []; accs = []
    def vista(b, **k):
        while len(bins) % 4: bins.append(0)
        vistas.append(dict(buffer=0, byteOffset=len(bins), byteLength=len(b), **k)); bins.extend(b); return len(vistas) - 1
    def acc(a, ct, tipo, mm=False, **k):
        d = dict(bufferView=vista(a.tobytes(), **k.pop("v", {})), componentType=ct, count=len(a), type=tipo, **k)
        if mm: d["min"], d["max"] = a.min(0).tolist(), a.max(0).tolist()
        accs.append(d); return len(accs) - 1
    n8 = np.zeros((len(nv), 4), np.int8); n8[:, :3] = np.round(nv / np.maximum(np.linalg.norm(nv, axis=1), 1e-6)[:, None] * 127)
    at = {"POSITION": acc(pv, 5126, "VEC3", True, v=dict(target=34962)), "NORMAL": acc(n8, 5120, "VEC3", normalized=True, v=dict(byteStride=4, target=34962)),
          "TEXCOORD_0": acc(np.round(np.clip(tv, 0, 1) * 65535).astype(np.uint16), 5123, "VEC2", normalized=True, v=dict(target=34962)),
          "JOINTS_0": acc(j4.astype(np.uint8), 5121, "VEC4", v=dict(target=34962)), "WEIGHTS_0": acc(w8.astype(np.uint8), 5121, "VEC4", normalized=True, v=dict(target=34962))}
    ind = acc(inv.astype(np.uint16 if len(pv) < 65536 else np.uint32), 5123 if len(pv) < 65536 else 5125, "SCALAR", v=dict(target=34963))
    ibm = np.stack([np.array(G[h].inverted(), np.float32).T for h in just]).reshape(-1, 16); ib = acc(ibm.astype(np.float32), 5126, "MAT4")
    nod = []
    for h in HUESOS:
        pa = E[h]["padre"]; d = dict(name=h)
        if pa: t = (G[pa].inverted() @ G[h]).to_translation(); r = E[h]["loc"].to_quaternion(); d["translation"] = [round(c, 6) for c in t]; d["rotation"] = [r.x, r.y, r.z, r.w]
        hi = [HUESOS.index(c) for c in HUESOS if E[c]["padre"] == h]
        if hi: d["children"] = hi
        nod.append(d)
    nod.append(dict(name=nombre, mesh=0, skin=0)); nod[0]["children"].append(len(nod) - 1)
    img = vista(open(jpg, "rb").read())
    js = dict(asset=dict(version="2.0"), extensionsUsed=["KHR_mesh_quantization"], extensionsRequired=["KHR_mesh_quantization"], scene=0, scenes=[dict(nodes=[0])], nodes=nod, meshes=[dict(name=nombre, primitives=[dict(attributes=at, indices=ind, material=0)])],
              materials=[dict(name=nombre, pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=1))], textures=[dict(source=0)], images=[dict(bufferView=img, mimeType="image/jpeg")],
              skins=[dict(joints=[HUESOS.index(h) for h in just], inverseBindMatrices=ib, skeleton=1)], accessors=accs, bufferViews=vistas, buffers=[dict(byteLength=0)])
    while len(bins) % 4: bins.append(0)
    js["buffers"][0]["byteLength"] = len(bins); t = json.dumps(js, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4); ruta = os.path.join(DIR, nombre + "_r.glb")
    with open(ruta, "wb") as s: s.write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(bins)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(bins), 0x004E4942) + bins)
    print("HECHO", nombre, len(me.polygons), "caras", len(pv), "vertices", os.path.getsize(ruta) // 1024, "KB")


def guardar_jpg(img, C, ruta, calidad=88):
    img.pixels.foreach_set(C.ravel()); img.update(); e = bpy.context.scene.render.image_settings; e.file_format = "JPEG"; e.quality = calidad; bpy.context.scene.view_settings.view_transform = "Standard"; img.save_render(ruta)


d = dict(np.load(os.path.join(T, "todos_comp.npz"))); pedidos = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else list(P) + ["puesto"]; E = esqueleto()
for nombre in pedidos:
    bpy.ops.wm.read_factory_settings(use_empty=True); mat = bpy.data.materials.new("orig"); nt = nodos(mat); tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = bpy.data.images.load(glob.glob(os.path.join(T, "todos_0.*"))[0]); emision(nt, tx.outputs[0])
    f = P.get(nombre) or dict(n=0, caras=16000, tam=2048); alta = pieza(d, f["n"], mat); o = aligerar(alta, f["caras"]); img, C, L = hornear(alta, o, f.get("tam", 1024)); bpy.data.objects.remove(alta)
    if "pinta" in f: C = pintar(C, L, f["pinta"], f["cu"][0])
    if nombre in TENIR: mascara(C, L, f, nombre)
    jpg = os.path.join(T, nombre + ".jpg"); guardar_jpg(img, C, jpg)
    if nombre == "puesto":
        im2 = bpy.data.images.load(jpg); m = bpy.data.materials.new("puesto"); nt = nodos(m); tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = im2; bs = nt.nodes.new("ShaderNodeBsdfPrincipled"); sa = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(tx.outputs[0], bs.inputs["Base Color"]); nt.links.new(bs.outputs[0], sa.inputs[0])
        o.data.materials.clear(); o.data.materials.append(m); solo(o); bpy.ops.export_scene.gltf(filepath=os.path.join(DIR, "puesto_j.glb"), export_format="GLB", use_selection=True, export_image_format="AUTO", export_animations=False); print("HECHO puesto", os.path.getsize(os.path.join(DIR, "puesto_j.glb")) // 1024, "KB"); continue
    J, v = articulaciones(o, f); nom, W = pesos(o, J, f, v); escribir(nombre, o, J, nom, W, jpg, E)
