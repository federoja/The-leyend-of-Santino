"""Suaviza cómo la piel sigue a los brazos (axilas, mangas, hombros) en los personajes *_r.glb.

Mueve cada brazo de prueba, busca dónde la malla se estira o se desgarra y reparte los pesos
entre los vértices de alrededor. No toca posiciones, UV, texturas, triángulos ni huesos.
Los dedos y la cabeza quedan como estaban. Trabaja sobre archivos sin comprimir:

    node herramientas/descomprimir.mjs vista-previa/modelos/tio_r.glb
    python herramientas/axilas.py vista-previa/modelos/tio_r.glb      (--ver solo mide)
    python herramientas/comprimir.py
"""
import json, struct, sys
from pathlib import Path
import numpy as np

TIPO = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
ANCHO = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def giro(eje, grados):
    a = np.radians(grados); x, y, z = eje; c, s, t = np.cos(a), np.sin(a), 1 - np.cos(a)
    return np.array([[t*x*x+c, t*x*y-s*z, t*x*z+s*y], [t*x*y+s*z, t*y*y+c, t*y*z-s*x], [t*x*z-s*y, t*y*z+s*x, t*z*z+c]])


def main(ruta, solo_ver):
    datos = bytearray(Path(ruta).read_bytes())
    largo = struct.unpack_from("<I", datos, 12)[0]; g = json.loads(datos[20:20+largo]); bin0 = 28 + largo
    if "EXT_meshopt_compression" in g.get("extensionsUsed", []): raise SystemExit(f"{ruta}: primero descomprimir")

    def vista(i):
        a = g["accessors"][i]; v = g["bufferViews"][a["bufferView"]]; t = np.dtype(TIPO[a["componentType"]]); n = ANCHO[a["type"]]
        return np.ndarray((a["count"], n), t, datos, bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0), (v.get("byteStride", t.itemsize*n), t.itemsize))

    sk = g["skins"][0]; nombres = [g["nodes"][i]["name"] for i in sk["joints"]]; nb = len(nombres)
    inv = vista(sk["inverseBindMatrices"]).astype(float).reshape(-1, 4, 4).transpose(0, 2, 1)
    cabeza = np.array([np.linalg.inv(m)[:3, 3] for m in inv])
    pr = g["meshes"][0]["primitives"][0]; at = pr["attributes"]
    P = vista(at["POSITION"]).astype(float); J = vista(at["JOINTS_0"]); W8 = vista(at["WEIGHTS_0"]); esc = 255 if W8.dtype == np.uint8 else 65535 if W8.dtype == np.uint16 else 1
    tri = vista(pr["indices"]).reshape(-1, 3).astype(int)
    alto = np.ptp(P[:, 1])
    # los vértices repetidos por la costura de la textura se mueven juntos
    _, uno, de = np.unique(np.round(P/alto*1e5).astype(int), axis=0, return_index=True, return_inverse=True); de = de.ravel()
    n = len(uno); Q = P[uno]; W = np.zeros((len(P), nb)); np.add.at(W, (np.arange(len(P))[:, None], J), W8/esc)
    S = np.zeros((n, nb)); np.add.at(S, de, W); S /= S.sum(1, keepdims=True); S0 = S.copy()
    t = de[tri]; E = np.unique(np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1), axis=0); E = E[E[:, 0] != E[:, 1]]
    L0 = np.linalg.norm(Q[E[:, 0]]-Q[E[:, 1]], axis=1)
    padre = {c: i for i, x in enumerate(g["nodes"]) for c in x.get("children", [])}
    def cuelga(j, raiz):
        k = sk["joints"][j]
        while k is not None:
            if g["nodes"][k]["name"] == raiz: return True
            k = padre.get(k)
        return False
    poses = []
    for l in "LR":
        h = nombres.index(l+"_Upperarm"); lado = np.sign(cabeza[h, 2]); baja = np.array([cuelga(j, l+"_Upperarm") for j in range(nb)])
        for eje, gr in (((1, 0, 0), -65*lado), ((0, 0, 1), 70), ((0, 0, 1), -45), ((0, 1, 0), 50*lado)):
            poses.append((giro(eje, gr), cabeza[h], baja))
    def estira(S):
        peor = np.zeros(len(E))
        for R, c, baja in poses:
            q = Q + S[:, baja].sum(1)[:, None]*((Q-c)@R.T + c - Q)
            peor = np.maximum(peor, np.linalg.norm(q[E[:, 0]]-q[E[:, 1]], axis=1) - L0*1.8)
        return peor/alto
    def informe(S):
        e = estira(S); m = e > .006
        informe.n = m.sum(), e.max()
        return f"{m.sum():4d} bordes rotos, el peor {e.max()*100:.1f}% de la altura"
    antes = informe(S); n0 = informe.n
    if solo_ver: print(Path(ruta).name, antes); return
    grado = np.bincount(E.ravel(), minlength=n).astype(float)
    def media(M):
        o = np.zeros_like(M); np.add.at(o, E[:, 0], M[E[:, 1]]); np.add.at(o, E[:, 1], M[E[:, 0]]); return o/np.maximum(grado, 1)[(...,)+(None,)*(M.ndim-1)]
    fijo = np.array([k.endswith("_Hand") or k == "Head" or "Neck" in k for k in nombres]); libre = 1 - np.clip(S0[:, fijo].sum(1)*2, 0, 1)
    for vuelta in range(5):
        e = estira(S); m = np.zeros(n); mal = e > .004
        if not mal.any(): break
        m[E[mal].ravel()] = 1
        for _ in range(5):
            veci = m.copy(); np.maximum.at(veci, E[:, 0], m[E[:, 1]]*.86); np.maximum.at(veci, E[:, 1], m[E[:, 0]]*.86); m = veci
        m = (m*libre)[:, None]
        for _ in range(8): S += .6*m*(media(S)-S)
    # volver a cuatro huesos por vértice
    orden = np.argsort(-S, 1)[:, :4]; w = np.take_along_axis(S, orden, 1); w /= w.sum(1, keepdims=True)
    F = np.zeros_like(S); np.put_along_axis(F, orden, w, 1)
    toca = np.abs(F-S0).max(1) > .004; v = toca[de]
    ent = np.floor(w*esc+.5).astype(int); ent[:, 0] += esc-ent.sum(1)
    assert (ent >= 0).all() and esc > 1
    fin = informe(F)
    if informe.n[0] > n0[0]*.8 or informe.n[1] > n0[1]*1.05:
        print(f"{Path(ruta).name:26s} queda como estaba ({antes})"); return
    J[v] = np.where(ent[de] > 0, orden[de], 0)[v]; W8[v] = ent[de][v]
    Path(ruta).write_bytes(datos)
    print(f"{Path(ruta).name:26s} antes {antes} | después {fin} | {v.sum()} de {len(P)} vértices")


if __name__ == "__main__":
    for r in [a for a in sys.argv[1:] if a != "--ver"]: main(r, "--ver" in sys.argv)
