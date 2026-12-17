"""Hace las caritas redondas de los dialogos (juego/hud/ret_*.webp) sacandole una foto a cada modelo nuevo.
Uso: python herramientas/retratos.py      (llama solo a Blender)"""
import sys, os, re, json, subprocess, tempfile, unicodedata
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DIR = os.path.join(RAIZ, "vista-previa", "modelos"); HUD = os.path.join(RAIZ, "juego", "hud"); T = os.path.join(tempfile.gettempdir(), "santino_retratos")
BLENDER = r"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe"

AMIGOS = "martina alena ramiro neytan lennon tobias kiosquero".split()
if "--fotos" in sys.argv:
    import bpy, math
    from mathutils import Matrix, Vector
    for nombre, modelo, cu, tex in json.load(open(os.path.join(T, "lista.json"), encoding="utf-8")):
        bpy.ops.wm.read_factory_settings(use_empty=True); e = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=os.path.join(DIR, modelo + "_r.glb"))
        ar = next(o for o in e.objects if o.type == "ARMATURE"); ma = next(o for o in e.objects if o.type == "MESH" and o.parent == ar or o.type == "MESH" and o.find_armature())
        bpy.context.view_layer.update(); mi = ar.matrix_world.inverted()
        for l, s in (("L_", 1), ("R_", -1)):  # baja los brazos (el modelo descansa con los brazos en cruz)
            b = ar.pose.bones[l + "Upperarm"]; p = ar.matrix_world @ b.head; giro = Matrix.Translation(p) @ Matrix.Rotation(-s * math.radians(58), 4, "X") @ Matrix.Translation(-p)
            b.matrix = mi @ giro @ ar.matrix_world @ b.matrix; bpy.context.view_layer.update()
        ev = ma.evaluated_get(bpy.context.evaluated_depsgraph_get()); vs = [ma.matrix_world @ v.co for v in ev.data.vertices]; lo, hi = min(v.z for v in vs), max(v.z for v in vs); H = hi - lo
        cab = [v.y for v in vs if v.z > lo + H * (cu + 0.08)]; m = ma.data.materials[0]; nt = m.node_tree; im = next(n for n in nt.nodes if n.type == "TEX_IMAGE")
        if tex: im.image = bpy.data.images.load(tex)
        next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED").inputs["Roughness"].default_value = 0.8
        if modelo in AMIGOS:
            # El modelo mira hacia X en Blender. Las prendas vienen a escala de 1,13 m y miran hacia -Y.
            previos = set(e.objects)
            bpy.ops.import_scene.gltf(filepath=os.path.join(RAIZ,"juego","compas.glb"))
            for obj in list(e.objects):
                if obj in previos or obj.type != "MESH": continue
                if not obj.name.startswith(modelo+"_"):
                    obj.hide_render = True
                    continue
                obj.matrix_world = Matrix.Translation((0,0,lo)) @ Matrix.Rotation(math.pi/2,4,"Z") @ Matrix.Scale(H/1.13,4) @ obj.matrix_world
                mat = bpy.data.materials.new("Accesorios")
                if not mat.node_tree: mat.use_nodes = True
                attr = mat.node_tree.nodes.new("ShaderNodeVertexColor")
                attr.layer_name = obj.data.color_attributes[0].name
                bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
                mat.node_tree.links.new(attr.outputs["Color"],bsdf.inputs["Base Color"])
                obj.data.materials.clear()
                obj.data.materials.append(mat)
        w = bpy.data.worlds.new("w"); e.world = w
        if not w.node_tree: w.use_nodes = True
        bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND"); bg.inputs[0].default_value = (1, 0.97, 0.94, 1); bg.inputs[1].default_value = 1.25
        l = bpy.data.lights.new("s", "SUN"); l.energy = 2.6; l.angle = 0.3; lo_ = bpy.data.objects.new("s", l); lo_.rotation_euler = (0.35, 0.75, 0); e.collection.objects.link(lo_)
        alto = max(H * (1.05 - (cu - 0.13)), (max(cab) - min(cab)) * 0.98); c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = alto; co = bpy.data.objects.new("c", c); e.collection.objects.link(co)
        co.location = (5, (max(cab) + min(cab)) / 2, lo + H * 1.04 - alto / 2); co.rotation_euler = (math.pi / 2, 0, math.pi / 2); e.camera = co
        e.render.engine = "CYCLES"; e.cycles.samples = 48; e.cycles.use_denoising = False; e.render.film_transparent = True; e.view_settings.view_transform = "Standard"; e.render.resolution_x = e.render.resolution_y = 440
        if modelo in AMIGOS:
            c.ortho_scale = H * (.7 if modelo=="martina" else .632 if modelo=="lennon" else .59 if modelo in ["alena","ramiro"] else .52)
            co.location.z = lo + H * (1.074 if modelo=="lennon" else 1.04) - c.ortho_scale / 2
            e.cycles.samples=16
            e.cycles.max_bounces=3
            e.render.resolution_x=e.render.resolution_y=320
        e.render.filepath = os.path.join(T, nombre + ".png"); bpy.ops.render.render(write_still=True); print("FOTO", nombre)
    sys.exit()

