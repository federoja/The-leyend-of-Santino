"""Lista de todo lo que hace falta para jugar sin internet: juego/archivos.json.

La usa armar.py cada vez que arma el juego. Cada archivo lleva una huella de su contenido: el celular vuelve a bajar
solo lo que cambió (juego/sw.js). La versión es una huella de todo junto y va también dentro de index.html.
"""
import hashlib, json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
JUEGO = RAIZ / "juego"
AFUERA = {"index.html", "sw.js", "archivos.json", "prueba.js", "prueba-anim.html", "visor.html"}
TEXTO = {".html", ".js", ".json", ".gltf", ".css", ".webmanifest", ".svg", ".txt"}
SOLO = {"kira_tripo": "n", "lola_tripo": "n", "bosque_a_j": "n", "bosque_b_j": "n"}  # con _m son los del modo liviano


def huella(p: Path) -> str:
    b = p.read_bytes()
    if p.suffix in TEXTO: b = b.replace(b"\r\n", b"\n")  # git publica los textos con finales de línea de Linux
    return hashlib.sha1(b).hexdigest()[:10]


def grupo(ruta: str) -> str:
    """v: video (se baja al final) · l / n: solo del modo liviano / solo del normal · "": siempre"""
    if ruta.endswith(".mp4"): return "v"
    n = Path(ruta).stem
    if n in SOLO: return SOLO[n]
    if n.endswith("_m") and n[:-2] in SOLO: return "l"
    return ""


def lista() -> list:
    rutas = [l.strip() for l in (RAIZ / "herramientas/sinred_modelos.txt").read_text(encoding="utf8").splitlines()]
    rutas = [r for r in rutas if r and not r.startswith("#")]
    voces = set(json.loads((JUEGO / "voces/mapa.json").read_text(encoding="utf8")).values()) | {"mapa.json"}
    for p in sorted(JUEGO.rglob("*")):
        r = p.relative_to(JUEGO).as_posix()
        if not p.is_file() or r in AFUERA or r.split("/")[0] in ("src", "artifacts") or r.startswith("captura"): continue
        if r.startswith("voces/") and r[6:] not in voces: continue
        rutas.append("juego/" + r)
    return [[r, huella(RAIZ / r), (RAIZ / r).stat().st_size, grupo(r)] for r in sorted(rutas, key=lambda r: (r.endswith(".mp4"), r.startswith("juego/voces/"), r))]


def aplicar(index: bytes) -> tuple[bytes, bytes]:
    """Devuelve index.html con la versión y el peso puestos, y archivos.json."""
    a = lista()
    v = hashlib.sha1("".join(x[0] + x[1] for x in a).encode() + index.replace(b"\r\n", b"\n")).hexdigest()[:12]
    mb = lambda g: str(round(sum(x[2] for x in a if x[3] in ("", "v", g)) / 1e6))
    index = index.replace(b"__VERSION__", v.encode(), 1).replace(b"__PESO__", f"{mb('l')} {mb('n')}".encode(), 1)
    return index, json.dumps({"v": v, "archivos": a}, ensure_ascii=False, separators=(",", ":")).encode()
