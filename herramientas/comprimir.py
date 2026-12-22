"""Comprime modelos GLB con EXT_meshopt_compression para que el celular baje menos.

No cambia triángulos, huesos, UV, texturas ni nombres. Solo redondea decimales que no se ven
(posición: 1 parte en 30.000; normales y colores float: 1 en 500) y comprime los datos.
El juego ya trae MeshoptDecoder, así que no hay que tocar el código que carga los modelos.

Usa el compresor que viene con Blender 5.3; no hace falta instalar nada.

    python herramientas/comprimir.py                  # todos los modelos que usa el juego
    python herramientas/comprimir.py juego/pueblo.glb # uno o varios

Conviene correrlo de nuevo después de regenerar un modelo. Los ya comprimidos se saltean.
"""
import ctypes, json, struct, sys
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
EXT = "EXT_meshopt_compression"
DLL = Path(r"C:\Program Files\Blender Foundation\Blender 5.3\blender.shared\bf_intern_meshopt_bridge.dll")
BYTES = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
PARTES = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT2": 4, "MAT3": 9, "MAT4": 16}
PATRONES = ["juego/*.glb", "vista-previa/modelos/*.glb",
            "vista-previa/modelos/asset kaykit/KayKit_Character_Animations_1.1/Animations/gltf/Rig_Medium/*.glb"]


def compresor():
    lib = ctypes.CDLL(str(DLL))
    lib.encodeVertexVersion.argtypes = [ctypes.c_int]
    lib.encodeIndexVersion.argtypes = [ctypes.c_int]
    lib.encodeVertexVersion(0)  # la versión que entiende el decodificador de three.js
    lib.encodeIndexVersion(1)
    for nombre in ("Vertex", "Index", "IndexSequence"):
        tope = getattr(lib, f"encode{nombre}BufferBound" if nombre != "IndexSequence" else "encodeIndexSequenceBound")
        tope.argtypes = [ctypes.c_size_t, ctypes.c_size_t]
        tope.restype = ctypes.c_size_t
    lib.encodeVertexBuffer.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_void_p, ctypes.c_size_t, ctypes.c_size_t]
    lib.encodeVertexBuffer.restype = ctypes.c_size_t
    for f in (lib.encodeIndexBuffer, lib.encodeIndexSequence):
        f.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_void_p, ctypes.c_size_t]
        f.restype = ctypes.c_size_t
    return lib


def leer(ruta):
    datos = ruta.read_bytes()
    n = struct.unpack_from("<I", datos, 12)[0]
    j = json.loads(datos[20:20 + n])
    resto = 20 + n
    binario = datos[resto + 8:resto + 8 + struct.unpack_from("<I", datos, resto)[0]]
    return j, binario


def redondear(trozo, bits):
    """Deja solo `bits` de mantisa en floats de 32 bits. Se comprime mucho mejor."""
    u = np.frombuffer(trozo, dtype="<u4").copy()
    sobran = 23 - bits
    finito = (u & 0x7F800000) != 0x7F800000
    u[finito] = (u[finito] + np.uint32(1 << (sobran - 1))) & np.uint32((0xFFFFFFFF << sobran) & 0xFFFFFFFF)
    return u.tobytes()


def usos(j):
    """Para cada bufferView: qué accesores lo usan y con qué papel."""
    papel = {}
    for malla in j.get("meshes", []):
        for p in malla["primitives"]:
            if "indices" in p:
                papel[p["indices"]] = ("indices", p.get("mode", 4))
            for nombre, a in p["attributes"].items():
                papel.setdefault(a, ("atributo", nombre))
    vistas = {}
    for i, a in enumerate(j.get("accessors", [])):
        if "sparse" in a:
            raise ValueError("tiene accesores sparse; no lo toco")
        if "bufferView" in a:
            vistas.setdefault(a["bufferView"], []).append((a, papel.get(i, ("otro", None))))
    return vistas