from PIL import Image, ImageDraw, ImageFilter
import numpy as np, struct, io
os.makedirs(T, exist_ok=True)
codigo = open(os.path.join(RAIZ, "juego", "src", "08-personajes.js"), encoding="utf-8").read(); armado = open(os.path.join(RAIZ, "herramientas", "armar_personajes.py"), encoding="utf-8").read()
cuello = {m[0]: float(m[1]) for m in re.findall(r'^ "(\w+)": dict\(.*?cu=\(([.\d]+),', armado, re.M)}
bloque = codigo[codigo.index("const MODELO_DE = {"):]; bloque = bloque[:bloque.index("};")]
quien = {"Papá": ("papa",), "Mamá": ("mama",), "Abuelo": ("abuelo",), "Abuela": ("abuela",), "Tío": ("tio",), "Seño": ("seno",)}
for n, uno, varios in re.findall(r'"?([\wáéíóúñ]+)"?: (?:"(\w+)"|\[([^\]]+)\])', bloque):
    quien[n] = (uno,) if uno else tuple(v.strip().strip('"') for v in varios.split(","))
slug = lambda s: unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
lista = []
for n, (mod, *cols) in quien.items():
    if "--amigos" in sys.argv and mod not in AMIGOS: continue
    tex = None
    if cols:  # misma cuenta que ropa() en 08-personajes.js
        b = open(os.path.join(DIR, mod + "_r.glb"), "rb").read(); k = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + k]); v = j["bufferViews"][j["images"][0]["bufferView"]]; o = 28 + k + v["byteOffset"]
        im = Image.open(io.BytesIO(b[o:o + v["byteLength"]])).convert("RGB"); a = np.asarray(im).astype(float); m = np.asarray(Image.open(os.path.join(DIR, mod + "_mascara.png")).convert("RGB").resize(im.size, Image.BILINEAR)) / 255
        for c, h in enumerate(cols):
            q = np.array([int(h, 16) >> 16 & 255, int(h, 16) >> 8 & 255, int(h, 16) & 255]); luz = a @ [0.3, 0.59, 0.11]; f = np.clip(luz / luz[m[..., c] > 0.5].mean(), 0.6, 1.5); a += (np.minimum(255, q * f[..., None]) - a) * m[..., c:c + 1]
        tex = os.path.join(T, slug(n) + "_tex.png"); Image.fromarray(a.clip(0, 255).astype("uint8")).save(tex)
    lista.append([slug(n), mod, cuello[mod], tex])
json.dump(lista, open(os.path.join(T, "lista.json"), "w"))
r = subprocess.run([BLENDER, "-b", "--factory-startup", "-t", "4", "--python-exit-code", "1", "--python", os.path.abspath(__file__), "--", "--fotos"], capture_output=True, text=True, encoding="utf-8", errors="replace"); print(r.stdout.count("FOTO"), "fotos"); print("\n".join(l for l in (r.stdout + r.stderr).splitlines() if "Error" in l or "line " in l))
if r.returncode or r.stdout.count("FOTO") != len(lista): raise RuntimeError(r.stdout[-1200:])
aro = Image.open(os.path.join(HUD, "ret_garabato.webp")).convert("RGBA"); N, K = aro.width, 4; bb = aro.getbbox(); cx, cy = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2; ri = (bb[2] - bb[0]) / 2 * 0.835
d = Image.new("L", (N * K,) * 2, 0); ImageDraw.Draw(d).ellipse([(cx - ri) * K, (cy - ri) * K, (cx + ri) * K, (cy + ri) * K], fill=255); d = d.resize((N, N), Image.LANCZOS)
FONDOS = [((214, 236, 196), (150, 200, 140)), ((200, 230, 250), (130, 185, 225)), ((252, 228, 180), (235, 180, 120)), ((240, 214, 240), (200, 150, 210)), ((255, 214, 205), (235, 150, 140))]
hechos = []
for i, (n, mod, *_) in enumerate(lista):
    g = np.linspace(0, 1, N)[:, None, None]; A, B = FONDOS[i % 5]; fondo = Image.fromarray(np.repeat(np.array(A) * (1 - g) + np.array(B) * g, N, 1).astype("uint8"), "RGB").convert("RGBA")
    t = int(ri * 2.02); p = Image.open(os.path.join(T, n + ".png")).resize((t, t), Image.LANCZOS); capa = Image.new("RGBA", (N, N)); capa.paste(p, (int(cx - t / 2), int(cy - t / 2))); fondo.alpha_composite(capa)
    o = Image.composite(fondo, aro, d); o.putalpha(Image.fromarray(np.maximum(np.array(aro.getchannel("A")), np.array(d)))); o.save(os.path.join(HUD, "ret_" + n + ".webp"), quality=88); hechos.append(o)
h = Image.new("RGB", (230 * 10, 230 * -(-len(hechos) // 10)), (90, 120, 90))
for i, o in enumerate(hechos): h.paste(o, (i % 10 * 230, i // 10 * 230), o)
h.save(os.path.join(T, "todos.png")); print(os.path.join(T, "todos.png"), [x[0] for x in lista])
