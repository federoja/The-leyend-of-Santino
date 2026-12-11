# Hace copias livianas (sufijo _m) de los modelos .glb con las texturas achicadas, para celulares con poca memoria.
# No toca los originales. Uso: python herramientas/achicar_texturas.py [tamaño]   (por defecto 1024)
import io, json, os, struct, sys
from PIL import Image

DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vista-previa", "modelos")
MODELOS = ["santino_rig", "mama_rig", "papa_rig", "abuela_rig", "abuelo_rig", "tio_rig", "seno_rig",
           "kira_tripo", "lola_tripo", "bosque_a_j", "bosque_b_j"]
TAM = int(sys.argv[1]) if len(sys.argv) > 1 else 1024


def leer(ruta):
    b = open(ruta, "rb").read()
    pos, js, binario = 12, None, b""
    while pos < len(b):
        largo, tipo = struct.unpack("<II", b[pos:pos + 8])
        datos = b[pos + 8:pos + 8 + largo]
        if tipo == 0x4E4F534A: js = json.loads(datos)
        elif tipo == 0x004E4942: binario = datos
        pos += 8 + largo
    return js, binario


def escribir(ruta, js, binario):
    j = json.dumps(js, separators=(",", ":")).encode()
    j += b" " * (-len(j) % 4)
    binario += b"\0" * (-len(binario) % 4)
    total = 12 + 8 + len(j) + 8 + len(binario)
    with open(ruta, "wb") as f:
        f.write(struct.pack("<III", 0x46546C67, 2, total))
        f.write(struct.pack("<II", len(j), 0x4E4F534A)); f.write(j)
        f.write(struct.pack("<II", len(binario), 0x004E4942)); f.write(binario)


def achicar(nombre):
    # reemplaza solo los bytes de las imagenes dentro del buffer 0 y corre los demas desplazamientos
    # (incluidos los de EXT_meshopt_compression); el buffer de respaldo de meshopt queda igual
    js, binario = leer(os.path.join(DIR, nombre + ".glb"))
    binario = bytearray(binario)
    refs = []  # dicts con byteOffset que apuntan al buffer 0
    for bv in js["bufferViews"]:
        if bv.get("buffer", 0) == 0: refs.append(bv)
        mo = bv.get("extensions", {}).get("EXT_meshopt_compression")
        if mo and mo.get("buffer", 0) == 0: refs.append(mo)
    imagenes = [im for im in js.get("images", []) if "bufferView" in im]
    imagenes.sort(key=lambda im: js["bufferViews"][im["bufferView"]].get("byteOffset", 0), reverse=True)
    for im in imagenes:
        bv = js["bufferViews"][im["bufferView"]]
        ini, largo = bv.get("byteOffset", 0), bv["byteLength"]
        img = Image.open(io.BytesIO(bytes(binario[ini:ini + largo])))
        if max(img.size) <= TAM: continue
        img = img.convert("RGB").resize((TAM, round(TAM * img.size[1] / img.size[0])), Image.LANCZOS)
        s = io.BytesIO(); img.save(s, "JPEG", quality=88); nuevo = s.getvalue()
        nuevo += b"\0" * ((largo - len(nuevo)) % 4)   # el cambio de largo es multiplo de 4: lo de despues sigue alineado
        delta = len(nuevo) - largo
        binario[ini:ini + largo] = nuevo
        bv["byteLength"] = len(nuevo); im["mimeType"] = "image/jpeg"
        for r in refs:
            if r is not bv and r.get("byteOffset", 0) > ini: r["byteOffset"] = r.get("byteOffset", 0) + delta
    js["buffers"][0]["byteLength"] = len(binario)
    escribir(os.path.join(DIR, nombre + "_m.glb"), js, bytes(binario))
    print(nombre + "_m.glb", round(len(binario) / 1e3), "KB")


for m in MODELOS: achicar(m)