def comprimir(ruta, lib):
    j, binario = leer(ruta)
    if EXT in j.get("extensionsUsed", []):
        return None
    if len(j.get("buffers", [])) != 1:
        raise ValueError("tiene más de un buffer; no lo toco")
    vistas_usadas = usos(j)
    imagenes = {i["bufferView"] for i in j.get("images", []) if "bufferView" in i}
    salida, respaldo, comprimidas = bytearray(), 0, 0

    for i, v in enumerate(j.get("bufferViews", [])):
        trozo = binario[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]
        acc = vistas_usadas.get(i, [])
        modo = None
        if acc and i not in imagenes:
            tamanos = {BYTES[a["componentType"]] * PARTES[a["type"]] for a, _ in acc}
            paso = v.get("byteStride") or (tamanos.pop() if len(tamanos) == 1 else 4)
            clases = {r[0] for _, r in acc}
            if clases == {"indices"} and len(acc) == 1 and paso in (2, 4):
                modo = "TRIANGLES" if acc[0][1][1] == 4 and acc[0][0]["count"] % 3 == 0 else "INDICES"
            elif paso % 4 == 0 and paso <= 256 and len(trozo) % paso == 0:
                modo = "ATTRIBUTES"
            # decimales: solo cuando toda la vista son floats del mismo papel
            if modo == "ATTRIBUTES" and all(a["componentType"] == 5126 for a, _ in acc) and clases == {"atributo"}:
                nombres = {r[1] for _, r in acc}
                if nombres == {"POSITION"}:
                    trozo = redondear(trozo, 15)
                elif all(n == "NORMAL" or n.startswith("COLOR") for n in nombres):
                    trozo = redondear(trozo, 9)

        while len(salida) % 4:
            salida.append(0)
        if modo is None:
            v["buffer"], v["byteOffset"] = 0, len(salida)
            salida += trozo
            continue

        cantidad = len(trozo) // paso
        origen = ctypes.create_string_buffer(trozo, len(trozo))
        if modo == "ATTRIBUTES":
            tope = lib.encodeVertexBufferBound(cantidad, paso)
            destino = ctypes.create_string_buffer(tope)
            largo = lib.encodeVertexBuffer(destino, tope, origen, cantidad, paso)
        else:
            idx = np.frombuffer(trozo, dtype="<u2" if paso == 2 else "<u4").astype(np.uint32)
            ancho = np.ascontiguousarray(idx)
            triangulos = modo == "TRIANGLES"
            tope = (lib.encodeIndexBufferBound if triangulos else lib.encodeIndexSequenceBound)(cantidad, int(idx.max()) + 1)
            destino = ctypes.create_string_buffer(tope)
            f = lib.encodeIndexBuffer if triangulos else lib.encodeIndexSequence
            largo = f(destino, tope, ancho.ctypes.data_as(ctypes.c_void_p), cantidad)
        if not largo:
            raise ValueError(f"falló la compresión de la vista {i}")
        v["extensions"] = {**v.get("extensions", {}), EXT: {
            "buffer": 0, "byteOffset": len(salida), "byteLength": largo,
            "byteStride": paso, "count": cantidad, "mode": modo}}
        salida += destino.raw[:largo]
        v["buffer"], v["byteOffset"] = 1, respaldo
        respaldo += (v["byteLength"] + 3) & ~3
        comprimidas += 1

    if not comprimidas:
        return None
    while len(salida) % 4:
        salida.append(0)
    j["buffers"] = [{"byteLength": len(salida)}, {"byteLength": respaldo, "extensions": {EXT: {"fallback": True}}}]
    for clave in ("extensionsUsed", "extensionsRequired"):
        j[clave] = sorted(set(j.get(clave, [])) | {EXT})
    texto = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode()
    texto += b" " * (-len(texto) % 4)
    total = 12 + 8 + len(texto) + 8 + len(salida)
    nuevo = (struct.pack("<4sII", b"glTF", 2, total) + struct.pack("<I4s", len(texto), b"JSON") + texto
             + struct.pack("<I4s", len(salida), b"BIN\0") + bytes(salida))
    return nuevo if len(nuevo) < ruta.stat().st_size * 0.95 else None


def main():
    rutas = [Path(a).resolve() for a in sys.argv[1:]] or sorted(r for p in PATRONES for r in RAIZ.glob(p))
    lib = compresor()
    antes = despues = hechos = 0
    for ruta in rutas:
        peso = ruta.stat().st_size
        nuevo = comprimir(ruta, lib)
        antes += peso
        despues += len(nuevo) if nuevo else peso
        if nuevo:
            ruta.write_bytes(nuevo)
            hechos += 1
    print(f"{hechos} de {len(rutas)} modelos comprimidos: {antes / 1e6:.1f} MB -> {despues / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
