# Aligera los modelos que se generaron en la segunda tanda (monstruos, jefes, Chispa y Michi) -> *_j.glb
# Uso: blender --background --factory-startup --python herramientas/aligerar_nuevos.py [-- nombre nombre ...]
import bpy, bmesh, os, sys, math, json, struct
import numpy as np
from mathutils import Matrix, Vector

DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vista-previa", "modelos")
CARAS = {"borron_tinta": 3500, "borron_saltarin": 5000, "borron_coraza": 4500, "borron_gigante": 8000, "garabato": 14000, "trompo": 6000}
# gatos de la plancha de Michi que usa el juego: nombre -> (un punto adentro de la caja x,y ; giro para que mire adelante)
GATOS = {"parado": ((0.04, 0.54), 62), "sentado": ((-0.41, 0.11), -14), "corriendo": ((0.13, 0.11), -48), "dormido": ((0.40, 0.09), 0)}
CARAS_GATO = 3500


def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def importar(nombre):
    bpy.ops.import_scene.gltf(filepath=os.path.join(DIR, nombre + ".glb"))
    o = next(o for o in bpy.context.scene.objects if o.type == "MESH")
    solo(o); bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o


def solo(o):
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o


def soldar(o):
    # la IA entrega los vertices repetidos en los cortes de la textura: sin soldar, al bajar caras se abren grietas
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(o.data); bm.free()
    if o.data.has_custom_normals:
        solo(o); bpy.ops.mesh.customdata_custom_splitnormals_clear()


def bajar(o, caras):
    n = len(o.data.polygons)
    if n > caras:
        solo(o); m = o.modifiers.new("menos", "DECIMATE"); m.ratio = caras / n; bpy.ops.object.modifier_apply(modifier=m.name)
    for p in o.data.polygons: p.use_smooth = True
    return len(o.data.polygons)


def color_de(mat):
    b = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); return b.inputs["Base Color"].links[0].from_node.image


def brillar(mat, img):
    # material que muestra el color tal cual, sin luz (para copiarlo a la textura nueva)
    nt = mat.node_tree; nt.nodes.clear(); tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = img
    em = nt.nodes.new("ShaderNodeEmission"); sal = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tx.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], sal.inputs[0])


def hornear(pares, tam, nombre):
    # al bajar caras la textura vieja se mancha en los cortes: se arma una nueva y se copia el color desde el modelo original
    esc = bpy.context.scene; nueva = bpy.data.images.new(nombre, tam, tam); mat = bpy.data.materials.new(nombre)
    if not mat.node_tree: mat.use_nodes = True
    nt = mat.node_tree; nt.nodes.clear()
    tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = nueva; bs = nt.nodes.new("ShaderNodeBsdfPrincipled"); sal = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(bs.outputs[0], sal.inputs[0]); bs.inputs["Roughness"].default_value = 1; nt.nodes.active = tx
    bpy.ops.object.select_all(action="DESELECT")
    for _, b in pares:
        while b.data.uv_layers: b.data.uv_layers.remove(b.data.uv_layers[0])
        b.data.uv_layers.new(name="UVMap"); b.data.materials.clear(); b.data.materials.append(mat); b.select_set(True)
    bpy.context.view_layer.objects.active = pares[0][1]
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.003); bpy.ops.object.mode_set(mode="OBJECT")
    esc.render.engine = "CYCLES"; esc.cycles.samples = 4
    for a, b in pares:
        for o in esc.objects: o.hide_render = o not in (a, b)
        d = max(b.dimensions); solo(b); a.select_set(True)
        bpy.ops.object.bake(type="EMIT", use_selected_to_active=True, cage_extrusion=d * 0.02, max_ray_distance=d * 0.06, margin=5, use_clear=False)
    nt.links.new(tx.outputs[0], bs.inputs["Base Color"])
    for a, _ in pares: bpy.data.objects.remove(a)
    for o in esc.objects: o.hide_render = False


def copiar(o):
    d = o.copy(); d.data = o.data.copy(); bpy.context.scene.collection.objects.link(d); return d


def exportar(nombre):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=os.path.join(DIR, nombre + ".glb"), export_format="GLB", use_selection=True,
                              export_image_format="JPEG", export_jpeg_quality=88, export_apply=True, export_animations=False)
    print("HECHO", nombre, round(os.path.getsize(os.path.join(DIR, nombre + ".glb")) / 1024), "KB")


def separar(o, elegidas, nombre):
    # pasa las caras elegidas a un objeto nuevo
    d = o.copy(); d.data = o.data.copy(); d.name = nombre; bpy.context.scene.collection.objects.link(d)
    for obj, guardar in ((d, elegidas), (o, ~elegidas)):
        bm = bmesh.new(); bm.from_mesh(obj.data); bm.faces.ensure_lookup_table()
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if not guardar[f.index]], context="FACES"); bm.to_mesh(obj.data); bm.free()
    return d


