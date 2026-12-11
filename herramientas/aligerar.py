# Aligera los modelos generados para que el juego rinda en el celular, y separa las planchas de utileria.
# Uso: blender --background --python herramientas/aligerar.py
import bpy, os, json
from mathutils import Vector

DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vista-previa", "modelos")
MONSTRUOS = {"borron": 3000, "borron_grande": 3500, "borron_ladron": 4500, "nube": 10000, "golem": 8000}
PLANCHAS = ["bosque_a", "bosque_b"]
TOPE_ARBOL, TOPE_CHICO = 1200, 450   # los arboles son las cuatro primeras piezas de bosque_b


def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def importar(nombre):
    bpy.ops.import_scene.gltf(filepath=os.path.join(DIR, nombre + ".glb"))
    mallas = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for o in mallas:
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return mallas


def solo_color(tam):
    # el juego pinta con sombreado de dibujo: alcanza con la textura de color, mas chica
    for mat in bpy.data.materials:
        if not mat.use_nodes:
            continue
        nt = mat.node_tree
        bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not bsdf:
            continue
        for nombre in ("Normal", "Metallic", "Roughness"):
            for l in list(bsdf.inputs[nombre].links):
                nt.links.remove(l)
        bsdf.inputs["Metallic"].default_value = 0
        bsdf.inputs["Roughness"].default_value = 1
        for l in bsdf.inputs["Base Color"].links:
            img = getattr(l.from_node, "image", None)
            if img and max(img.size) > tam:
                img.scale(tam, tam)


def exportar(nombre):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=os.path.join(DIR, nombre + ".glb"), export_format="GLB", use_selection=True,
                              export_image_format="JPEG", export_jpeg_quality=88, export_apply=True, export_animations=False)


resumen = {}
for nombre, caras in MONSTRUOS.items():
    limpiar()
    for o in importar(nombre):
        n = len(o.data.polygons)
        if n > caras:
            m = o.modifiers.new("menos", "DECIMATE")
            m.ratio = caras / n
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.modifier_apply(modifier=m.name)
        for p in o.data.polygons:
            p.use_smooth = True
        resumen[nombre] = len(o.data.polygons)
    solo_color(1024)
    exportar(nombre + "_j")

for nombre in PLANCHAS:
    limpiar()
    for o in importar(nombre):
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.mesh.separate(type="LOOSE")
        bpy.ops.object.mode_set(mode="OBJECT")
    partes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    cajas = []
    for o in partes:
        ps = [o.matrix_world @ Vector(c) for c in o.bound_box]
        cajas.append((Vector((min(p.x for p in ps), min(p.y for p in ps), min(p.z for p in ps))), Vector((max(p.x for p in ps), max(p.y for p in ps), max(p.z for p in ps)))))
    # junta las partes sueltas cuyas cajas se tocan: cada grupo es un objeto de la plancha
    padre = list(range(len(partes)))

    def raiz(i):
        while padre[i] != i:
            padre[i] = padre[padre[i]]
            i = padre[i]
        return i

    M = 0.004
    for i in range(len(partes)):
        for j in range(i + 1, len(partes)):
            a, b = cajas[i], cajas[j]
            if all(a[0][k] - M <= b[1][k] and b[0][k] - M <= a[1][k] for k in range(3)):
                padre[raiz(i)] = raiz(j)
    grupos = {}
    for i in range(len(partes)):
        grupos.setdefault(raiz(i), []).append(i)
    piezas = []
    for ids in grupos.values():
        bpy.ops.object.select_all(action="DESELECT")
        for i in ids:
            partes[i].select_set(True)
        bpy.context.view_layer.objects.active = partes[ids[0]]
        if len(ids) > 1:
            bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active
        ps = [o.matrix_world @ Vector(c) for c in o.bound_box]
        mn = Vector((min(p.x for p in ps), min(p.y for p in ps), min(p.z for p in ps)))
        mx = Vector((max(p.x for p in ps), max(p.y for p in ps), max(p.z for p in ps)))
        if len(o.data.polygons) < 60:      # migas sueltas
            bpy.data.objects.remove(o)
            continue
        piezas.append((o, mn, mx))
    # en Blender la plancha queda parada en el plano X-Z: se ordena por filas (de arriba a abajo) y de izquierda a derecha
    piezas.sort(key=lambda p: (-round(((p[1].z + p[2].z) / 2) / 0.12), (p[1].x + p[2].x) / 2))
    lista = []
    for k, (o, mn, mx) in enumerate(piezas):
        o.name = "%s_%02d" % (nombre, k)
        centro = Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))
        o.data.transform(__import__("mathutils").Matrix.Translation(-centro))
        o.location = (0, 0, 0)
        TOPE = TOPE_ARBOL if (nombre == "bosque_b" and k < 4) else TOPE_CHICO
        if len(o.data.polygons) > TOPE:     # se repiten muchas veces en el mundo: tienen que ser livianas
            m = o.modifiers.new("menos", "DECIMATE")
            m.ratio = TOPE / len(o.data.polygons)
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.modifier_apply(modifier=m.name)
        for p in o.data.polygons:
            p.use_smooth = True
        lista.append({"n": o.name, "caras": len(o.data.polygons), "tam": [round(mx.x - mn.x, 3), round(mx.z - mn.z, 3), round(mx.y - mn.y, 3)], "en": [round(centro.x, 2), round(centro.z, 2)]})
    resumen[nombre] = lista
    solo_color(2048)
    exportar(nombre + "_j")

with open(os.path.join(DIR, "aligerar.json"), "w", encoding="utf-8") as f:
    json.dump(resumen, f, indent=1)
print("LISTO", json.dumps(resumen))
