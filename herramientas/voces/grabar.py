# Graba todas las líneas fijas del guion con ElevenLabs (eleven_v4) en voces_fuente/, con un manifiesto.
import csv, json, os, re, sys, hashlib, time, threading
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import el

RAIZ = "C:/Users/Fede/Claude Code/probando celu"
FUENTE = RAIZ + "/voces_fuente"
os.makedirs(FUENTE, exist_ok=True)
info = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "info.json"), encoding="utf-8"))
def vid(prefijo):
    v = [x for x in info["argentinas"] if x["name"].startswith(prefijo)]
    if not v: raise SystemExit("falta la voz " + prefijo)
    return v[0]["voice_id"]

# personaje -> (voz de la biblioteca, etiqueta de emoción por defecto, es un chico)
ELENCO = {
 "Santino": ("Tomás - Friendly, High pitch", "[excited]", True),
 "Santino 💭": ("Tomás - Friendly, High pitch", "[thoughtful]", True),
 "Chispa": ("Valeria - Cheerful, Youthful", "[cheerful]", False),
 "Papá": ("Agustín - Relaxed, Warm", "[warmly]", False),
 "Mamá": ("Sofía", "[tenderly]", False),
 "Abuela": ("Nieve - Argentinian Grandmot", "[tenderly]", False),
 "Abuelo": ("Claudiio Antoci -  Warm, Mat", "[amused]", False),
 "Tío": ("Agus - Energetic, Witty", "[excited]", False),
 "Seño": ("Melanie - Warm, Clear and Pr", "[warmly]", False),
 "Kiosquero": ("Juanchi - Expressive, Warm", "[friendly]", False),
 "Tobías": ("Franco", "[friendly]", True),
 "Martina": ("Lucia - Warm, Expressive and", "[excited]", True),
 "Alena": ("Julieta - Argentine Warm & F", "[cheerful]", True),
 "Nube de los Nervios": ("Mariana - Intimate and Asser", "[dramatically]", False),
 "Garabato": ("Masy - Conversational, Expre", "[mischievously]", False),
 "Borrón Gigante": ("Juanma - Deep Cinematic, Arg", "[growls]", False),
 "Gólem Contador": ("Pablo - Argentino, C", "[sleepy]", False),
 "Trompo": ("Agustin - Spirited, Forceful", "[excited]", False),
 # chicos de la primaria
 "Ramiro": ("Facundo - Rhythmic and Expre", "[excited]", True),
 "Fran": ("Bautista - Smooth and Articu", "[happy]", True),
 "Benja": ("Nahuel - Upbeat and Charisma", "[excited]", True),
 "Lauti": ("Dante - Clear, Expressive, N", "[excited]", True),
 "Nico": ("Paul - Argentine-Uruguayan", "[excited]", True),
 "Lucas": ("Tomas - Argentina & Uruguaya", "[friendly]", True),
 "Tomás": ("Nikolas Kafka - Friendly and", "[excited]", True),
 "Tomi": ("Dante - Clear, Expressive, N", "[friendly]", True),
 "Valen": ("Nahuel - Upbeat and Charisma", "[friendly]", True),
 "Un chico del Valle": ("Paul - Argentine-Uruguayan", "[friendly]", True),
 "Sofi": ("Malena - Warm, Dynamic and C", "[cheerful]", True),
 "Juli": ("Cande - Friend from Buenos A", "[cheerful]", True),
 "Emma": ("Gery - Argentina, Warm & Wel", "[playful]", True),
 "Mili": ("Martina - Warm and Easygoing", "[cheerful]", True),
 "Caro": ("Delfina - Gentle and Bright", "[cheerful]", True),
 "Abril": ("Gabi - Friendly, Publicity &", "[cheerful]", True),
 "Juana": ("Barbie - Warm Bright Profess", "[cheerful]", True),
 "Lucía": ("Agustina - Young, Profession", "[cheerful]", True),
 "Cami": ("Cande - Friend from Buenos A", "[friendly]", True),
 "Mía": ("Gery - Argentina, Warm & Wel", "[friendly]", True),
 "Todos": ("Tomás - Friendly, High pitch", "[excited]", True),
}

