# Saca de la Universal Animation Library (Quaternius, CC0) solo los movimientos que usa el juego, sin muñeco ni dedos:
# de 16 MB a un archivito. Deja vista-previa/modelos/animaciones_ual.glb.  Uso: python herramientas/extraer_animaciones.py
import json, os, struct
import numpy as np
RAIZ = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vista-previa", "modelos")
N = os.path.join(RAIZ, "Nuevos assets")
FUENTES = {
    os.path.join(N, "Universal Animation Library[Standard]", "Unreal-Godot", "UAL1_Standard.glb"): ["Idle_Talking_Loop", "Push_Loop", "Dance_Loop", "Fixing_Kneeling"],
    os.path.join(N, "Universal Animation Library 2[Standard]", "Unreal-Godot", "UAL2_Standard.glb"): ["Chest_Open", "Farm_Harvest", "Idle_FoldArms_Loop"],
}
HUESOS = {"root", "pelvis", "spine_01", "spine_02", "spine_03", "neck_01", "Head"} | {h + l for l in ("_l", "_r") for h in ("clavicle", "upperarm", "lowerarm", "hand", "thigh", "calf", "foot", "ball")}
sal = {"asset": {"version": "2.0", "copyright": "Quaternius - CC0"}, "scene": 0, "buffers": [{}], "bufferViews": [], "accessors": [], "animations": []}; binario = bytearray()


def poner(a, tipo):
    a = np.ascontiguousarray(a, np.float32); sal["bufferViews"].append({"buffer": 0, "byteOffset": len(binario), "byteLength": a.nbytes}); binario.extend(a.tobytes())
    ac = {"bufferView": len(sal["bufferViews"]) - 1, "componentType": 5126, "count": len(a), "type": tipo}
    if tipo == "SCALAR": ac["min"], ac["max"] = [float(a.min())], [float(a.max())]
    sal["accessors"].append(ac); return len(sal["accessors"]) - 1


for ruta, clips in FUENTES.items():
    b = open(ruta, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); ini = 28 + n
    def leer(i):
        a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; k = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}[a["type"]]
        assert a["componentType"] == 5126 and "byteStride" not in v
        return np.frombuffer(b, np.float32, a["count"] * k, ini + v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, k)
    if "nodes" not in sal:
        nombres = []
        sal["nodes"] = []; nuevo = {}
        def sumar(i):
            x = j["nodes"][i]; k = len(sal["nodes"]); nuevo[x["name"]] = k; d = {c: x[c] for c in ("name", "translation", "rotation") if c in x}; sal["nodes"].append(d)
            h = [sumar(c) for c in x.get("children", []) if j["nodes"][c]["name"] in HUESOS]
            if h: d["children"] = h
            return k
        sal["scenes"] = [{"nodes": [sumar(next(i for i, x in enumerate(j["nodes"]) if x.get("name") == "root"))]}]
        sal["skins"] = [{"joints": list(range(len(sal["nodes"])))}]
    for nombre in clips:
        a = next(x for x in j["animations"] if x["name"] == nombre); chs, sams = [], []; tiempos = {}
        for c in a["channels"]:
            h, camino = j["nodes"][c["target"]["node"]]["name"], c["target"]["path"]
            if h not in HUESOS or not (camino == "rotation" or (camino == "translation" and h == "pelvis")): continue
            s = a["samplers"][c["sampler"]]; t = leer(s["input"]); v = leer(s["output"]); ii = np.unique(np.append(np.arange(0, len(t), 2), len(t) - 1))
            if s["input"] not in tiempos: tiempos[s["input"]] = poner(t[ii], "SCALAR")
            sams.append({"input": tiempos[s["input"]], "output": poner(v[ii], "VEC%d" % v.shape[1]), "interpolation": "LINEAR"})
            chs.append({"sampler": len(sams) - 1, "target": {"node": nuevo[h], "path": camino}})
        sal["animations"].append({"name": nombre, "channels": chs, "samplers": sams})
sal["buffers"][0]["byteLength"] = len(binario)
js = json.dumps(sal, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4)
with open(os.path.join(RAIZ, "animaciones_ual.glb"), "wb") as f:
    f.write(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(binario)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(binario), 0x004E4942) + binario)
print(len(sal["animations"]), "movimientos,", round((len(js) + len(binario)) / 1024), "KB")
