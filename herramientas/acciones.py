"""Junta en juego/acciones.glb solo los movimientos de KayKit que usa el juego.

Los cinco paquetes enteros pesan 3,5 MB y se usaban una veintena de clips: así la primera carga baja mucho menos.
La lista sale sola de juego/src/08-personajes.js (KAYKIT, CLIPS_NENE y el saludo de la familia).
Si se suma un movimiento ahí, volver a correr:   python herramientas/acciones.py
"""
import json, re, shutil, struct, subprocess, sys, tempfile
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
RIG = RAIZ / "vista-previa/modelos/asset kaykit/KayKit_Character_Animations_1.1/Animations/gltf/Rig_Medium"
PAQUETES = ["CombatMelee", "MovementAdvanced", "MovementBasic", "General", "Simulation"]
HUESOS = {"hips", "spine", "chest", "head"} | {h + l for l in "lr" for h in
          ("upperarm", "lowerarm", "wrist", "upperleg", "lowerleg", "foot", "toes")}
SALIDA = RAIZ / "juego/acciones.glb"

fuente = (RAIZ / "juego/src/08-personajes.js").read_text(encoding="utf8")
usados = {("Simulation", "Waving")} | {(p, c) for p, c in re.findall(r'\["\w+", "(\w+)", "(\w+)"', fuente) if p in PAQUETES and c not in PAQUETES}
limpio = lambda s: re.sub(r"[.\s\[\]:/]", "", s)  # three.js les saca los puntos a los nombres

sal = {"asset": {"version": "2.0", "copyright": "KayKit (Kay Lousberg) - CC0"}, "scene": 0, "buffers": [{}],
       "bufferViews": [], "accessors": [], "animations": []}
binario = bytearray()


def poner(a, tipo, corto=False):
    dato = np.round(np.clip(a, -1, 1) * 32767).astype("<i2") if corto else np.ascontiguousarray(a, "<f4")
    sal["bufferViews"].append({"buffer": 0, "byteOffset": len(binario), "byteLength": dato.nbytes})
    binario.extend(dato.tobytes())
    ac = {"bufferView": len(sal["bufferViews"]) - 1, "componentType": 5122 if corto else 5126, "count": len(a), "type": tipo}
    if corto: ac["normalized"] = True
    if tipo == "SCALAR": ac["min"], ac["max"] = [float(dato.min())], [float(dato.max())]
    sal["accessors"].append(ac)
    return len(sal["accessors"]) - 1


nuevo, reposo = {}, None
with tempfile.TemporaryDirectory() as tmp:
    for paquete in PAQUETES:
        copia = Path(tmp) / f"{paquete}.glb"
        shutil.copy(RIG / f"Rig_Medium_{paquete}.glb", copia)
        subprocess.run(["node", str(RAIZ / "herramientas/descomprimir.mjs"), str(copia)], check=True, stdout=subprocess.DEVNULL)
        b = copia.read_bytes(); n = struct.unpack_from("<I", b, 12)[0]; j = json.loads(b[20:20 + n]); ini = 28 + n
        nodos = j["nodes"]; padre = {c: i for i, x in enumerate(nodos) for c in x.get("children", [])}
        def leer(i):
            a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; k = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}[a["type"]]
            assert a["componentType"] == 5126 and v.get("byteStride", k * 4) == k * 4
            return np.frombuffer(b, "<f4", a["count"] * k, ini + v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, k)
        # los huesos que se copian y todos los que tienen arriba
        joints = {q for s in j["skins"] for q in s["joints"]}; quedan = set()
        for i in joints:
            if limpio(nodos[i]["name"]) in HUESOS:
                while i is not None: quedan.add(i); i = padre.get(i)
        pose = {nodos[i]["name"]: [nodos[i].get(k) for k in ("translation", "rotation", "scale")] for i in quedan}
        if reposo is None:
            reposo = pose; sal["nodes"] = []; huesos = []
            def sumar(i):
                x = nodos[i]; k = len(sal["nodes"]); nuevo[x["name"]] = k
                d = {c: x[c] for c in ("name", "translation", "rotation", "scale") if c in x}; sal["nodes"].append(d)
                if i in joints: huesos.append(k)
                h = [sumar(c) for c in x.get("children", []) if c in quedan]
                if h: d["children"] = h
                return k
            sal["scenes"] = [{"nodes": [sumar(i) for i in quedan if i not in padre]}]; sal["skins"] = [{"joints": huesos}]
        elif json.dumps(pose, sort_keys=True) != json.dumps(reposo, sort_keys=True):
            dif = [k for k in reposo if any(not np.allclose(p or [0], q or [0], atol=1e-5) for p, q in zip(reposo[k], pose.get(k, [None] * 3)))]
            if dif: sys.exit(f"{paquete}: la pose de reposo es otra en {dif}")
        for anim in j["animations"]:
            if (paquete, anim["name"]) not in usados: continue
            usados.discard((paquete, anim["name"])); canales, muestras, tiempos = [], [], {}
            for c in anim["channels"]:
                i, camino = c["target"]["node"], c["target"]["path"]
                if i not in quedan: continue
                s = anim["samplers"][c["sampler"]]; v = leer(s["output"]); quieto = nodos[i].get(camino)
                if camino != "rotation":  # largos de hueso que nunca cambian: ya están en la pose de reposo
                    base = quieto or ([1, 1, 1] if camino == "scale" else [0, 0, 0])
                    if np.abs(v - np.array(base)).max() < 1e-4: continue
                t = leer(s["input"]); clave = t.tobytes()
                if clave not in tiempos: tiempos[clave] = poner(t, "SCALAR")
                muestras.append({"input": tiempos[clave], "output": poner(v, f"VEC{v.shape[1]}", camino == "rotation"), "interpolation": s.get("interpolation", "LINEAR")})
                canales.append({"sampler": len(muestras) - 1, "target": {"node": nuevo[nodos[i]["name"]], "path": camino}})
            sal["animations"].append({"name": anim["name"], "channels": canales, "samplers": muestras})
if usados: sys.exit(f"no aparecen: {sorted(usados)}")
sal["buffers"][0]["byteLength"] = len(binario)
js = json.dumps(sal, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); binario += b"\0" * (-len(binario) % 4)
SALIDA.write_bytes(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(binario)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(binario), 0x004E4942) + bytes(binario))
subprocess.run([sys.executable, str(RAIZ / "herramientas/comprimir.py"), str(SALIDA)], check=True)
print(len(sal["animations"]), "movimientos,", SALIDA.stat().st_size // 1024, "KB")
