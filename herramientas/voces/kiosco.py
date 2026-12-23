# Graba las frases del kiosco (ElevenLabs, eleven_v4) con las voces de siempre y las suma a juego/voces/mapa.json.
# Lee los textos de 14-capitulo1-familia-kiosco.js: si cambia uno, se corre de nuevo y graba solo lo que falta.
#   python -X utf8 herramientas/voces/kiosco.py [--contar]
import hashlib, json, os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import el
from grabar_datos import vid
JUEGO = Path(__file__).resolve().parents[2] / "juego"
FUENTE = "C:/Users/Fede/Claude Code/probando celu/voces_fuente"
js = (JUEGO / "src/14-capitulo1-familia-kiosco.js").read_text(encoding="utf8")
js = js[js.index("// ---------- kiosco: se compra"):js.index("// ---------- utileria del bosque")]
art = js[js.index("const ARTICULOS"):js.index("const listaTienda")]
textos = re.findall(r'texto: "([^"]+)"', art) + re.findall(r'cosa\("[^"]+", \d, "[^"]+", "[^"]+", \d+, "([^"]+)"', art)
usables = re.findall(r'cosa\("[^"]+", \d, "[^"]+", "[^"]+", \d+, "([^"]+)"', art) + re.findall(r'id: "crayon".*?texto: "([^"]+)"', art)
estantes = re.findall(r'"([^"]+)"', re.search(r"const ESTANTES = \[(.*?)\]", js).group(1))
sueltas = re.findall(r'"([^"]+)"', re.search(r"const GRACIAS = \{(.*?)\};", js, re.S).group(1)) + re.findall(r'hecho: "([^"]+)"', art) + [
    "¡Buenas, Santino! ¿Qué vas a llevar?", "Primero conseguí la capa de la abuela.", "Todavía no te alcanza. ¡Juntá más monedas y volvé!", "¡Es tuyo! ¡Que lo disfrutes!", "¡Listo!", "Te lo guardo."]
for t in sueltas + estantes: assert t in js, t
pedidos = [("Kiosquero", "Juanchi - Expressive, Warm", "[friendly]", t) for t in textos + estantes + sueltas] + \
          [("Chispa", "Valeria - Cheerful, Youthful", "[cheerful]", t) for t in ["¿Qué te ponés hoy? Elegí de tus cosas.", "¡Listo!", "Te lo guardo."] + estantes + usables]
mapa = json.load(open(JUEGO / "voces/mapa.json", encoding="utf8"))
faltan = [p for p in dict.fromkeys(pedidos) if p[0] + "|" + p[3] not in mapa]
print(len(faltan), "frases,", sum(len(p[2]) + 1 + len(p[3]) for p in faltan), "caracteres")
if "--contar" in sys.argv: sys.exit()
def hacer(p):
    quien, voz, tono, t = p; v = vid(voz); pedido = tono + " " + t; arch = hashlib.sha1((v + "|" + pedido).encode()).hexdigest()[:12] + ".mp3"; crudo = f"{FUENTE}/{arch}"
    for i in range(4):
        if os.path.exists(crudo) and os.path.getsize(crudo) > 2000: break
        try: el.tts(v, pedido, crudo)
        except Exception as e:
            if i == 3 or not re.search("429|busy|timed out", str(e)): return p, str(e)[:200]
            time.sleep(4 * (i + 1))
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", crudo, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ac", "1", "-ar", "44100", "-b:a", "80k", str(JUEGO / "voces" / arch)], capture_output=True, text=True)
    return p, ("ERR " + r.stderr[:200]) if r.returncode else arch
antes = el.get("/v1/user/subscription")["character_count"]
with ThreadPoolExecutor(3) as ex: res = list(ex.map(hacer, faltan))
for (quien, _, _, t), arch in res:
    if not arch.endswith(".mp3"): print("MAL", quien, t, arch); continue
    mapa.setdefault(t, arch); mapa[quien + "|" + t] = arch
json.dump(mapa, open(JUEGO / "voces/mapa.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
d = el.get("/v1/user/subscription"); print("créditos gastados", d["character_count"] - antes, "· quedan", d["character_limit"] - d["character_count"])