def etiqueta(quien, t):
    base = ELENCO[quien][1]
    if re.search(r"[Jj]ua,? jua", t): return "[evil laugh]"
    if re.search(r"¡?Ja, ja", t): return "[laughs]"
    if "Jijiji" in t: return "[giggles]"
    if t.startswith("¡Grrr"): return "[growls]"
    if re.match(r"(¡?Uy\.\.\.|¡Ay!|Ay,|Uy,)", t) and quien not in ("Abuela",): return "[sighs]" if "..." in t else base
    if quien == "Santino 💭":
        return "[excited]" if t.startswith("¡") else "[thoughtful]"
    if quien == "Chispa":
        if re.match(r"¡(Uy|Casi|Uh|Se te cayó|Se cayó|Se acabó|Muy fuerte|Muy suave|Quedó|Se fue|Todavía no)", t): return "[encouraging]"
        if re.match(r"¡(Va a|Pelotazos|Rodá|Salí|Saltá|Esquivá|Correte|Devolvele|Cuidado)", t): return "[urgently]"
        if t.startswith("¡"): return "[excited]"
        return "[cheerful]"
    if quien == "Nube de los Nervios" and "nerviosa" in t: return "[sheepishly]"
    if not t.startswith("¡") and base == "[excited]": return "[friendly]"
    return base

def limpiar(t):
    t = t.replace("💭 ", "").replace("💭", "")
    return re.sub(r"[^\w\s.,:;¡!¿?…'\"()-]", "", t).strip()

filas = [x for x in csv.DictReader(open(RAIZ + "/guion/lineas.csv", encoding="utf-8-sig")) if "${" not in x["texto"]]
filas += list(csv.DictReader(open(RAIZ + "/guion/variantes.csv", encoding="utf-8-sig")))
trabajos = {}
for x in filas:
    q = x["personaje"]
    if q not in ELENCO: print("SIN VOZ:", q); continue
    texto = limpiar(x["texto"])
    voz = vid(ELENCO[q][0])
    pedido = etiqueta(q, texto) + " " + texto
    clave = hashlib.sha1((voz + "|" + pedido).encode()).hexdigest()[:12]
    t = trabajos.setdefault(clave, {"archivo": clave + ".mp3", "voz": voz, "voz_nombre": ELENCO[q][0], "pedido": pedido, "texto": texto, "chico": ELENCO[q][2], "lineas": []})
    t["lineas"].append({"id": x["id"], "quien": q, "texto_juego": x["texto"]})

if "--contar" in sys.argv:
    print(len(filas), "líneas,", len(trabajos), "audios distintos,", sum(len(t["pedido"]) for t in trabajos.values()), "caracteres")
    sys.exit()

hechos = 0; malos = []; lock = threading.Lock()
def hacer(t):
    global hechos
    ruta = os.path.join(FUENTE, t["archivo"])
    if os.path.exists(ruta) and os.path.getsize(ruta) > 2000: return
    for intento in range(4):
        try:
            el.tts(t["voz"], t["pedido"], ruta); break
        except Exception as e:
            msg = str(e)
            if "429" in msg or "busy" in msg or "timed out" in msg: time.sleep(5 * (intento + 1)); continue
            with lock: malos.append((t["archivo"], msg[:200]))
            return
    with lock:
        hechos += 1
        if hechos % 25 == 0: print("van", hechos, flush=True)

antes = el.get("/v1/user/subscription")["character_count"]
with ThreadPoolExecutor(3) as ex: list(ex.map(hacer, trabajos.values()))
json.dump(list(trabajos.values()), open(FUENTE + "/manifiesto.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
d = el.get("/v1/user/subscription")
print("nuevos", hechos, "errores", len(malos), "créditos gastados", d["character_count"] - antes, "usados", d["character_count"], "de", d["character_limit"])
for m in malos: print("ERR", m)