def chispa():
    # las alas (celestes) van aparte, con el eje en el borde de adentro, para poder aletear
    limpiar(); alta = importar("chispa"); o = copiar(alta); soldar(o); img = color_de(o.data.materials[0])
    w, h = img.size; px = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(h, w, 4)
    uv = np.empty(len(o.data.loops) * 2, np.float32); o.data.uv_layers.active.data.foreach_get("uv", uv); uv = uv.reshape(-1, 3, 2).mean(1)
    c = px[(uv[:, 1] % 1 * (h - 1)).astype(int), (uv[:, 0] % 1 * (w - 1)).astype(int)]
    cen = np.empty(len(o.data.polygons) * 3, np.float32); o.data.polygons.foreach_get("center", cen); cen = cen.reshape(-1, 3)
    ala = (c[:, 2] > c[:, 0]) & (cen[:, 1] > 0.0)
    brillar(alta.data.materials[0], img)
    for nombre, lado in (("ala_i", -1), ("ala_d", 1)):
        cen = np.empty(len(o.data.polygons) * 3, np.float32); o.data.polygons.foreach_get("center", cen); cen = cen.reshape(-1, 3)
        sel = ala & (np.sign(cen[:, 0]) == lado); a = separar(o, sel, nombre); ala = ala[~sel]
        print(nombre, int(sel.sum())); bajar(a, 700)
        v = np.array([p.co[:] for p in a.data.vertices]); eje = Vector((lado * np.abs(v[:, 0]).min(), float(v[:, 1].min()), float(v[:, 2].mean())))
        a.data.transform(Matrix.Translation(-eje)); a.location = eje
    o.name = "cuerpo"; bajar(o, 3500); partes = [x for x in bpy.context.scene.objects if x.type == "MESH" and x != alta]
    for x in partes: solo(x); bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    hornear([(copiar(alta), x) for x in partes], 1024, "chispa_color"); bpy.data.objects.remove(alta); exportar("chispa_j")


def michi():
    # la plancha trae 14 gatos: se lee a mano (5 millones de caras), se separan por partes conectadas y se quedan los 4 elegidos
    limpiar(); b = open(os.path.join(DIR, "michi.glb"), "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); ini = 28 + n
    prim = j["meshes"][0]["primitives"][0]
    def leer(i, tipo, k):
        v = j["bufferViews"][j["accessors"][i]["bufferView"]]; return np.frombuffer(b, tipo, j["accessors"][i]["count"] * k, ini + v["byteOffset"])
    P = leer(prim["attributes"]["POSITION"], np.float32, 3).reshape(-1, 3); UV = leer(prim["attributes"]["TEXCOORD_0"], np.float32, 2).reshape(-1, 2)
    F = leer(prim["indices"], np.uint32, 1).reshape(-1, 3).astype(np.int64)
    q = np.round(P * 1e6).astype(np.int64); q -= q.min(0); _, prim_v, inv = np.unique(q[:, 0] + (q[:, 1] << 21) + (q[:, 2] << 42), return_index=True, return_inverse=True)
    f = inv[F]; e = np.concatenate([f[:, :2], f[:, 1:]]); L = np.arange(len(prim_v))
    while True:
        m = np.minimum(L[e[:, 0]], L[e[:, 1]]); N = L.copy(); np.minimum.at(N, L[e[:, 0]], m); np.minimum.at(N, L[e[:, 1]], m)
        while (N[N] != N).any(): N = N[N]
        if (N == L).all(): break
        L = N
    lab = L[f[:, 0]]; V = P[prim_v]
    v = j["bufferViews"][j["images"][0]["bufferView"]]; ruta = os.path.join(bpy.app.tempdir, "michi.jpg"); open(ruta, "wb").write(b[ini + v["byteOffset"]:ini + v["byteOffset"] + v["byteLength"]])
    mat = bpy.data.materials.new("michi")
    if not mat.node_tree: mat.use_nodes = True
    brillar(mat, bpy.data.images.load(ruta))
    gatos = []
    for nombre, ((cx, cy), giro) in GATOS.items():
        for k in np.unique(lab):
            s = lab == k; p = V[f[s].ravel()]; mn, mx = p.min(0), p.max(0)
            if abs((mn[0] + mx[0]) / 2 - cx) < 0.05 and abs((mn[1] + mx[1]) / 2 - cy) < 0.05: break
        else: raise SystemExit("no aparece el gato " + nombre)
        usados, nf = np.unique(f[s].ravel(), return_inverse=True); p = V[usados] - [(mn[0] + mx[0]) / 2, mn[1], (mn[2] + mx[2]) / 2]
        me = bpy.data.meshes.new(nombre); me.from_pydata(np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1), [], nf.reshape(-1, 3)); me.materials.append(mat)
        u = UV[F[s].ravel()].copy(); u[:, 1] = 1 - u[:, 1]; me.uv_layers.new(name="vieja").data.foreach_set("uv", u.ravel().astype(np.float32))
        o = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(o); o.data.transform(Matrix.Rotation(math.radians(giro), 4, "Z"))
        o.name = nombre + "_alta"; d = copiar(o); d.name = nombre; print(nombre, bajar(d, CARAS_GATO)); gatos.append((o, d))
    hornear(gatos, 1024, "michi_color")
    exportar("michi_j")


pedidos = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else list(CARAS) + ["chispa", "michi"]
for nombre in pedidos:
    if nombre == "chispa": chispa()
    elif nombre == "michi": michi()
    else:
        limpiar(); alta = importar(nombre); brillar(alta.data.materials[0], color_de(alta.data.materials[0]))
        o = copiar(alta); soldar(o); print(nombre, bajar(o, CARAS[nombre])); hornear([(alta, o)], 1024, nombre + "_color"); exportar(nombre + "_j")
